import * as Mi from "react";
import { useSyncExternalStore as uf, useState as F, useRef as V, useEffect as z, useCallback as ue, createContext as sn, useLayoutEffect as et, useId as _e, useContext as Ne, useInsertionEffect as fs, useMemo as ve, Children as df, isValidElement as ff, Fragment as hs, createElement as hf, forwardRef as ms, Component as mf } from "react";
import { jsx as u, jsxs as g, Fragment as Y } from "react/jsx-runtime";
import $ from "clsx";
import pf from "react-markdown";
import { Vector3 as ne, Mesh as Ke, RingGeometry as gf, MeshBasicMaterial as ct, DoubleSide as Pi, DirectionalLight as xf, HemisphereLight as yf, PlaneGeometry as bf, MeshStandardMaterial as ps, ReplaceStencilOp as Wi, NotEqualStencilFunc as vf, Group as Pt, LineSegments as Lt, EdgesGeometry as Nr, LineBasicMaterial as Je, GreaterDepth as wf, BufferGeometry as En, BufferAttribute as Dn, SphereGeometry as gs, Box3 as tn, Quaternion as No, Frustum as kf, Matrix4 as Nf, IncrementWrapStencilOp as Hi, BackSide as Tf, AlwaysStencilFunc as Sf, DecrementWrapStencilOp as Gi, FrontSide as Cf, BoxGeometry as Af, Scene as Mf, Color as To, PerspectiveCamera as Pf, Plane as Ef, WebGLRenderer as Df, Raycaster as Rf, Vector2 as Lf, Sphere as Vf } from "three";
import { OrbitControls as Ff } from "three/addons/controls/OrbitControls.js";
import { createPortal as Zl } from "react-dom";
import { GLTFLoader as So } from "three/addons/loaders/GLTFLoader.js";
const Jl = {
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
function If(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Jl, e);
}
const xs = 0.05, $f = 0.05, Of = 1e-3, Bf = 4;
function jf(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + xs);
}
function zf(e, t, n, i) {
  const r = n.attack + n.decay + xs, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function _f(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function Uf(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + xs));
}
function Wf(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Of) / Math.log(e.feedback)));
}
let qi = null;
function Hf(e) {
  if (qi)
    return qi;
  const t = e.createGain();
  t.gain.value = Bf;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), qi = t, t;
}
function Co(e, t, n) {
  const i = e.currentTime, r = Hf(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? _f(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? jf(e, o, l, c) : zf(e, o, l, c);
  }
  const a = (Uf(t) + Wf(t.shimmer) + $f) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let Wn = null, Tr = !0, Sr = 1;
function ec(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Gf(e) {
  typeof e == "boolean" && (Tr = e);
}
function qf(e) {
  Sr = ec(e, Sr);
}
function Kf() {
  if (Wn)
    return Wn;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Wn = new e();
  } catch {
    return null;
  }
  return Wn;
}
function Yf(e = "chime", t) {
  if (!Tr || !If(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Sr * ec(t?.volume, 1);
  if (n === 0)
    return;
  const i = Kf();
  if (!i)
    return;
  const r = Jl[e];
  if (i.state === "running")
    Co(i, r, n);
  else
    try {
      i.resume().then(() => {
        Tr && i.state === "running" && Co(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Qt = "nurb-sound-enabled", ys = "nurb-sound-volume", Ao = "nurb-completion-sound", bs = 0.6;
function Ct(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function hi(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function vs(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : bs;
}
function A2() {
  const e = Ct(Ao);
  e !== null && (e === "off" && Ct(Qt) === null && hi(Qt, "off"), hi(Ao, null));
  const t = Ct(Qt) !== "off", n = Ct(ys), i = n === null ? bs : vs(Number(n));
  return ws(t, i), { enabled: t, volume: i };
}
function M2(e) {
  hi(Qt, e ? null : "off"), ws(e, Xf());
}
function P2(e) {
  const t = vs(e);
  hi(ys, String(t)), ws(Ct(Qt) !== "off", t);
}
function Xf() {
  const e = Ct(ys);
  return e === null ? bs : vs(Number(e));
}
function ws(e, t) {
  try {
    Gf(e), qf(t);
  } catch {
  }
}
function yt(e, t) {
  if (!(typeof window > "u") && Ct(Qt) !== "off")
    try {
      Yf(e, t);
    } catch {
    }
}
const Cr = "nurb-theme", tc = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Qf() {
  let e = null;
  try {
    e = localStorage.getItem(Cr);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Ar() {
  const e = Qf(), t = e === "dark" || e === "system" && !!tc?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function E2(e) {
  try {
    e === "system" ? localStorage.removeItem(Cr) : localStorage.setItem(Cr, e);
  } catch {
  }
  Ar();
}
function D2() {
  Ar(), tc?.addEventListener("change", Ar);
}
const nc = () => document.documentElement.dataset.theme === "dark", Zf = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, ic = () => uf(Zf, nc, () => !1), Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, de = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function R2({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = F("idle"), o = V(null);
  z(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = ue(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = ue(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!Jf(l)) throw new Error("clipboard unavailable");
        yt("success"), t?.(l), s("copied");
      } catch (c) {
        yt("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function Jf(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const eh = {
  microphone: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ g(Y, { children: [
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
  loader: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ g(Y, { children: [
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
  user: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function W({ name: e, className: t, ...n }) {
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
      children: eh[e]
    }
  );
}
const ks = sn({});
function Rn(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const th = typeof window < "u", wn = th ? et : z, Ln = /* @__PURE__ */ sn(null);
function Ns(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Vt(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Ye = (e, t, n) => n > t ? t : n < e ? e : n;
function Mr(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let It = () => {
}, ze = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (It = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Mr(t, n));
}, ze = (e, t, n) => {
  if (!e)
    throw new Error(Mr(t, n));
});
const ut = {}, Ts = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Ss = (e) => typeof e == "object" && e !== null, Cs = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function rc(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const qe = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Vn = (...e) => e.reduce((t, n) => (i) => n(t(i))), nn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class mi {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Ns(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Vt(this.subscriptions, t);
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
const Ie = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Be = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, sc = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Mo = /* @__PURE__ */ new Set();
function Ei(e, t, n) {
  e || Mo.has(t) || (console.warn(Mr(t, n)), Mo.add(t));
}
const nh = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, oc = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, ih = 1e-7, rh = 12;
function sh(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = oc(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > ih && ++a < rh);
  return s;
}
// @__NO_SIDE_EFFECTS__
function Fn(e, t, n, i) {
  if (e === t && n === i)
    return qe;
  const r = (o) => sh(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : oc(r(o), t, i);
}
const ac = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, As = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), lc = /* @__PURE__ */ Fn(0.33, 1.53, 0.69, 0.99), Ms = /* @__PURE__ */ As(lc), cc = /* @__PURE__ */ ac(Ms), uc = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * Ms(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), Ps = (e) => 1 - Math.sin(Math.acos(e)), dc = /* @__PURE__ */ As(Ps), fc = /* @__PURE__ */ ac(Ps), oh = /* @__PURE__ */ Fn(0.42, 0, 1, 1), ah = /* @__PURE__ */ Fn(0, 0, 0.58, 1), hc = /* @__PURE__ */ Fn(0.42, 0, 0.58, 1), mc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function pc(e, t) {
  return /* @__PURE__ */ mc(e) ? e[nh(0, e.length, t)] : e;
}
const gc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Po = {
  linear: qe,
  easeIn: oh,
  easeInOut: hc,
  easeOut: ah,
  circIn: Ps,
  circInOut: fc,
  circOut: dc,
  backIn: Ms,
  backInOut: cc,
  backOut: lc,
  anticipate: uc
}, lh = (e) => typeof e == "string", Eo = (e) => {
  if (/* @__PURE__ */ gc(e)) {
    ze(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Fn(t, n, i, r);
  } else if (lh(e))
    return ze(Po[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Po[e];
  return e;
}, Hn = [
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
function ch(e) {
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
const uh = 40;
function xc(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Hn.reduce((v, S) => (v[S] = ch(o), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: m, postRender: p } = s, x = () => {
    const v = ut.useManualTiming, S = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(S - r.timestamp, uh), 1)), r.timestamp = S, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(x));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(x);
  };
  return { schedule: Hn.reduce((v, S) => {
    const P = s[S];
    return v[S] = (E, C = !1, A = !1) => (n || y(), P.schedule(E, C, A)), v;
  }, {}), cancel: (v) => {
    for (let S = 0; S < Hn.length; S++)
      s[Hn[S]].cancel(v);
  }, state: r, steps: s };
}
const { schedule: se, cancel: dt, state: ye, steps: Ki } = /* @__PURE__ */ xc(typeof requestAnimationFrame < "u" ? requestAnimationFrame : qe, !0);
let ri;
function dh() {
  ri = void 0;
}
const Ee = {
  now: () => (ri === void 0 && Ee.set(ye.isProcessing || ut.useManualTiming ? ye.timestamp : performance.now()), ri),
  set: (e) => {
    ri = e, queueMicrotask(dh);
  }
}, Zt = (e) => Math.round(e * 1e5) / 1e5, yc = (e) => (t) => typeof t == "string" && t.startsWith(e), bc = /* @__PURE__ */ yc("--"), fh = /* @__PURE__ */ yc("var(--"), Es = (e) => fh(e) ? hh.test(e.split("/*")[0].trim()) : !1, hh = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Do(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const on = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, kn = {
  ...on,
  transform: (e) => Ye(0, 1, e)
}, Gn = {
  ...on,
  default: 1
}, Ds = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function mh(e) {
  return e == null;
}
const ph = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Rs = (e, t) => (n) => !!(typeof n == "string" && ph.test(n) && n.startsWith(e) || t && !mh(n) && Object.prototype.hasOwnProperty.call(n, t)), vc = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(Ds);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, gh = (e) => Ye(0, 255, e), Yi = {
  ...on,
  transform: (e) => Math.round(gh(e))
}, At = {
  test: /* @__PURE__ */ Rs("rgb", "red"),
  parse: /* @__PURE__ */ vc("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Yi.transform(e) + ", " + Yi.transform(t) + ", " + Yi.transform(n) + ", " + Zt(kn.transform(i)) + ")"
};
function xh(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Pr = {
  test: /* @__PURE__ */ Rs("#"),
  parse: xh,
  transform: At.transform
}, In = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), ot = /* @__PURE__ */ In("deg"), tt = /* @__PURE__ */ In("%"), j = /* @__PURE__ */ In("px"), yh = /* @__PURE__ */ In("vh"), bh = /* @__PURE__ */ In("vw"), Ro = {
  ...tt,
  parse: (e) => tt.parse(e) / 100,
  transform: (e) => tt.transform(e * 100)
}, Gt = {
  test: /* @__PURE__ */ Rs("hsl", "hue"),
  parse: /* @__PURE__ */ vc("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + tt.transform(Zt(t)) + ", " + tt.transform(Zt(n)) + ", " + Zt(kn.transform(i)) + ")"
}, be = {
  test: (e) => At.test(e) || Pr.test(e) || Gt.test(e),
  parse: (e) => At.test(e) ? At.parse(e) : Gt.test(e) ? Gt.parse(e) : Pr.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? At.transform(e) : Gt.transform(e),
  getAnimatableNone: (e) => {
    const t = be.parse(e);
    return t.alpha = 0, be.transform(t);
  }
}, vh = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, wc = /* @__PURE__ */ new RegExp(Ds.source), kc = /* @__PURE__ */ new RegExp(vh.source, "i");
function wh(e) {
  return isNaN(e) && typeof e == "string" && (wc.test(e) || kc.test(e));
}
const Nc = "number", Tc = "color", kh = "var", Nh = "var(", Lo = "${}", Th = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Sh(e) {
  const t = e.toString();
  return wc.test(t) || kc.test(t);
}
function Nn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Th, (l) => (be.test(l) ? (i.color.push(o), r.push(Tc), n.push(be.parse(l))) : l.startsWith(Nh) ? (i.var.push(o), r.push(kh), n.push(l)) : (i.number.push(o), r.push(Nc), n.push(parseFloat(l))), ++o, Lo)).split(Lo);
  return { values: n, split: a, indexes: i, types: r };
}
function Ch(e) {
  return Nn(e).values;
}
function Sc({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === Nc ? r += Zt(i[o]) : s === Tc ? r += be.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function Ah(e) {
  return Sc(Nn(e));
}
const Mh = (e) => typeof e == "number" ? 0 : be.test(e) ? be.getAnimatableNone(e) : e, Ph = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Mh(e);
function Eh(e) {
  const t = Nn(e);
  return Sc(t)(t.values.map((i, r) => Ph(i, t.split[r])));
}
const je = {
  test: wh,
  parse: Ch,
  createTransformer: Ah,
  getAnimatableNone: Eh
};
function Xi(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Dh({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Xi(l, a, e + 1 / 3), o = Xi(l, a, e), s = Xi(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function pi(e, t) {
  return (n) => n > 0 ? t : e;
}
const ae = (e, t, n) => e + (t - e) * n, Qi = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Rh = [Pr, At, Gt], Lh = (e) => Rh.find((t) => t.test(e));
function Vo(e) {
  const t = Lh(e);
  if (!t)
    return It(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Gt && (n = Dh(n)), n;
}
const Fo = (e, t) => {
  const n = Vo(e), i = Vo(t);
  if (!n || !i)
    return pi(e, t);
  const r = { ...n };
  return (o) => (r.red = Qi(n.red, i.red, o), r.green = Qi(n.green, i.green, o), r.blue = Qi(n.blue, i.blue, o), r.alpha = ae(n.alpha, i.alpha, o), At.transform(r));
}, Er = /* @__PURE__ */ new Set(["none", "hidden"]);
function Vh(e, t) {
  return Er.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Fh(e, t) {
  return (n) => ae(e, t, n);
}
function Ls(e) {
  return typeof e == "number" ? Fh : typeof e == "string" ? Es(e) ? pi : be.test(e) ? Fo : Oh : Array.isArray(e) ? Cc : typeof e == "object" ? be.test(e) ? Fo : Ih : pi;
}
function Cc(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => Ls(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function Ih(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Ls(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function $h(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const Oh = (e, t) => {
  const n = je.createTransformer(t), i = Nn(e), r = Nn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Er.has(e) && !r.values.length || Er.has(t) && !i.values.length ? Vh(e, t) : Vn(Cc($h(i, r), r.values), n) : (It(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), pi(e, t));
}, Io = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Bh(e, t) {
  const n = Io.exec(e);
  if (!n)
    return;
  const i = Io.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => Zt(ae(o, s, a)) + r;
}
function Vs(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return ae(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Bh(e, t);
    if (r)
      return r;
  }
  return Ls(e)(e, t);
}
const jh = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => se.update(t, n),
    stop: () => dt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ye.isProcessing ? ye.timestamp : Ee.now()
  };
}, Ac = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Fs = 2e4;
function Is(e, t = 50, n = Fs, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Mc(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Is(i), Fs);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Be(r)
  };
}
const fe = {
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
function Dr(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const zh = 12;
function _h(e, t, n) {
  let i = n;
  for (let r = 1; r < zh; r++)
    i = i - e(i) / t(i);
  return i;
}
const Zi = 1e-3;
function Uh({ duration: e = fe.duration, bounce: t = fe.bounce, velocity: n = fe.velocity, mass: i = fe.mass }) {
  let r, o;
  It(e <= /* @__PURE__ */ Ie(fe.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = Ye(fe.minDamping, fe.maxDamping, s), e = Ye(fe.minDuration, fe.maxDuration, /* @__PURE__ */ Be(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, m = Dr(c, s), p = Math.exp(-f);
    return Zi - h / m * p;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, m = s * s * c * c * e, p = Math.exp(-f), x = Dr(c * c, s);
    return (-r(c) + Zi > 0 ? -1 : 1) * ((h - m) * p) / x;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -Zi + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = _h(r, o, a);
  if (e = /* @__PURE__ */ Ie(e), isNaN(l))
    return {
      stiffness: fe.stiffness,
      damping: fe.damping,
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
const Pc = ["duration", "bounce"], Ec = ["stiffness", "damping", "mass"];
function gi(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Wh(e) {
  let t = {
    velocity: fe.velocity,
    stiffness: fe.stiffness,
    damping: fe.damping,
    mass: fe.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!gi(e, Ec) && gi(e, Pc))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * Ye(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: fe.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = Uh({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: fe.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Tn(e = fe.visualDuration, t = fe.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = Wh({
    ...n,
    velocity: -/* @__PURE__ */ Be(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), m = /* @__PURE__ */ Be(Math.sqrt(s / l)), p = h * m, x = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, y = () => {
    const C = Math.abs(x.delta) < 5;
    x.restSpeed = n.restSpeed || (C ? fe.restSpeed.granular : fe.restSpeed.default), x.restDelta = n.restDelta || (C ? fe.restDelta.granular : fe.restDelta.default);
  };
  y();
  let b, w, v;
  if (h < 1) {
    const C = Dr(m, h), A = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      A.A = (x.velocity + p * x.delta) / C, A.sinC = p * A.A + x.delta * C, A.cosC = p * x.delta - A.A * C;
    };
    const M = (k) => {
      k !== A.t && (A.t = k, A.env = Math.exp(-p * k), A.sin = Math.sin(C * k), A.cos = Math.cos(C * k));
    };
    b = (k) => (M(k), x.target - A.env * (A.A * A.sin + x.delta * A.cos)), w = (k) => (M(k), A.env * (A.sinC * A.sin + A.cosC * A.cos));
  } else if (h === 1) {
    b = (A) => x.target - Math.exp(-m * A) * (x.delta + (x.velocity + m * x.delta) * A);
    const C = { C: 0 };
    v = () => {
      C.C = x.velocity + m * x.delta;
    }, w = (A) => Math.exp(-m * A) * (m * C.C * A - x.velocity);
  } else {
    const C = m * Math.sqrt(h * h - 1);
    b = (M) => {
      const k = Math.exp(-p * M), B = Math.min(C * M, 300);
      return x.target - k * ((x.velocity + p * x.delta) * Math.sinh(B) + C * x.delta * Math.cosh(B)) / C;
    };
    const A = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      A.P = (x.velocity + p * x.delta) / C, A.sinh = p * A.P - x.delta * C, A.cosh = p * x.delta - A.P * C;
    }, w = (M) => {
      const k = Math.exp(-p * M), B = Math.min(C * M, 300);
      return k * (A.sinh * Math.sinh(B) + A.cosh * Math.cosh(B));
    };
  }
  v();
  const S = !gi(n, Ec) && gi(n, Pc), P = f && c || null, E = {
    calculatedDuration: P,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, A) => {
      x.target = C[C.length - 1], x.delta = x.target - C[0], x.velocity = S ? 0 : -/* @__PURE__ */ Be(A), n.restSpeed && n.restDelta || y(), E.calculatedDuration = P, o.done = !1, v();
    },
    velocity: (C) => /* @__PURE__ */ Ie(w(C)),
    next: (C) => {
      const A = b(C);
      if (f)
        o.done = C >= c;
      else {
        const M = /* @__PURE__ */ Ie(w(C));
        o.done = Math.abs(M) <= x.restSpeed && Math.abs(x.target - A) <= x.restDelta;
      }
      return o.value = o.done ? x.target : A, o;
    },
    toString: () => {
      const C = Math.min(Is(E), Fs), A = Ac((M) => E.next(C * M).value, C, 30);
      return C + "ms " + A;
    },
    toTransition: () => {
    }
  };
  return E;
}
Tn.applyToOptions = (e) => {
  const t = Mc(e, 100, Tn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Ie(t.duration), e.type = "keyframes", e;
};
function Rr({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, m = (C) => C < a || C > l, p = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let x = n * t;
  const y = f + x, b = s === void 0 ? y : s(y);
  b !== y && (x = b - f);
  const w = (C) => -x * Math.exp(-C / i), v = (C) => {
    const A = w(C);
    h.done = Math.abs(A) <= c, h.value = h.done ? b : b + A;
  };
  let S, P;
  const E = (C) => {
    m(h.value) && (S = C, P = Tn({
      keyframes: [h.value, p(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -w(C) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: d
    }));
  };
  return E(0), {
    calculatedDuration: null,
    next: (C) => {
      let A = !1;
      return !P && S === void 0 && (A = !0, v(C), E(C)), S !== void 0 && C >= S ? P.next(C - S) : (!A && v(C), h);
    }
  };
}
function Hh(e, t, n) {
  const i = [], r = n || ut.mix || Vs, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || qe : t;
      a = Vn(l, a);
    }
    i.push(a);
  }
  return i;
}
function Dc(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (ze(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Hh(t, i, r), l = a.length, c = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ nn(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(Ye(e[0], e[o - 1], d)) : c;
}
function Rc(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ nn(0, t, i);
    e.push(ae(n, 1, r));
  }
}
function Lc(e) {
  const t = [0];
  return Rc(t, e.length - 1), t;
}
function Gh(e, t) {
  return e.map((n) => n * t);
}
function qh(e, t) {
  return e.map(() => t || hc).splice(0, e.length - 1);
}
function qt({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ mc(i) ? i.map(Eo) : Eo(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (ut.mix || Vs)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? Ye(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = Gh(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Lc(t),
    e
  ), a = Dc(s, t, {
    ease: Array.isArray(r) ? r : qh(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const Kh = 5;
function Yh(e, t, n) {
  const i = Math.max(t - Kh, 0);
  return /* @__PURE__ */ sc(n - e(i), t - i);
}
function Xh(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Yh((i) => e.next(i).value, t, e.next(t).value);
}
const Qh = (e) => e !== null;
function Di(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(Qh), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Zh = {
  decay: Rr,
  inertia: Rr,
  tween: qt,
  keyframes: qt,
  spring: Tn
};
function Vc(e) {
  typeof e.type == "string" && (e.type = Zh[e.type]);
}
function Fc(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Ee.now(),
    frameTimestamp: ye.timestamp,
    frameIsProcessing: ye.isProcessing
  };
}
function Ic(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Fc("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Jh(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Fc("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class $s {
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
const em = (e) => e / 100;
class xi extends $s {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Ee.now() && this.tick(Ee.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Ic(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Vc(t);
    const { type: n = qt, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || qt;
    process.env.NODE_ENV !== "production" && l !== qt && ze(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== qt && typeof a[0] != "number" && (this.mixKeyframes = Vn(em, Vs(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = Is(c));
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
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), w = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, S = i;
    if (f) {
      const A = Math.min(this.currentTime, r) / a;
      let M = Math.floor(A), k = A % 1;
      !k && A >= 1 && (k = 1), k === 1 && M--, M = Math.min(M, f + 1), M % 2 && (h === "reverse" ? (k = 1 - k, m && (k -= m / a)) : h === "mirror" && (S = s)), v = Ye(0, 1, k) * a;
    }
    let P;
    w ? (this.delayState.value = d[0], P = this.delayState) : P = S.next(v), o && !w && (P.value = o(P.value));
    let { done: E } = P;
    !w && l !== null && (E = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && E);
    return C && p !== Rr && (P.value = Di(d, this.options, y, this.speed)), x && x(P.value), C && this.finish(), P;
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
    return /* @__PURE__ */ Be(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Be(t);
  }
  get time() {
    return /* @__PURE__ */ Be(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Ie(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Xh(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(Ee.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Be(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = jh, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(Ee.now()), this.holdTime = this.currentTime;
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
const tm = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function nm(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Ds) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = tm.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const im = /\b([a-z-]*)\(.*?\)/gu, Lr = {
  ...je,
  getAnimatableNone: (e) => {
    const t = e.match(im);
    return t ? t.map(nm).join(" ") : e;
  }
}, Vr = {
  ...je,
  getAnimatableNone: (e) => {
    const t = je.parse(e);
    return je.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, $o = {
  ...on,
  transform: Math.round
}, Fr = {
  rotate: ot,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: ot,
  rotateX: ot,
  rotateY: ot,
  rotateZ: ot,
  scale: Gn,
  scaleX: Gn,
  scaleY: Gn,
  scaleZ: Gn,
  skew: ot,
  skewX: ot,
  skewY: ot,
  distance: j,
  translateX: j,
  translateY: j,
  translateZ: j,
  x: j,
  y: j,
  z: j,
  perspective: j,
  transformPerspective: j,
  opacity: kn,
  originX: Ro,
  originY: Ro,
  originZ: j
}, nt = {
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
  ...Fr,
  zIndex: $o,
  // SVG
  fillOpacity: kn,
  strokeOpacity: kn,
  numOctaves: $o
}, rm = {
  ...nt,
  // Color props
  color: be,
  backgroundColor: be,
  outlineColor: be,
  fill: be,
  stroke: be,
  // Border props
  borderColor: be,
  borderTopColor: be,
  borderRightColor: be,
  borderBottomColor: be,
  borderLeftColor: be,
  filter: Lr,
  WebkitFilter: Lr,
  mask: Vr,
  WebkitMask: Vr
}, $c = (e) => rm[e], sm = /* @__PURE__ */ new Set([Lr, Vr]);
function Os(e, t) {
  let n = $c(e);
  return sm.has(n) || (n = je), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function om(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const Mt = (e) => e * 180 / Math.PI, Ir = (e) => {
  const t = Mt(Math.atan2(e[1], e[0]));
  return $r(t);
}, am = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Ir,
  rotateZ: Ir,
  skewX: (e) => Mt(Math.atan(e[1])),
  skewY: (e) => Mt(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, $r = (e) => (e = e % 360, e < 0 && (e += 360), e), Oo = Ir, Bo = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), jo = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), lm = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Bo,
  scaleY: jo,
  scale: (e) => (Bo(e) + jo(e)) / 2,
  rotateX: (e) => $r(Mt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => $r(Mt(Math.atan2(-e[2], e[0]))),
  rotateZ: Oo,
  rotate: Oo,
  skewX: (e) => Mt(Math.atan(e[4])),
  skewY: (e) => Mt(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Or(e) {
  return e.includes("scale") ? 1 : 0;
}
function Br(e, t) {
  if (!e || e === "none")
    return Or(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = lm, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = am, r = a;
  }
  if (!r)
    return Or(t);
  const o = i[t], s = r[1].split(",").map(cm);
  return typeof o == "function" ? o(s) : s[o];
}
const Oc = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Br(n, t);
};
function cm(e) {
  return parseFloat(e.trim());
}
const bt = [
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
], mt = /* @__PURE__ */ new Set([...bt, "pathRotation"]), zo = (e) => e === on || e === j, um = /* @__PURE__ */ new Set(["x", "y", "z"]), dm = bt.filter((e) => !um.has(e));
function fm(e) {
  const t = [];
  return dm.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const hm = /* @__PURE__ */ new Set(["bottom", "right"]);
function _o(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Et = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => _o(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => _o(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => Br(e, "x"),
  y: ({ transform: e }) => Br(e, "y")
};
Et.translateX = Et.x;
Et.translateY = Et.y;
const Dt = /* @__PURE__ */ new Set();
let jr = !1, zr = !1, _r = !1;
function Bc() {
  if (zr) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    Dt.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), hm.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = fm(r);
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
  zr = !1, jr = !1, Dt.forEach((e) => e.complete(_r)), Dt.clear();
}
function jc() {
  Dt.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (zr = !0);
  });
}
function mm() {
  _r = !0, jc(), Bc(), _r = !1;
}
function pm(e, t, n) {
  if (typeof e == "string") {
    if (Ts(e) || Cs(e))
      return parseFloat(e);
    if (!je.test(e) && je.test(n))
      return Os(t, n);
  }
  return e ?? void 0;
}
class Bs {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Dt.add(this), jr || (jr = !0, se.read(jc), se.resolveKeyframes(Bc))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = pm(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    om(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), Dt.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Dt.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const js = (e) => e.startsWith("--");
function zc(e, t, n) {
  js(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const gm = {};
function _c(e, t) {
  const n = /* @__PURE__ */ rc(e);
  return () => gm[t] ?? n();
}
const xm = /* @__PURE__ */ _c(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Uc = /* @__PURE__ */ _c(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), mn = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Uo = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ mn([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ mn([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ mn([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ mn([0.33, 1.53, 0.69, 0.99])
};
function Wc(e, t) {
  if (e)
    return typeof e == "function" ? Uc() ? Ac(e, t) : "ease-out" : /* @__PURE__ */ gc(e) ? mn(e) : Array.isArray(e) ? e.map((n) => Wc(n, t) || Uo.easeOut) : Uo[e];
}
function ym(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = Wc(a, r);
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
function zs(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function bm({ type: e, ...t }) {
  return zs(e) && Uc() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Hc extends $s {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, ze(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = bm(t);
    this.animation = ym(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = Di(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), zc(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Ic(this, t, c);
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
    return /* @__PURE__ */ Be(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Be(t);
  }
  get time() {
    return /* @__PURE__ */ Be(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Ie(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && xm() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), qe) : r(this);
  }
}
const Gc = {
  anticipate: uc,
  backInOut: cc,
  circInOut: fc
};
function vm(e) {
  return e in Gc;
}
function wm(e) {
  typeof e.ease == "string" && vm(e.ease) && (e.ease = Gc[e.ease]);
}
const Ji = 10;
class km extends Hc {
  constructor(t) {
    wm(t), Vc(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new xi({
      ...s,
      autoplay: !1
    }), l = Math.max(Ji, Ee.now() - this.startTime), c = Ye(0, Ji, l - Ji), d = a.sample(l).value, { name: f } = this.options;
    o && f && zc(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const Wo = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(je.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Nm(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Tm(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = Wo(r, t), a = Wo(o, t);
  return !s || !a ? (s !== a && It(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Nm(e) || (n === "spring" || zs(n)) && i;
}
function Ur(e) {
  e.duration = 0, e.type = "keyframes";
}
const Wr = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Sm = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function Cm(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Sm.test(e[t]))
      return !0;
  return !1;
}
const Ho = /* @__PURE__ */ new Set([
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
]), Am = /* @__PURE__ */ rc(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Mm(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(Wr.has(n) || Ho.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return Am() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Wr.has(n) || Ho.has(n) && Cm(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const Pm = 40;
class Em extends $s {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Ee.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || Bs;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = Ee.now();
    let f = !0;
    Tm(t, o, s, a) || (f = !1, (ut.instantAnimations || !l) && d?.(Di(t, i, n)), t[0] = t[t.length - 1], Ur(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Pm ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = f && !c && Mm(i);
    let x;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        x = new km(i);
      } catch {
        x = new xi(i);
      }
    } else
      x = new xi(i);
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
    return this._animation || (this.keyframeResolver?.resume(), mm()), this._animation;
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
class Dm {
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
    return Go(this.animations, "duration");
  }
  get iterationDuration() {
    return Go(this.animations, "iterationDuration");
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
function Go(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Rm extends Dm {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function qc(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const qo = 30, Lm = (e) => !isNaN(parseFloat(e)), gn = {
  current: void 0
};
class xn {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = Ee.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Ee.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Lm(this.current));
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
    return process.env.NODE_ENV !== "production" && Ei(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new mi())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new mi(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    se.read(() => {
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
    return gn.current && gn.current.push(this), this.current;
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
    const t = Ee.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > qo)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, qo);
    return /* @__PURE__ */ sc(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function ft(e, t) {
  return new xn(e, t);
}
function Kc(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function _s(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Kc(n, e) : n;
}
const Vm = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Fm = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Im = {
  type: "keyframes",
  duration: 0.8
}, $m = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, Om = (e, { keyframes: t }) => t.length > 2 ? Im : mt.has(e) ? e.startsWith("scale") ? Fm(t[1]) : Vm : $m, Bm = /* @__PURE__ */ new Set([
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
function jm(e) {
  for (const t in e)
    if (!Bm.has(t))
      return !0;
  return !1;
}
const Ri = (e, t, n, i = {}, r, o) => (s) => {
  const a = _s(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Ie(l);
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
  jm(a) || Object.assign(d, Om(e, d)), d.duration && (d.duration = /* @__PURE__ */ Ie(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Ie(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (Ur(d), d.delay === 0 && (f = !0)), (ut.instantAnimations || ut.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, Ur(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = Di(d.keyframes, a);
    if (h !== void 0) {
      se.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new xi(d) : new Em(d);
}, zm = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function _m(e) {
  const t = zm.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Um = 4;
function Yc(e, t, n = 1) {
  ze(n <= Um, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = _m(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return Ts(s) ? parseFloat(s) : s;
  }
  return Es(r) ? Yc(r, t, n + 1) : r;
}
function Ko(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Us(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = Ko(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = Ko(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function Rt(e, t, n) {
  const i = e.getProps();
  return Us(i, t, n !== void 0 ? n : i.custom, e);
}
const Ws = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...bt
]), Hr = (e) => Array.isArray(e);
function Wm(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, ft(n));
}
function Hm(e) {
  return Hr(e) ? e[e.length - 1] || 0 : e;
}
function Gm(e, t) {
  const n = Rt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = Hm(o[s]);
    Wm(e, s, a);
  }
}
const we = (e) => !!(e && e.getVelocity);
function qm(e) {
  return !!(we(e) && e.add);
}
function Gr(e, t) {
  const n = e.getValue("willChange");
  if (qm(n))
    return n.add(t);
  if (!n && ut.WillChange) {
    const i = new ut.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function $n(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Km = "framerAppearId", Xc = "data-" + $n(Km);
function Qc(e) {
  return e.props[Xc];
}
const Ym = typeof window < "u";
function Xm({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Zc(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Kc(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], m = o?.path;
  m && m.animateVisualElement(e, a, o, n, f);
  for (const p in a) {
    const x = e.getValue(p, e.latestValues[p] ?? null), y = a[p];
    if (y === void 0 || h && Xm(h, p))
      continue;
    const b = {
      delay: n,
      ..._s(o || {}, p)
    };
    d && (b.skipAnimations = !0);
    const w = x.get();
    if (w !== void 0 && !x.isAnimating() && !Array.isArray(y) && y === w && !b.velocity) {
      se.update(() => x.set(y));
      continue;
    }
    let v = !1;
    if (Ym && window.MotionHandoffAnimation) {
      const E = Qc(e);
      if (E) {
        const C = window.MotionHandoffAnimation(E, p, se);
        C !== null && (b.startTime = C, v = !0);
      }
    }
    Gr(e, p);
    const S = c ?? e.shouldReduceMotion;
    x.start(Ri(p, x, y, S && Ws.has(p) ? { type: !1 } : b, e, v));
    const P = x.animation;
    P && f.push(P);
  }
  if (s) {
    const p = () => se.update(() => {
      s && Gm(e, s);
    });
    f.length ? Promise.all(f).then(p) : p();
  }
  return f;
}
function qr(e, t, n = {}) {
  const i = Rt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Zc(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return Qm(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function Qm(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(qr(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + qc(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Zm(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => qr(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = qr(e, t, n);
  else {
    const r = typeof t == "function" ? Rt(e, t, n.custom) : t;
    i = Promise.all(Zc(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Jm = {
  test: (e) => e === "auto",
  parse: (e) => e
}, ep = (e) => (t) => t.test(e), tp = [on, j, tt, ot, bh, yh, Jm], Yo = (e) => tp.find(ep(e));
function np(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Cs(e) : !0;
}
const ip = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function rp(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !ip.has(o) && Sh(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = Os(n, r));
}
class Jc extends Bs {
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
      if (typeof f == "string" && (f = f.trim(), Es(f))) {
        const h = Yc(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !Ws.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = Yo(r), a = Yo(o), l = Do(r), c = Do(o);
    if (l !== c && Et[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (zo(s) && zo(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else Et[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || np(t[r])) && i.push(r);
    i.length && rp(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return Et[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Hs = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Gs = [];
function sp(e) {
  ze(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), eu(e), Gs.unshift(e);
}
function eu(e) {
  Vt(Gs, e);
}
function op(e) {
  return Gs.find((t) => t.test(e));
}
function tu(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      se.update(() => d.set(c));
      continue;
    }
    d.start(Ri(l, d, c, s && Ws.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => se.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function nu(e, t, n, i, r) {
  return tu((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = ap(l) ?? e.read(t, o, l), ze(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = ft(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function ap(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Jt(e) {
  return Ss(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function an(e) {
  return Ss(e) && "ownerSVGElement" in e;
}
const ht = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function qs(e, t, n) {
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
class lp {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = se.render) {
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
function Ks(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new lp(t);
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
const cp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Xo = {};
function up(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Xo[s] || (Xo[s] = (cp[s] || s) + "(")) + ht(a, Fr[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + ht(r, Fr.pathRotation) + ")"), t || "none";
}
const dp = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), er = (e, t) => ht(e.get(t)?.get(), nt[t]), Ys = (e, t, n, i) => {
  let r, o;
  if (mt.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => bt.indexOf(a) - bt.indexOf(l)));
    }
    t.get("transform") || (!Jt(e) && !t.get("transformBox") && Ys(e, t, "transformBox", new xn("fill-box")), t.set("transform", new xn("none"), () => {
      e.style.transform = up(t);
    })), o = t.get("transform");
  } else dp.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new xn(""), () => {
    const s = er(t, "originX") ?? "50%", a = er(t, "originY") ?? "50%", l = er(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : js(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = ht(i.get(), nt[n]);
  };
  return t.set(n, i, r, o);
}, fp = (e) => Jt(e) || an(e), iu = (e, t) => {
  if (mt.has(t))
    return Oc(e, t);
  const n = getComputedStyle(e), i = js(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, hp = /* @__PURE__ */ Ks(Ys, {
  test: fp,
  read: iu
}), mp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, pp = bt.length;
function gp(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < pp; s++) {
    const a = bt[s], l = e[a];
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
      const d = ht(l, nt[a]);
      if (!c) {
        r = !1;
        const f = mp[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${ht(o, nt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Xs(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (mt.has(l)) {
      s = !0;
      continue;
    } else if (bc(l)) {
      r[l] = c;
      continue;
    } else {
      const d = ht(c, nt[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = gp(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const xp = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, yp = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function bp(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? xp : yp;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const Qs = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function ru(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Xs(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const m of Qs)
    f[m] !== void 0 && (h[m] = f[m], delete f[m]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && bp(f, r, o, s, !1);
}
function vp(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Qo = (e, t, n, i, r = n) => {
  const o = vp(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = $n(r));
  const s = nt[n] || nt[r], a = o ? () => {
    e[r] = ht(i.get(), nt[n]);
  } : () => {
    const l = ht(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function wp(e, t, n, i) {
  return se.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new xn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const kp = (e, t, n, i) => n.startsWith("path") ? wp(e, t, n, i) : n.startsWith("attr") ? Qo(e, t, n, i, su(n)) : (n in e.style ? Ys : Qo)(e, t, n, i), Np = (e, t) => mt.has(t) ? nt[t]?.default || 0 : Qs.includes(t) ? iu(e, t) : (t = su(t), e.getAttribute($n(t)) ?? e.getAttribute(t) ?? void 0), Tp = /* @__PURE__ */ Ks(kp, {
  test: an,
  read: Np
});
function su(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function ou({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Sp({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function Cp(e, t) {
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
function tr(e) {
  return e === void 0 || e === 1;
}
function Kr({ scale: e, scaleX: t, scaleY: n }) {
  return !tr(e) || !tr(t) || !tr(n);
}
function St(e) {
  return Kr(e) || au(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function au(e) {
  return Zo(e.x) || Zo(e.y);
}
function Zo(e) {
  return e && e !== "0%";
}
function yi(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Jo(e, t, n, i, r) {
  return r !== void 0 && (e = yi(e, r, i)), yi(e, n, i) + t;
}
function Yr(e, t = 0, n = 1, i, r) {
  e.min = Jo(e.min, t, n, i, r), e.max = Jo(e.max, t, n, i, r);
}
function lu(e, { x: t, y: n }) {
  Yr(e.x, t.translate, t.scale, t.originPoint), Yr(e.y, n.translate, n.scale, n.originPoint);
}
const ea = 0.999999999999, ta = 1.0000000000001;
function Ap(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (Ze(e.x, -o.scroll.offset.x), Ze(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, lu(e, s)), i && St(o.latestValues) && si(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < ta && t.x > ea && (t.x = 1), t.y < ta && t.y > ea && (t.y = 1);
}
function Ze(e, t) {
  e.min += t, e.max += t;
}
function na(e, t, n, i, r = 0.5) {
  const o = ae(e.min, e.max, r);
  Yr(e, t, n, o, i);
}
function ia(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function si(e, t, n) {
  const i = n ?? e;
  na(e.x, ia(t.x, i.x), t.scaleX, t.scale, t.originX), na(e.y, ia(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Zs(e, t) {
  return ou(Cp(e.getBoundingClientRect(), t));
}
function Mp(e, t, n) {
  const i = Zs(e, n), { scroll: r } = t;
  return r && (Ze(i.x, r.offset.x), Ze(i.y, r.offset.y)), i;
}
const Pp = {}, Ep = (e) => an(e) ? Tp : hp;
class Dp {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Jc;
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
    return Zs(this.current);
  }
  getProps() {
    return Pp;
  }
}
function Rp(e, t, n, i) {
  if (i)
    return tu((o) => i.getValue(o, null), t, n, i);
  const r = Ep(e);
  return nu(r, e, t, n, new Dp(r, e));
}
const Lp = /* @__PURE__ */ Ks((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Ss(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Js } = /* @__PURE__ */ xc(queueMicrotask, !1), Ge = {
  x: !1,
  y: !1
};
function cu() {
  return Ge.x || Ge.y;
}
function Vp(e) {
  return e === "x" || e === "y" ? Ge[e] ? null : (Ge[e] = !0, () => {
    Ge[e] = !1;
  }) : Ge.x || Ge.y ? null : (Ge.x = Ge.y = !0, () => {
    Ge.x = Ge.y = !1;
  });
}
function uu(e, t) {
  const n = qs(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Fp(e) {
  return !(e.pointerType === "touch" || cu());
}
function Ip(e, t, n = {}) {
  const [i, r, o] = uu(e, n);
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
      if (!Fp(y))
        return;
      l = !1;
      const b = t(s, y);
      typeof b == "function" && (c = b, s.addEventListener("pointerleave", p, r));
    };
    s.addEventListener("pointerenter", x, r), s.addEventListener("pointerdown", m, r);
  }), o;
}
const du = (e, t) => t ? e === t ? !0 : du(e, t.parentElement) : !1, eo = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, $p = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Op(e) {
  return $p.has(e.tagName) || e.isContentEditable === !0;
}
const Bp = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function jp(e) {
  return Bp.has(e.tagName) || e.isContentEditable === !0;
}
const oi = /* @__PURE__ */ new WeakSet();
function ra(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function nr(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const zp = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = ra(() => {
    if (oi.has(n))
      return;
    nr(n, "down");
    const r = ra(() => {
      nr(n, "up");
    }), o = () => nr(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function sa(e) {
  return eo(e) && !cu();
}
const oa = /* @__PURE__ */ new WeakSet();
function _p(e, t, n = {}) {
  const [i, r, o] = uu(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!sa(a) || oa.has(a))
      return;
    oi.add(l), n.stopPropagation && oa.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (p, x) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", m, d), oi.has(l) && oi.delete(l), sa(p) && typeof c == "function" && c(p, { success: x });
    }, h = (p) => {
      f(p, l === window || l === document || n.useGlobalTarget || du(l, p.target));
    }, m = (p) => {
      f(p, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", m, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), Jt(a) && (a.addEventListener("focus", (c) => zp(c, r)), !Op(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const ai = /* @__PURE__ */ new WeakMap();
let li;
const fu = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : an(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Up = /* @__PURE__ */ fu("inline", "width", "offsetWidth"), Wp = /* @__PURE__ */ fu("block", "height", "offsetHeight");
function Hp({ target: e, borderBoxSize: t }) {
  ai.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Up(e, t);
      },
      get height() {
        return Wp(e, t);
      }
    });
  });
}
function Gp(e) {
  e.forEach(Hp);
}
function qp() {
  typeof ResizeObserver > "u" || (li = new ResizeObserver(Gp));
}
function Kp(e, t) {
  li || qp();
  const n = qs(e);
  return n.forEach((i) => {
    let r = ai.get(i);
    r || (r = /* @__PURE__ */ new Set(), ai.set(i, r)), r.add(t), li?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = ai.get(i);
      r?.delete(t), r?.size || li?.unobserve(i);
    });
  };
}
const ci = /* @__PURE__ */ new Set();
let Kt;
function Yp() {
  Kt = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    ci.forEach((t) => t(e));
  }, window.addEventListener("resize", Kt);
}
function Xp(e) {
  return ci.add(e), Kt || Yp(), () => {
    ci.delete(e), !ci.size && typeof Kt == "function" && (window.removeEventListener("resize", Kt), Kt = void 0);
  };
}
function aa(e, t) {
  return typeof e == "function" ? Xp(e) : Kp(e, t);
}
function Qp(e) {
  return an(e) && e.tagName === "svg";
}
function Zp(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = Dc(r, o, s);
  return t ? a(i) : a;
}
const la = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Yt = () => ({
  x: la(),
  y: la()
}), ca = () => ({ min: 0, max: 0 }), xe = () => ({
  x: ca(),
  y: ca()
}), hu = /* @__PURE__ */ new WeakMap();
function Li(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Sn(e) {
  return typeof e == "string" || Array.isArray(e);
}
const to = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], bi = ["initial", ...to];
function Vi(e) {
  if (Li(e.animate))
    return !0;
  for (let t = 0; t < bi.length; t++)
    if (Sn(e[bi[t]]))
      return !0;
  return !1;
}
function mu(e) {
  return !!(Vi(e) || e.variants);
}
function Jp(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (we(r))
      e.addValue(i, r);
    else if (we(o))
      e.addValue(i, ft(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, ft(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const vi = { current: null }, no = { current: !1 }, eg = typeof window < "u";
function pu() {
  if (no.current = !0, !!eg)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => vi.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      vi.current = !1;
}
const ua = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let wi = {};
function gu(e) {
  wi = e;
}
function tg() {
  return wi;
}
class ng {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Bs, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = Ee.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, se.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = Vi(n), this.isVariantNode = mu(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const m in h) {
      const p = h[m];
      c[m] !== void 0 && we(p) && p.set(c[m]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, hu.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (no.current || pu(), this.shouldReduceMotion = vi.current), process.env.NODE_ENV !== "production" && Ei(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), dt(this.notifyUpdate), dt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Wr.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Hc({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Ie(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = mt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && se.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in wi) {
      const n = wi[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : xe();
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
    for (let i = 0; i < ua.length; i++) {
      const r = ua[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = Jp(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = ft(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (Ts(i) || Cs(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !je.test(i) && je.test(n) && (i = Os(t, n))
    ), this.setBaseTarget(t, we(i) ? i.get() : i)), we(i) ? i.get() : i;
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
      const o = Us(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !we(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new mi()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Js.render(this.render);
  }
}
class xu extends ng {
  constructor() {
    super(...arguments), this.KeyframeResolver = Jc;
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
    we(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class vt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function yu(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function da(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const ln = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (j.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = da(e, t.target.x), i = da(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, ig = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = je.parse(e);
    if (r.length > 5)
      return i;
    const o = je.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = ae(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Xr = {
  borderRadius: {
    ...ln,
    applyTo: [...Hs]
  },
  borderTopLeftRadius: ln,
  borderTopRightRadius: ln,
  borderBottomLeftRadius: ln,
  borderBottomRightRadius: ln,
  boxShadow: ig
};
function bu(e, { layout: t, layoutId: n }) {
  return mt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Xr[e] || e === "opacity");
}
function io(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (we(i[s]) || r && we(r[s]) || bu(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function rg(e) {
  return window.getComputedStyle(e);
}
class sg extends xu {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = yu;
  }
  mount(t) {
    ze(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (mt.has(n))
      return this.projection?.isProjecting ? Or(n) : Oc(t, n);
    {
      const i = rg(t), r = (bc(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Zs(t, n);
  }
  build(t, n, i) {
    Xs(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return io(t, n, i);
  }
}
const vu = /* @__PURE__ */ new Set([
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
]), wu = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function og(e, t, n, i) {
  yu(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(vu.has(r) ? r : $n(r), t.attrs[r]);
}
function ku(e, t, n) {
  const i = io(e, t, n);
  for (const r in e)
    if (we(e[r]) || we(t[r])) {
      const o = bt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class ag extends xu {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = xe;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (mt.has(n)) {
      const i = $c(n);
      return i && i.default || 0;
    }
    if (Qs.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = vu.has(n) ? n : $n(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return ku(t, n, i);
  }
  build(t, n, i) {
    ru(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    og(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = wu(t.tagName), super.mount(t);
  }
}
const lg = bi.length;
function Nu(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Nu(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < lg; n++) {
    const i = bi[n], r = e.props[i];
    (Sn(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Tu(e, t) {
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
const cg = [...to].reverse(), ug = to.length;
function dg(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Zm(e, n, i)));
}
function fg(e) {
  let t = dg(e), n = fa(), i = !0, r = !1;
  const o = (c) => (d, f) => {
    const h = Rt(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: d } = e, f = Nu(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, x = 1 / 0;
    for (let b = 0; b < ug; b++) {
      const w = cg[b], v = n[w], S = d[w] !== void 0 ? d[w] : f[w], P = Sn(S), E = w === c ? v.isActive : null;
      E === !1 && (x = b);
      let C = S === f[w] && S !== d[w] && P;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), v.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && E === null || // If we didn't and don't have any defined prop for this animation type
      !S && !v.prevProp || // Or if the prop doesn't define an animation
      Li(S) || typeof S == "boolean")
        continue;
      if (w === "exit" && v.isActive && E !== !0) {
        v.prevResolvedValues && (p = {
          ...p,
          ...v.prevResolvedValues
        });
        continue;
      }
      const A = hg(v.prevProp, S);
      let M = A || // If we're making this variant active, we want to always make it active
      w === c && v.isActive && !C && P || // If we removed a higher-priority variant (i is in reverse order)
      b > x && P, k = !1;
      const B = Array.isArray(S) ? S : [S];
      let H = B.reduce(o(w), {});
      E === !1 && (H = {});
      const { prevResolvedValues: O = {} } = v, ee = {
        ...O,
        ...H
      }, _ = (G) => {
        M = !0, m.has(G) && (k = !0, m.delete(G)), v.needsAnimating[G] = !0;
        const I = e.getValue(G);
        I && (I.liveStyle = !1);
      };
      for (const G in ee) {
        const I = H[G], q = O[G];
        if (p.hasOwnProperty(G))
          continue;
        let ie = !1;
        Hr(I) && Hr(q) ? ie = !Tu(I, q) || A : ie = I !== q, ie ? I != null ? _(G) : m.add(G) : I !== void 0 && m.has(G) ? _(G) : v.protectedKeys[G] = !0;
      }
      v.prevProp = S, v.prevResolvedValues = H, v.isActive && (p = { ...p, ...H }), (i || r) && e.blockInitialAnimation && (M = !1);
      const le = C && A;
      M && (!le || k) && h.push(...B.map((G) => {
        const I = { type: w };
        if (typeof G == "string" && (i || r) && !le && e.manuallyAnimateOnMount && e.parent) {
          const { parent: q } = e, ie = Rt(q, G);
          if (q.enteringChildren && ie) {
            const { delayChildren: me } = ie.transition || {};
            I.delay = qc(q.enteringChildren, e, me);
          }
        }
        return {
          animation: G,
          options: I
        };
      }));
    }
    if (m.size) {
      const b = {};
      if (typeof d.initial != "boolean") {
        const w = Rt(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        w && w.transition && (b.transition = w.transition);
      }
      m.forEach((w) => {
        const v = e.getBaseTarget(w), S = e.getValue(w);
        S && (S.liveStyle = !0), b[w] = v ?? null;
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
      n = fa(), r = !0;
    }
  };
}
function hg(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Tu(t, e) : !1;
}
function kt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function fa() {
  return {
    animate: kt(!0),
    whileInView: kt(),
    whileHover: kt(),
    whileTap: kt(),
    whileDrag: kt(),
    whileFocus: kt(),
    exit: kt()
  };
}
function Qr(e, t) {
  e.min = t.min, e.max = t.max;
}
function He(e, t) {
  Qr(e.x, t.x), Qr(e.y, t.y);
}
function ha(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Su = 1e-4, mg = 1 - Su, pg = 1 + Su, Cu = 0.01, gg = 0 - Cu, xg = 0 + Cu;
function Le(e) {
  return e.max - e.min;
}
function yg(e, t, n) {
  return Math.abs(e - t) <= n;
}
function ma(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = ae(t.min, t.max, e.origin), e.scale = Le(n) / Le(t), e.translate = ae(n.min, n.max, e.origin) - e.originPoint, (e.scale >= mg && e.scale <= pg || isNaN(e.scale)) && (e.scale = 1), (e.translate >= gg && e.translate <= xg || isNaN(e.translate)) && (e.translate = 0);
}
function yn(e, t, n, i) {
  ma(e.x, t.x, n.x, i ? i.originX : void 0), ma(e.y, t.y, n.y, i ? i.originY : void 0);
}
function pa(e, t, n, i = 0) {
  const r = i ? ae(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Le(t);
}
function bg(e, t, n, i) {
  pa(e.x, t.x, n.x, i?.x), pa(e.y, t.y, n.y, i?.y);
}
function ga(e, t, n, i = 0) {
  const r = i ? ae(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Le(t);
}
function ki(e, t, n, i) {
  ga(e.x, t.x, n.x, i?.x), ga(e.y, t.y, n.y, i?.y);
}
function xa(e, t, n, i, r) {
  return e -= t, e = yi(e, 1 / n, i), r !== void 0 && (e = yi(e, 1 / r, i)), e;
}
function vg(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (tt.test(t) && (t = parseFloat(t), t = ae(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = ae(o.min, o.max, i);
  e === o && (a -= t), e.min = xa(e.min, t, n, a, r), e.max = xa(e.max, t, n, a, r);
}
function ya(e, t, [n, i, r], o, s) {
  vg(e, t[n], t[i], t[r], t.scale, o, s);
}
const wg = ["x", "scaleX", "originX"], kg = ["y", "scaleY", "originY"];
function ba(e, t, n, i) {
  ya(e.x, t, wg, n ? n.x : void 0, i ? i.x : void 0), ya(e.y, t, kg, n ? n.y : void 0, i ? i.y : void 0);
}
function va(e) {
  return e.translate === 0 && e.scale === 1;
}
function Au(e) {
  return va(e.x) && va(e.y);
}
function wa(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Ng(e, t) {
  return wa(e.x, t.x) && wa(e.y, t.y);
}
function ka(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Mu(e, t) {
  return ka(e.x, t.x) && ka(e.y, t.y);
}
function Na(e) {
  return Le(e.x) / Le(e.y);
}
function Ta(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Qe(e) {
  return [e("x"), e("y")];
}
function Tg(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: m, skewX: p, skewY: x } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), x && (i += `skewY(${x}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Sg = Hs.length, Sa = (e) => typeof e == "string" ? parseFloat(e) : e, Ca = (e) => typeof e == "number" || j.test(e);
function Cg(e, t, n, i, r, o) {
  r ? (e.opacity = ae(0, n.opacity ?? 1, Ag(i)), e.opacityExit = ae(t.opacity ?? 1, 0, Mg(i))) : o && (e.opacity = ae(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < Sg; s++) {
    const a = Hs[s];
    let l = Aa(t, a), c = Aa(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Ca(l) === Ca(c) ? (e[a] = Math.max(ae(Sa(l), Sa(c), i), 0), (tt.test(c) || tt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = ae(t.rotate || 0, n.rotate || 0, i));
}
function Aa(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Ag = /* @__PURE__ */ Pu(0, 0.5, dc), Mg = /* @__PURE__ */ Pu(0.5, 0.95, qe);
function Pu(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ nn(e, t, i));
}
function Eu(e, t, n) {
  const i = we(e) ? e : ft(e);
  return i.start(Ri("", i, t, n)), i.animation;
}
function Cn(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Pg = (e, t) => e.depth - t.depth;
class Eg {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Ns(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Vt(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Pg), this.isDirty = !1, this.children.forEach(t);
  }
}
function Dg(e, t) {
  const n = Ee.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (dt(i), e(o - t));
  };
  return se.setup(i, !0), () => dt(i);
}
function ui(e) {
  return we(e) ? e.get() : e;
}
class Rg {
  constructor() {
    this.members = [];
  }
  add(t) {
    Ns(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Vt(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Vt(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const di = {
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
}, ir = ["", "X", "Y", "Z"], Lg = 1e3;
let Vg = 0;
function rr(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Du(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Qc(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", se, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Du(i);
}
function Ru({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = Vg++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach($g), this.nodes.forEach(Ug), this.nodes.forEach(Wg), this.nodes.forEach(Og);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Eg());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new mi()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = an(s) && !Qp(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        se.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const m = window.innerWidth;
          m !== f && (f = m, this.root.updateBlockedByResize = !0, d && d(), d = Dg(h, 250), di.hasAnimatedSinceResize && (di.hasAnimatedSinceResize = !1, this.nodes.forEach(Ea)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || Yg, { onLayoutAnimationStart: x, onLayoutAnimationComplete: y } = c.getProps(), b = !this.targetLayout || !Mu(this.targetLayout, m), w = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || w || f && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ..._s(p, "layout"),
            onPlay: x,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(d, w, v.path);
        } else
          f || Ea(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), dt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Hg), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Du(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(jg), this.nodes.forEach(Ma);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Pa);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(zg), this.nodes.forEach(_g), this.nodes.forEach(Fg), this.nodes.forEach(Ig)) : this.nodes.forEach(Pa), this.clearAllSnapshots();
      const a = Ee.now();
      ye.delta = Ye(0, 1e3 / 60, a - ye.timestamp), ye.timestamp = a, ye.isProcessing = !0, Ki.update.process(ye), Ki.preRender.process(ye), Ki.render.process(ye), ye.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Js.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Bg), this.sharedNodes.forEach(Gg);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, se.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      se.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Le(this.snapshot.measuredBox.x) && !Le(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = xe()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Au(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || St(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), Xg(l), {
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
        return xe();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Qg))) {
        const { scroll: c } = this.root;
        c && (Ze(a.x, c.offset.x), Ze(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = xe();
      if (He(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && He(a, s), Ze(a.x, d.offset.x), Ze(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || xe();
      He(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (Ze(c.x, -f.scroll.offset.x), Ze(c.y, -f.scroll.offset.y)), St(f.latestValues) && si(c, f.latestValues, f.layout?.layoutBox);
      }
      return St(this.latestValues) && si(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = xe();
      He(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!St(c.latestValues))
          continue;
        let d;
        c.instance && (Kr(c.latestValues) && c.updateSnapshot(), d = xe(), He(d, c.measurePageBox())), ba(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return St(this.latestValues) && ba(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== ye.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = ye.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = xe(), this.targetWithTransforms = xe()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), bg(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : He(this.target, this.layout.layoutBox), lu(this.target, this.targetDelta)) : He(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Kr(this.parent.latestValues) || au(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = xe(), this.relativeTargetOrigin = xe(), ki(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), He(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === ye.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      He(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      Ap(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = xe());
      const { target: m } = s;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (ha(this.prevProjectionDelta.x, this.projectionDelta.x), ha(this.prevProjectionDelta.y, this.projectionDelta.y)), yn(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !Ta(this.projectionDelta.x, this.prevProjectionDelta.x) || !Ta(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      this.prevProjectionDelta = Yt(), this.projectionDelta = Yt(), this.projectionDeltaWithTransform = Yt();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = Yt();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const m = xe(), p = c ? c.source : void 0, x = this.layout ? this.layout.source : void 0, y = p !== x, b = this.getStack(), w = !b || b.members.length <= 1, v = !!(y && !w && this.options.crossfade === !0 && !this.path.some(Kg));
      this.animationProgress = 0;
      let S;
      const P = l?.interpolateProjection(s);
      this.mixTargetDelta = (E) => {
        const C = E / 1e3, A = P?.(C);
        A ? (h.x.translate = A.x, h.x.scale = ae(s.x.scale, 1, C), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = A.y, h.y.scale = ae(s.y.scale, 1, C), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (Da(h.x, s.x, C), Da(h.y, s.y, C)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (ki(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), qg(this.relativeTarget, this.relativeTargetOrigin, m, C), S && Ng(this.relativeTarget, S) && (this.isProjectionDirty = !1), S || (S = xe()), He(S, this.relativeTarget)), y && (this.animationValues = f, Cg(f, d, this.latestValues, C, v, w)), A && A.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = A.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (dt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = se.update(() => {
        di.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = ft(0)), this.motionValue.jump(0, !1), this.currentAnimation = Eu(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), Jh(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Lg), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && Lu(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || xe();
          const f = Le(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = Le(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        He(a, d), si(a, c), yn(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new Rg()), this.sharedNodes.get(s).add(a);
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
      l.z && rr("z", s, c, this.animationValues);
      for (let d = 0; d < ir.length; d++)
        rr(`rotate${ir[d]}`, s, c, this.animationValues), rr(`skew${ir[d]}`, s, c, this.animationValues);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = ui(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = ui(a?.pointerEvents) || ""), this.hasProjected && !St(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = Tg(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: m } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const p in Xr) {
        if (d[p] === void 0)
          continue;
        const { correct: x, applyTo: y, isCSSVariable: b } = Xr[p], w = f === "none" ? d[p] : x(d[p], c);
        if (y) {
          const v = y.length;
          for (let S = 0; S < v; S++)
            s[y[S]] = w;
        } else
          b ? this.options.visualElement.renderState.vars[p] = w : s[p] = w;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? ui(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(Ma), this.root.sharedNodes.clear();
    }
  };
}
function Fg(e) {
  e.updateLayout();
}
function Ig(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      Qe((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Le(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Qr(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else Lu(r, t.layoutBox, n) && Qe((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Le(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = Yt();
    yn(s, n, t.layoutBox);
    const a = Yt();
    o ? yn(a, e.applyTransform(i, !0), t.measuredBox) : yn(a, n, t.layoutBox);
    const l = !Au(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const m = e.options.layoutAnchor || void 0, p = xe();
          ki(p, t.layoutBox, f.layoutBox, m);
          const x = xe();
          ki(x, n, h.layoutBox, m), Mu(p, x) || (c = !0), d.options.layoutRoot && (e.relativeTarget = x, e.relativeTargetOrigin = p, e.relativeParent = d);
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
function $g(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Og(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Bg(e) {
  e.clearSnapshot();
}
function Ma(e) {
  e.clearMeasurements();
}
function jg(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Pa(e) {
  e.isLayoutDirty = !1;
}
function zg(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function _g(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Ea(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Ug(e) {
  e.resolveTargetDelta();
}
function Wg(e) {
  e.calcProjection();
}
function Hg(e) {
  e.resetSkewAndRotation();
}
function Gg(e) {
  e.removeLeadSnapshot();
}
function Da(e, t, n) {
  e.translate = ae(t.translate, 0, n), e.scale = ae(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Ra(e, t, n, i) {
  e.min = ae(t.min, n.min, i), e.max = ae(t.max, n.max, i);
}
function qg(e, t, n, i) {
  Ra(e.x, t.x, n.x, i), Ra(e.y, t.y, n.y, i);
}
function Kg(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Yg = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, La = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Va = La("applewebkit/") && !La("chrome/") ? Math.round : qe;
function Fa(e) {
  e.min = Va(e.min), e.max = Va(e.max);
}
function Xg(e) {
  Fa(e.x), Fa(e.y);
}
function Lu(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !yg(Na(t), Na(n), 0.2);
}
function Qg(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Zg = Ru({
  attachResizeListener: (e, t) => Cn(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), sr = {
  current: void 0
}, Vu = Ru({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!sr.current) {
      const e = new Zg({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), sr.current = e;
    }
    return sr.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Fi = sn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Ia(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Jg(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = Ia(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : Ia(e[r], null);
        }
      };
  };
}
function e0(...e) {
  return Mi.useCallback(Jg(...e), e);
}
class t0 extends Mi.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Jt(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Jt(i) && i.offsetWidth || 0, o = Jt(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function n0({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = _e(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Ne(Fi), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = e0(a, d);
  return fs(() => {
    const { width: h, height: m, top: p, left: x, right: y, bottom: b, direction: w } = l.current;
    if (t || o === !1 || !a.current || !h || !m)
      return;
    const v = w === "rtl", S = n === "left" ? v ? `right: ${y}` : `left: ${x}` : v ? `left: ${x}` : `right: ${y}`, P = i === "bottom" ? `bottom: ${b}` : `top: ${p}`;
    a.current.dataset.motionPopId = s;
    const E = document.createElement("style");
    c && (E.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(E), E.sheet && E.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${S}px !important;
            ${P}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(E) && C.removeChild(E);
    };
  }, [t]), u(t0, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : Mi.cloneElement(e, { ref: f }) });
}
const i0 = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = Rn(r0), f = _e(), h = V(n), m = V(i);
  wn(() => {
    h.current = n, m.current = i;
  });
  let p = !0, x = ve(() => (p = !1, {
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
  return o && p && (x = { ...x }), ve(() => {
    d.forEach((y, b) => d.set(b, !1));
  }, [n]), Mi.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(n0, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(Ln.Provider, { value: x, children: e });
};
function r0() {
  return /* @__PURE__ */ new Map();
}
function Fu(e = !0) {
  const t = Ne(Ln);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = _e();
  z(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = ue(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function s0() {
  return o0(Ne(Ln));
}
function o0(e) {
  return e === null ? !0 : e.isPresent;
}
const qn = (e) => e.key || "";
function $a(e) {
  const t = [];
  return df.forEach(e, (n) => {
    ff(n) && t.push(n);
  }), t;
}
const De = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = Fu(s), h = ve(() => $a(e), [e]), m = s && !d ? [] : h.map(qn), p = V(!0), x = V(h), y = Rn(() => /* @__PURE__ */ new Map()), b = V(/* @__PURE__ */ new Set()), [w, v] = F(h), [S, P] = F(h);
  wn(() => {
    s && !d && !S.length && f?.();
  }, [d, s, S.length, f]), wn(() => {
    p.current = !1, x.current = h;
    for (let A = 0; A < S.length; A++) {
      const M = qn(S[A]);
      m.includes(M) ? (y.delete(M), b.current.delete(M)) : y.get(M) !== !0 && y.set(M, !1);
    }
  }, [S, m.length, m.join("-")]);
  const E = [];
  if (h !== w) {
    let A = [...h], M = 0;
    for (const k of S) {
      const B = m.indexOf(qn(k));
      B === -1 ? (A.splice(M++, 0, k), E.push(k)) : M = B + E.length + 1;
    }
    return o === "wait" && E.length && (A = E), P($a(A)), v(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && S.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Ne(ks);
  return u(Y, { children: S.map((A) => {
    const M = qn(A), k = s && !d ? !1 : h === S || m.includes(M), B = () => {
      if (b.current.has(M))
        return;
      if (y.has(M))
        b.current.add(M), y.set(M, !0);
      else
        return;
      let H = !0;
      y.forEach((O) => {
        O || (H = !1);
      }), H && (C?.(), P(x.current), s && f?.(), i && i());
    };
    return u(i0, { isPresent: k, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: k ? void 0 : B, anchorX: a, anchorY: l, children: A }, M);
  }) });
}, Iu = sn({ strict: !1 }), Oa = {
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
let Ba = !1;
function a0() {
  if (Ba)
    return;
  const e = {};
  for (const t in Oa)
    e[t] = {
      isEnabled: (n) => Oa[t].some((i) => !!n[i])
    };
  gu(e), Ba = !0;
}
function $u() {
  return a0(), tg();
}
function l0(e) {
  const t = $u();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  gu(t);
}
const Ii = /* @__PURE__ */ sn({});
function c0(e, t) {
  if (Vi(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Sn(n) ? n : void 0,
      animate: Sn(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function u0(e) {
  const { initial: t, animate: n } = c0(e, Ne(Ii));
  return ve(() => ({ initial: t, animate: n }), [ja(t), ja(n)]);
}
function ja(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const ro = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Ou(e, t, n) {
  for (const i in t)
    !we(t[i]) && !bu(i, n) && (e[i] = t[i]);
}
function d0({ transformTemplate: e }, t) {
  return ve(() => {
    const n = ro();
    return Xs(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function f0(e, t) {
  const n = e.style || {}, i = {};
  return Ou(i, n, e), Object.assign(i, d0(e, t)), i;
}
function h0(e, t) {
  const n = {}, i = f0(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Bu = () => ({
  ...ro(),
  attrs: {}
});
function m0(e, t, n, i) {
  const r = ve(() => {
    const o = Bu();
    return ru(o, t, wu(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    Ou(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const p0 = /* @__PURE__ */ new Set([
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
function Ni(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || p0.has(e);
}
function g0(e, t) {
  return e.startsWith("on") ? !Ni(e) : t?.(e) ?? !Ni(e);
}
function x0(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || we(e[o]) || (g0(o, i) || n === !0 && Ni(o) || !t && !Ni(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const y0 = [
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
function so(e) {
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
      !!(y0.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function b0(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? so(e) ? m0 : h0)(t, i, r, e), d = x0(t, typeof e == "string", o, a), f = e !== hs ? { ...d, ...c, ref: n } : {}, { children: h } = t, m = ve(() => we(h) ? h.get() : h, [h]);
  return hf(e, {
    ...f,
    children: m
  });
}
function v0({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: w0(n, i, r, e),
    renderState: t()
  };
}
function w0(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = ui(o[h]);
  let { initial: s, animate: a } = e;
  const l = Vi(e), c = mu(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !Li(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let m = 0; m < h.length; m++) {
      const p = Us(e, h[m]);
      if (p) {
        const { transitionEnd: x, transition: y, ...b } = p;
        for (const w in b) {
          let v = b[w];
          if (Array.isArray(v)) {
            const S = d ? v.length - 1 : 0;
            v = v[S];
          }
          v !== null && (r[w] = v);
        }
        for (const w in x)
          r[w] = x[w];
      }
    }
  }
  return r;
}
const ju = (e) => (t, n) => {
  const i = Ne(Ii), r = Ne(Ln), o = () => v0(e, t, i, r);
  return n ? o() : Rn(o);
}, k0 = /* @__PURE__ */ ju({
  scrapeMotionValuesFromProps: io,
  createRenderState: ro
}), N0 = /* @__PURE__ */ ju({
  scrapeMotionValuesFromProps: ku,
  createRenderState: Bu
}), T0 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function S0(e, t, n) {
  const i = V(n);
  fs(() => {
    i.current = n;
  });
  const r = V(null);
  return ue((o) => {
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
const zu = sn({});
function Ut(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function C0(e, t, n, i, r, o) {
  const { visualElement: s } = Ne(Ii), a = Ne(Iu), l = Ne(Ln), c = Ne(Fi), d = c.reducedMotion, f = c.skipAnimations, h = V(null), m = V(!1);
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
  const p = h.current, x = Ne(zu);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && A0(h.current, n, r, x);
  const y = V(!1);
  fs(() => {
    p && y.current && p.update(n, l);
  });
  const b = n[Xc], w = V(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return wn(() => {
    m.current = !0, p && (y.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), w.current && p.animationState && p.animationState.animateChanges());
  }), z(() => {
    p && (!w.current && p.animationState && p.animationState.animateChanges(), w.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), w.current = !1), p.enteringChildren = void 0);
  }), p;
}
function A0(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : _u(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && Ut(a),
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
function _u(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : _u(e.parent);
}
function or(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && l0(i);
  const o = n ? n === "svg" : so(e), s = o ? N0 : k0;
  function a(c, d) {
    let f;
    const h = {
      ...Ne(Fi),
      ...c,
      layoutId: M0(c)
    }, { isStatic: m, isValidProp: p } = h, x = u0(c), y = s(c, m);
    if (!m && typeof window < "u") {
      P0(h, i);
      const b = E0(h);
      f = b.MeasureLayout, x.visualElement = C0(e, y, h, r, b.ProjectionNode, o);
    }
    return g(Ii.Provider, { value: x, children: [f && x.visualElement ? u(f, { visualElement: x.visualElement, ...h }) : null, b0(e, c, S0(y, x.visualElement, d), y, m, t, o, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = ms(a);
  return l[T0] = e, l;
}
function M0({ layoutId: e }) {
  const t = Ne(ks).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function P0(e, t) {
  const n = Ne(Iu).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? It(!1, i, "lazy-strict-mode") : ze(!1, i, "lazy-strict-mode");
  }
}
function E0(e) {
  const t = $u(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function D0(e, t) {
  if (typeof Proxy > "u")
    return or;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => or(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && Ei(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, or(s, void 0, e, t)), n.get(s))
  });
}
const R0 = (e, t) => t.isSVG ?? so(e) ? new ag(t) : new sg(t, {
  allowProjection: e !== hs
});
class L0 extends vt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = fg(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Li(t) && (this.unmountControls = t.subscribe(this.node));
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
let V0 = 0;
class F0 extends vt {
  constructor() {
    super(...arguments), this.id = V0++, this.isExitComplete = !1;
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
          const a = Rt(this.node, o, s);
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
const I0 = {
  animation: {
    Feature: L0
  },
  exit: {
    Feature: F0
  }
};
function On(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const $0 = (e) => (t) => eo(t) && e(t, On(t));
function bn(e, t, n, i) {
  return Cn(e, t, $0(n), i);
}
const Uu = ({ current: e }) => e ? e.ownerDocument.defaultView : null, za = (e, t) => Math.abs(e - t);
function O0(e, t) {
  const n = za(e.x, t.x), i = za(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const _a = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Wu {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Kn(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = ar(this.lastMoveEventInfo, this.history), x = this.startEvent !== null, y = O0(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!x && !y)
        return;
      const { point: b } = p, { timestamp: w } = ye;
      this.history.push({ ...b, timestamp: w });
      const { onStart: v, onMove: S } = this.handlers;
      x || (v && v(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), S && S(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, x) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = x, this.lastMoveEventInfo = Kn(x, this.transformPagePoint), se.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, x) => {
      this.end();
      const { onEnd: y, onSessionEnd: b, resumeAnimation: w } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && w && w(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = ar(p.type === "pointercancel" ? this.lastMoveEventInfo : Kn(x, this.transformPagePoint), this.history);
      this.startEvent && y && y(p, v), b && b(p, v);
    }, !eo(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = On(t), c = Kn(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = ye;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, ar(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = Vn(bn(this.contextWindow, "pointermove", this.handlePointerMove, m), bn(this.contextWindow, "pointerup", this.handlePointerUp, m), bn(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (_a.has(i.overflowX) || _a.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), se.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), dt(this.updatePoint);
  }
}
function Kn(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Ua(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function ar({ point: e }, t) {
  return {
    point: e,
    delta: Ua(e, Hu(t)),
    offset: Ua(e, B0(t)),
    velocity: j0(t, 0.1)
  };
}
function B0(e) {
  return e[0];
}
function Hu(e) {
  return e[e.length - 1];
}
function j0(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Hu(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Ie(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Ie(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Be(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function z0(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? ae(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? ae(n, e, i.max) : Math.min(e, n)), e;
}
function Wa(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function _0(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Wa(e.x, n, r),
    y: Wa(e.y, t, i)
  };
}
function Ha(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function U0(e, t) {
  return {
    x: Ha(e.x, t.x),
    y: Ha(e.y, t.y)
  };
}
function W0(e, t) {
  let n = 0.5;
  const i = Le(e), r = Le(t);
  return r > i ? n = /* @__PURE__ */ nn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ nn(e.min, e.max - r, t.min)), Ye(0, 1, n);
}
function H0(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Zr = 0.35;
function G0(e = Zr) {
  return e === !1 ? e = 0 : e === !0 && (e = Zr), {
    x: Ga(e, "left", "right"),
    y: Ga(e, "top", "bottom")
  };
}
function Ga(e, t, n) {
  return {
    min: qa(e, t),
    max: qa(e, n)
  };
}
function qa(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const q0 = /* @__PURE__ */ new WeakMap();
class K0 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = xe(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor(On(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: m, dragPropagation: p, onDragStart: x } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = Vp(m), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Qe((b) => {
        let w = this.getAxisMotionValue(b).get() || 0;
        if (tt.test(w)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const S = v.layout.layoutBox[b];
            S && (w = Le(S) * (parseFloat(w) / 100));
          }
        }
        this.originPoint[b] = w;
      }), x && se.update(() => x(f, h), !1, !0), Gr(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: x, onDrag: y } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: b } = h;
      if (p && this.currentDirection === null) {
        this.currentDirection = X0(b), this.currentDirection !== null && x && x(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, b), this.updateAxis("y", h.point, b), this.visualElement.render(), y && se.update(() => y(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Wu(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: Uu(this.visualElement),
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
    a && se.postRender(() => a(i, r));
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
    if (!i || !Yn(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = z0(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Ut(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = _0(i.layoutBox, t) : this.constraints = !1, this.elastic = G0(n), r !== this.constraints && !Ut(t) && i && this.constraints && !this.hasMutatedConstraints && Qe((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = H0(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Ut(t))
      return !1;
    const i = t.current;
    ze(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = Mp(i, r.root, this.visualElement.getTransformPagePoint());
    let s = U0(r.layout.layoutBox, o);
    if (n) {
      const a = n(Sp(s));
      this.hasMutatedConstraints = !!a, a && (s = ou(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Qe((d) => {
      if (!Yn(d, n, this.currentDirection))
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
    return Gr(this.visualElement, t), i.start(Ri(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Qe((t) => this.getAxisMotionValue(t).stop());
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
    Qe((n) => {
      const { drag: i } = this.getProps();
      if (!Yn(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - ae(s, a, 0.5) + l);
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
    if (!Ut(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Qe((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = W0({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Qe((s) => {
      if (!Yn(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(ae(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    q0.set(this.visualElement, this);
    const t = this.visualElement.current, n = bn(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, m = h !== t && jp(h);
      d && f && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Ut(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Y0(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), se.read(r);
    const a = Cn(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Qe((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Zr, dragMomentum: a = !0 } = t;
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
function Ka(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Y0(e, t, n) {
  const i = aa(e, Ka(n)), r = aa(t, Ka(n));
  return () => {
    i(), r();
  };
}
function Yn(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function X0(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Q0 extends vt {
  constructor(t) {
    super(t), this.removeGroupControls = qe, this.removeListeners = qe, this.controls = new K0(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || qe;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const lr = (e) => (t, n) => {
  e && se.update(() => e(t, n), !1, !0);
};
class Z0 extends vt {
  constructor() {
    super(...arguments), this.removePointerDownListener = qe;
  }
  onPointerDown(t) {
    this.session = new Wu(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Uu(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: lr(t),
      onStart: lr(n),
      onMove: lr(i),
      onEnd: (o, s) => {
        delete this.session, r && se.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = bn(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let cr = !1;
class J0 extends mf {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), cr && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), di.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), cr = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || se.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Js.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    cr = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Gu(e) {
  const [t, n] = Fu(), i = Ne(ks);
  return u(J0, { ...e, layoutGroup: i, switchLayoutGroup: Ne(zu), isPresent: t, safeToRemove: n });
}
const ex = {
  pan: {
    Feature: Z0
  },
  drag: {
    Feature: Q0,
    ProjectionNode: Vu,
    MeasureLayout: Gu
  }
};
function Ya(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && se.postRender(() => o(t, On(t)));
}
class tx extends vt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Ip(t, (n, i) => (Ya(this.node, i, "Start"), (r) => Ya(this.node, r, "End"))));
  }
  unmount() {
  }
}
class nx extends vt {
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
    this.unmount = Vn(Cn(this.node.current, "focus", () => this.onFocus()), Cn(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Xa(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && se.postRender(() => o(t, On(t)));
}
class ix extends vt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = _p(t, (r, o) => (Xa(this.node, o, "Start"), (s, { success: a }) => Xa(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Jr = /* @__PURE__ */ new WeakMap(), ur = /* @__PURE__ */ new WeakMap(), rx = (e) => {
  const t = Jr.get(e.target);
  t && t(e);
}, sx = (e) => {
  e.forEach(rx);
};
function ox({ root: e, ...t }) {
  const n = e || document;
  ur.has(n) || ur.set(n, {});
  const i = ur.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(sx, { root: e, ...t })), i[r];
}
function ax(e, t, n) {
  const i = ox(t);
  return Jr.set(e, n), i.observe(e), () => {
    Jr.delete(e), i.unobserve(e);
  };
}
const lx = {
  some: 0,
  all: 1
};
class cx extends vt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : lx[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = ax(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(ux(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function ux({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const dx = {
  inView: {
    Feature: cx
  },
  tap: {
    Feature: ix
  },
  focus: {
    Feature: nx
  },
  hover: {
    Feature: tx
  }
}, fx = {
  layout: {
    ProjectionNode: Vu,
    MeasureLayout: Gu
  }
}, hx = {
  ...I0,
  ...dx,
  ...ex,
  ...fx
}, mx = /* @__PURE__ */ D0(hx, R0);
function qu(e) {
  const t = Rn(() => ft(e)), { isStatic: n } = Ne(Fi);
  if (n) {
    const [, i] = F(e);
    z(() => t.on("change", i), []);
  }
  return t;
}
function Ku(e, t) {
  const n = qu(t()), i = () => n.set(t());
  return i(), wn(() => {
    const r = () => se.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), dt(i);
    };
  }), n;
}
function px(e) {
  gn.current = [], e();
  const t = Ku(gn.current, e);
  return gn.current = void 0, t;
}
function gx(e, t, n, i) {
  if (typeof e == "function")
    return px(e);
  const o = typeof t == "function" ? t : Zp(t, n, i), s = Array.isArray(e) ? Qa(e, o) : Qa([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function Qa(e, t) {
  const n = Rn(() => []);
  return Ku(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function he() {
  !no.current && pu();
  const [e] = F(vi.current);
  return process.env.NODE_ENV !== "production" && Ei(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function oo(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Yu(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && oo(t) ? qs(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function xx(e, t, n) {
  return e * (t + 1) + n * t;
}
function Za(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function yx(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Vt(e, r), i--);
  }
}
function bx(e, t, n, i, r, o) {
  yx(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: ae(r, o, i[s]),
      easing: /* @__PURE__ */ pc(n, s)
    });
}
function vx(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function wx(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const kx = "easeInOut", dr = 20;
function Nx(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, f);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, Za(f, p.at, d, c));
      continue;
    }
    let [x, y, b = {}] = p;
    b.at !== void 0 && (f = Za(f, b.at, d, c));
    let w = 0;
    const v = (S, P, E, C = 0, A = 0) => {
      const M = Tx(S), { delay: k = 0, times: B = Lc(M), type: H = t.type || "keyframes", repeat: O, repeatType: ee, repeatDelay: _ = 0, ...le } = P;
      let { ease: Z = t.ease || "easeOut", duration: G } = P;
      const I = typeof k == "function" ? k(C, A) : k, q = M.length, ie = zs(H) ? H : r?.[H || "keyframes"];
      if (q <= 2 && ie) {
        let R = 100;
        if (q === 2 && Ax(M)) {
          const U = M[1] - M[0];
          R = Math.abs(U);
        }
        const L = {
          ...t,
          ...le
        };
        G !== void 0 && (L.duration = /* @__PURE__ */ Ie(G));
        const D = Mc(L, R, ie);
        Z = D.ease, G = D.duration;
      }
      G ?? (G = o);
      const me = f + I;
      B.length === 1 && B[0] === 0 && (B[1] = 1);
      const Ce = B.length - M.length;
      if (Ce > 0 && Rc(B, Ce), M.length === 1 && M.unshift(null), O && It(O < dr, `Sequence segments can't repeat ${O} times — ignoring repeat option. Use a value below ${dr} or apply repeat at the sequence level instead.`), O && O < dr) {
        const R = G > 0 ? _ / G : 0;
        G = xx(G, O, _);
        const L = [...M], D = [...B];
        Z = Array.isArray(Z) ? [...Z] : [Z];
        const U = [...Z], X = ee === "reverse" || ee === "mirror";
        let T = L, te = U;
        X && (T = [...L].reverse(), ee === "reverse" && (te = [...U].reverse().map((J) => typeof J == "function" ? /* @__PURE__ */ As(J) : J)));
        for (let J = 0; J < O; J++) {
          const pe = X && J % 2 === 0, ke = pe ? T : L, We = pe ? te : U, Ue = (J + 1) * (1 + R);
          R > 0 && (M.push(M[M.length - 1]), B.push(Ue), Z.push("linear")), M.push(...ke);
          for (let Se = 0; Se < ke.length; Se++)
            B.push(D[Se] + Ue), Z.push(Se === 0 ? "linear" : /* @__PURE__ */ pc(We, Se - 1));
        }
        vx(B, O, R);
      }
      const N = me + G;
      bx(E, M, Z, B, me, N), w = Math.max(I + G, w), h = Math.max(N, h);
    };
    if (we(x)) {
      const S = Ja(x, a);
      v(y, b, el("default", S));
    } else {
      const S = Yu(x, y, i, l), P = S.length;
      for (let E = 0; E < P; E++) {
        y = y, b = b;
        const C = S[E], A = Ja(C, a);
        for (const M in y)
          v(y[M], Sx(b, M), el(M, A), E, P);
      }
    }
    d = f, f += w;
  }
  return a.forEach((m, p) => {
    for (const x in m) {
      const y = m[x];
      y.sort(wx);
      const b = [], w = [], v = [];
      for (let C = 0; C < y.length; C++) {
        const { at: A, value: M, easing: k } = y[C];
        b.push(M), w.push(/* @__PURE__ */ nn(0, h, A)), v.push(k || "easeOut");
      }
      w[0] !== 0 && (w.unshift(0), b.unshift(b[0]), v.unshift(kx)), w[w.length - 1] !== 1 && (w.push(1), b.push(null)), s.has(p) || s.set(p, {
        keyframes: {},
        transition: {}
      });
      const S = s.get(p);
      S.keyframes[x] = b;
      const { type: P, ...E } = t;
      S.transition[x] = {
        ...E,
        duration: h,
        ease: v,
        times: w,
        ...n
      };
    }
  }), s;
}
function Ja(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function el(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function Tx(e) {
  return Array.isArray(e) ? e : [e];
}
function Sx(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const Cx = (e) => typeof e == "number", Ax = (e) => e.every(Cx);
function Mx(e, t) {
  return we(e) || typeof e == "number" || typeof e == "string" && !oo(t);
}
function Xu(e, t, n, i) {
  const r = [];
  if (Mx(e, t))
    r.push(Eu(e, oo(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = Yu(e, t, i), s = o.length;
    ze(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...Rp(l, t, c, hu.get(l))) : r.push(...nu(op(l) ?? Lp, l, t, c));
    }
  }
  return r;
}
function Px(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = ft(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return Nx(r, t, n, { spring: Tn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...Xu(l, s, a));
  }), i;
}
function Ex(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function Dx(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), Ex(o)) {
      const { onComplete: h, ...m } = s || {};
      typeof h == "function" && (c = h), l = Px(o, { ...d, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = Xu(o, s, { ...d, ...m }, t);
    }
    const f = new Rm(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      Vt(t.animations, f);
    })), f;
  }
  return r;
}
const fr = Object.assign(Dx(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: sp,
  removeEffect: eu
}), K = mx;
function An(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function V2(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Qu(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Bn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Qu(t);
}
function Zu(e, t = Date.now()) {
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
function Rx(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function F2(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Ve(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const Lx = typeof window > "u" ? z : et, Vx = de.out;
function ao(e) {
  const t = V(null), [n, i] = F(0), [r, o] = F(!1), [s, a] = F(e), l = V(e);
  l.current !== e && (l.current = e, s && a(!1)), Lx(() => {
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
  const c = he();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Q.settle, ease: Vx },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const Fx = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Ti(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function Ix({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  z(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: Bn(r) });
}
function Ju({ open: e }) {
  const t = he() === !0;
  return /* @__PURE__ */ u(
    K.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: de.out },
      children: /* @__PURE__ */ u(W, { name: "chevron-down" })
    }
  );
}
function ed({ open: e, id: t, className: n, children: i }) {
  const r = ao(e);
  return /* @__PURE__ */ u(K.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function $x(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Ti(e, Date.now()))} seconds`;
  const n = Ti(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function td({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  z(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = _e(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: c ? () => i((d) => !d) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: $(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(W, { name: Fx[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(Ix, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Bn(Ti(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Ju, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: $x(e) })
        ]
      }
    ),
    /* @__PURE__ */ g(ed, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function Ox(e) {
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
function Bx({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = _e();
  z(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + Ti(a, Date.now()), 0);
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(W, { name: "dots" }) }),
          /* @__PURE__ */ g("span", { className: "mono-label text-muted", children: [
            e.length,
            " STEPS"
          ] }),
          /* @__PURE__ */ g("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            Bn(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Ju, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(ed, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(td, { step: s }, s.id)) })
  ] });
}
function jx({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: Ox(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(Bx, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(td, { step: n.step }, n.step.id)
  ) });
}
function zx({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ g("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(W, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(W, { name: "xmark" }) }),
      /* @__PURE__ */ g("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ g("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: $("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(W, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function _x({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return z(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(Y, { children: Bn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function I2({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? An(e.revision) : null,
    n ? /* @__PURE__ */ u(_x, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Qu(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(W, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(W, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted [letter-spacing:0.06em]", children: s.map((a, l) => /* @__PURE__ */ g("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(jx, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(zx, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function tl(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Mn = Oi(/[A-Za-z]/), lo = Oi(/[\dA-Za-z]/);
function Ux(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Xt(e) {
  return e !== null && e < -2;
}
function $e(e) {
  return e !== null && (e < 0 || e === 32);
}
function at(e) {
  return e === -2 || e === -1 || e === 32;
}
const $i = Oi(new RegExp("\\p{P}|\\p{S}", "u")), Ft = Oi(/\s/);
function Oi(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function Wx(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Bi = (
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
      return Kx;
    if (typeof e == "function")
      return ji(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Hx(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        Gx(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return qx(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Hx(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Bi(e[n]);
  return ji(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function Gx(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return ji(n);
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
function qx(e) {
  return ji(t);
  function t(n) {
    return n && n.type === e;
  }
}
function ji(e) {
  return t;
  function t(n, i, r) {
    return !!(Yx(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function Kx() {
  return !0;
}
function Yx(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const nd = [], Xx = !0, vn = !1, es = "skip";
function id(e, t, n, i) {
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
  const c = Bi(o), d = r ? 1 : -1;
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
      let w = nd;
      if (a && b && (w = nl(a(h, p, m)), w[0] === vn))
        return w;
      if ("children" in h && h.children) {
        const v = (
          /** @type {UnistParent} */
          h
        );
        if (v.children && w[0] !== es) {
          let S = (r ? -1 : v.children.length) + d;
          const P = [...p, v];
          for (; S > -1 && S < v.children.length; ) {
            const E = v.children[S], C = f(E, S, P)();
            if (C[0] === vn)
              return C;
            S = typeof C[1] == "number" ? C[1] : S + d;
          }
        }
      }
      if (l && b) {
        const v = nl(l(h, p, m));
        if (v[0] === es)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === vn || typeof v[1] == "number")
          return v;
      }
      return w;
    }
  }
}
function nl(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [Xx, e] : e == null ? nd : [e];
}
function Qx(e, t, n) {
  const r = Bi((n || {}).ignore || []), o = Zx(t);
  let s = -1;
  for (; ++s < o.length; )
    id(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return es;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], m = o[s][0], p = o[s][1];
    let x = 0, y = !1, b = [];
    m.lastIndex = 0;
    let w = m.exec(c.value);
    for (; w; ) {
      const S = w.index, P = {
        index: w.index,
        input: w.input,
        stack: [...d, c]
      };
      let E = p(...w, P);
      if (typeof E == "string" && (E = E.length > 0 ? { type: "text", value: E } : void 0), E === !1)
        m.lastIndex = S + 1;
      else {
        if (x !== S && v({ type: "text", value: c.value.slice(x, S) }), Array.isArray(E))
          for (const C of E) v(C);
        else E && v(E);
        x = S + w[0].length, y = !0;
      }
      if (!m.global)
        break;
      w = m.exec(c.value);
    }
    return y ? (x < c.value.length && v({ type: "text", value: c.value.slice(x) }), h.children.splice(f, 1, ...b)) : b = [c], f + b.length;
    function v(S) {
      const P = b[b.length - 1];
      P && P.type === "text" && S.type === "text" ? P.value += S.value : b.push(S);
    }
  }
}
function Zx(e) {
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
    t.push([Jx(r[0]), e1(r[1])]);
  }
  return t;
}
function Jx(e) {
  return typeof e == "string" ? new RegExp(Wx(e), "g") : e;
}
function e1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const hr = "phrasing", mr = ["autolink", "link", "image", "label"];
function t1() {
  return {
    transforms: [l1],
    enter: {
      literalAutolink: i1,
      literalAutolinkEmail: pr,
      literalAutolinkHttp: pr,
      literalAutolinkWww: pr
    },
    exit: {
      literalAutolink: a1,
      literalAutolinkEmail: o1,
      literalAutolinkHttp: r1,
      literalAutolinkWww: s1
    }
  };
}
function n1() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: hr,
        notInConstruct: mr
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: hr,
        notInConstruct: mr
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: hr,
        notInConstruct: mr
      }
    ]
  };
}
function i1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function pr(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function r1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function s1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function o1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function a1(e) {
  this.exit(e);
}
function l1(e) {
  Qx(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, c1],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, u1]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function c1(e, t, n, i, r) {
  let o = "";
  if (!rd(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !d1(n)))
    return !1;
  const s = f1(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function u1(e, t, n, i) {
  return (
    // Not an expected previous character.
    !rd(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function d1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function f1(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = tl(e, "(");
  let o = tl(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function rd(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Ft(n) || $i(n)) && (!t || n !== 47);
}
function jn(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
sd.peek = w1;
function h1() {
  this.buffer();
}
function m1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function p1() {
  this.buffer();
}
function g1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function x1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = jn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function y1(e) {
  this.exit(e);
}
function b1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = jn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function v1(e) {
  this.exit(e);
}
function w1() {
  return "[";
}
function sd(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function k1() {
  return {
    enter: {
      gfmFootnoteCallString: h1,
      gfmFootnoteCall: m1,
      gfmFootnoteDefinitionLabelString: p1,
      gfmFootnoteDefinition: g1
    },
    exit: {
      gfmFootnoteCallString: x1,
      gfmFootnoteCall: y1,
      gfmFootnoteDefinitionLabelString: b1,
      gfmFootnoteDefinition: v1
    }
  };
}
function N1(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: sd },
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
        t ? od : T1
      )
    )), c(), l;
  }
}
function T1(e, t, n) {
  return t === 0 ? e : od(e, t, n);
}
function od(e, t, n) {
  return (n ? "" : "    ") + e;
}
const S1 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
co.attention = E1;
co.peek = D1;
function C1() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: M1 },
    exit: { strikethrough: P1 }
  };
}
function A1() {
  return {
    handlers: { delete: co },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: S1
      }
    ]
  };
}
function M1(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function P1(e) {
  this.exit(e);
}
function co(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function E1() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function D1() {
  return "~";
}
function R1(e) {
  return e.length;
}
function L1(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || R1, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const x = [], y = [];
    let b = -1;
    for (e[d].length > c && (c = e[d].length); ++b < e[d].length; ) {
      const w = V1(e[d][b]);
      if (n.alignDelimiters !== !1) {
        const v = r(w);
        y[b] = v, (l[b] === void 0 || v > l[b]) && (l[b] = v);
      }
      x.push(w);
    }
    s[d] = x, a[d] = y;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      o[f] = il(i[f]);
  else {
    const x = il(i);
    for (; ++f < c; )
      o[f] = x;
  }
  f = -1;
  const h = [], m = [];
  for (; ++f < c; ) {
    const x = o[f];
    let y = "", b = "";
    x === 99 ? (y = ":", b = ":") : x === 108 ? y = ":" : x === 114 && (b = ":");
    let w = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - y.length - b.length
    );
    const v = y + "-".repeat(w) + b;
    n.alignDelimiters !== !1 && (w = y.length + w + b.length, w > l[f] && (l[f] = w), m[f] = w), h[f] = v;
  }
  s.splice(1, 0, h), a.splice(1, 0, m), d = -1;
  const p = [];
  for (; ++d < s.length; ) {
    const x = s[d], y = a[d], b = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : c;
    f = -1;
    const w = [];
    for (; ++f < b; ) {
      const v = x[f] || "";
      let S = "", P = "";
      if (n.alignDelimiters !== !1) {
        const E = l[f] - (y[f] || 0), C = o[f];
        if (C === 114)
          S = " ".repeat(E);
        else if (C === 99) {
          const A = E / 2;
          E % 2 ? (S = " ".repeat(A + 0.5), P = " ".repeat(A - 0.5)) : (S = " ".repeat(A), P = S);
        } else
          P = " ".repeat(E);
      }
      n.delimiterStart !== !1 && !f && w.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || f) && w.push(" "), n.alignDelimiters !== !1 && w.push(S), w.push(v), n.alignDelimiters !== !1 && w.push(P), n.padding !== !1 && w.push(" "), (n.delimiterEnd !== !1 || f !== b - 1) && w.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? w.join("").replace(/ +$/, "") : w.join("")
    );
  }
  return p.join(`
`);
}
function V1(e) {
  return e == null ? "" : String(e);
}
function il(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function F1(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    I1
  );
  return r(), s;
}
function I1(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function $1(e, t) {
  return rl(e, t.inConstruct, !0) && !rl(e, t.notInConstruct, !1);
}
function rl(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function sl(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && $1(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function O1(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function B1(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function j1(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function z1(e, t, n, i) {
  const r = j1(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (B1(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, _1);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(O1(o, r) + 1, 3)), c = n.enter("codeFenced");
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
function _1(e, t, n) {
  return (n ? "" : "    ") + e;
}
function uo(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function U1(e, t, n, i) {
  const r = uo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function W1(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function Pn(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Si(e) {
  if (e === null || $e(e) || Ft(e))
    return 1;
  if ($i(e))
    return 2;
}
function Ci(e, t, n) {
  const i = Si(e), r = Si(t);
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
ad.peek = H1;
function ad(e, t, n, i) {
  const r = W1(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = Ci(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Pn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Ci(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Pn(f));
  const m = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function H1(e, t, n) {
  return n.options.emphasis || "*";
}
function ld(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), id(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const G1 = {};
function fo(e, t) {
  const n = G1, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return cd(e, i, r);
}
function cd(e, t, n) {
  if (q1(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return ol(e.children, t, n);
  }
  return Array.isArray(e) ? ol(e, t, n) : "";
}
function ol(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = cd(e[r], t, n);
  return i.join("");
}
function q1(e) {
  return !!(e && typeof e == "object");
}
function K1(e, t) {
  let n = !1;
  return ld(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, vn;
  }), !!((!e.depth || e.depth < 3) && fo(e) && (t.options.setext || n));
}
function Y1(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (K1(e, n)) {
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
  return /^[\t ]/.test(c) && (c = Pn(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
ud.peek = X1;
function ud(e) {
  return e.value || "";
}
function X1() {
  return "<";
}
dd.peek = Q1;
function dd(e, t, n, i) {
  const r = uo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function Q1() {
  return "!";
}
fd.peek = Z1;
function fd(e, t, n, i) {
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
function Z1() {
  return "!";
}
hd.peek = J1;
function hd(e, t, n) {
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
function J1() {
  return "`";
}
function md(e, t) {
  const n = fo(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
pd.peek = ey;
function pd(e, t, n, i) {
  const r = uo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (md(e, n)) {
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
function ey(e, t, n) {
  return md(e, n) ? "<" : "[";
}
gd.peek = ty;
function gd(e, t, n, i) {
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
function ty() {
  return "[";
}
function ho(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function ny(e) {
  const t = ho(e), n = e.options.bulletOther;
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
function iy(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function xd(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function ry(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? iy(n) : ho(n);
  const a = e.ordered ? s === "." ? ")" : "." : ny(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), xd(n) === s && d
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
function sy(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function oy(e, t, n, i) {
  const r = sy(n);
  let o = n.bulletCurrent || ho(n);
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
function ay(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const ly = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Bi([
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
function cy(e, t, n, i) {
  return (e.children.some(function(s) {
    return ly(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function uy(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
yd.peek = dy;
function yd(e, t, n, i) {
  const r = uy(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = Ci(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Pn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Ci(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Pn(f));
  const m = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function dy(e, t, n) {
  return n.options.strong || "*";
}
function fy(e, t, n, i) {
  return n.safe(e.value, i);
}
function hy(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function my(e, t, n) {
  const i = (xd(n) + (n.options.ruleSpaces ? " " : "")).repeat(hy(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const ts = {
  blockquote: F1,
  break: sl,
  code: z1,
  definition: U1,
  emphasis: ad,
  hardBreak: sl,
  heading: Y1,
  html: ud,
  image: dd,
  imageReference: fd,
  inlineCode: hd,
  link: pd,
  linkReference: gd,
  list: ry,
  listItem: oy,
  paragraph: ay,
  root: cy,
  strong: yd,
  text: fy,
  thematicBreak: my
};
function py() {
  return {
    enter: {
      table: gy,
      tableData: al,
      tableHeader: al,
      tableRow: yy
    },
    exit: {
      codeText: by,
      table: xy,
      tableData: gr,
      tableHeader: gr,
      tableRow: gr
    }
  };
}
function gy(e) {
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
function xy(e) {
  this.exit(e), this.data.inTable = void 0;
}
function yy(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function gr(e) {
  this.exit(e);
}
function al(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function by(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, vy));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function vy(e, t) {
  return t === "|" ? t : e;
}
function wy(e) {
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
    join: [ky],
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
    const b = d(m, x, y), w = b[0];
    if (w) {
      let v = m.align ? m.align.length : 0, S = -1;
      if (!v)
        for (; ++S < b.length; )
          b[S].length > v && (v = b[S].length);
      for (; w.length < v; ) w.push("");
    }
    return c(b, m.align);
  }
  function a(m, p, x, y) {
    const b = f(m, x, y), w = c([b]);
    return w.slice(0, w.indexOf(`
`));
  }
  function l(m, p, x, y) {
    const b = x.enter("tableCell"), w = x.enter("phrasing"), v = x.containerPhrasing(m, {
      ...y,
      before: o,
      after: o
    });
    return w(), b(), v;
  }
  function c(m, p) {
    return L1(m, {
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
    const w = [], v = p.enter("table");
    for (; ++b < y.length; )
      w[b] = f(y[b], p, x);
    return v(), w;
  }
  function f(m, p, x) {
    const { children: y } = m;
    let b = -1;
    const w = [], v = p.enter("tableRow");
    for (; ++b < y.length; )
      w[b] = l(y[b], m, p, x);
    return v(), w;
  }
  function h(m, p, x) {
    const y = ts.inlineCode(m, p, x);
    if (!x.stack.includes("tableCell")) return y;
    const b = [];
    let w = 0, v = y.indexOf("|");
    for (; v !== -1; ) {
      let S = v;
      for (; S > w && y.charCodeAt(S - 1) === 92; )
        S--;
      b.push(y.slice(w, v)), (v - S) % 2 === 0 && b.push("\\"), w = v, v = y.indexOf("|", v + 1);
    }
    return b.push(y.slice(w)), b.join("");
  }
}
function ky(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Ny(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Ny(e, t) {
  let n = !1;
  return ld(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, vn;
  }), !!((!e.depth || e.depth < 3) && fo(e) && (t.options.setext || n));
}
function Ty() {
  return {
    exit: {
      taskListCheckValueChecked: ll,
      taskListCheckValueUnchecked: ll,
      paragraph: Cy
    }
  };
}
function Sy() {
  return {
    handlers: { paragraph: Ay },
    join: [My]
  };
}
function ll(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Cy(e) {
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
function Ay(e, t, n, i) {
  if (!t || t.type !== "listItem" || bd(t) !== e)
    return ts.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = ts.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function My(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = bd(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function bd(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Py() {
  return [
    t1(),
    k1(),
    C1(),
    py(),
    Ty()
  ];
}
function Ey(e) {
  return {
    extensions: [
      n1(),
      N1(e),
      A1(),
      wy(e),
      Sy()
    ]
  };
}
function fi(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const cl = {}.hasOwnProperty;
function Dy(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Ry(t, e[n]);
  return t;
}
function Ry(e, t) {
  let n;
  for (n in t) {
    const r = (cl.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        cl.call(r, s) || (r[s] = []);
        const a = o[s];
        Ly(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function Ly(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  fi(e, 0, 0, i);
}
const Vy = {
  tokenize: jy,
  partial: !0
}, vd = {
  tokenize: zy,
  partial: !0
}, wd = {
  tokenize: _y,
  partial: !0
}, kd = {
  tokenize: Uy,
  partial: !0
}, Fy = {
  tokenize: Wy,
  partial: !0
}, Nd = {
  name: "wwwAutolink",
  tokenize: Oy,
  previous: Sd
}, Td = {
  name: "protocolAutolink",
  tokenize: By,
  previous: Cd
}, pt = {
  name: "emailAutolink",
  tokenize: $y,
  previous: Ad
}, it = {};
function Iy() {
  return {
    text: it
  };
}
let Nt = 48;
for (; Nt < 123; )
  it[Nt] = pt, Nt++, Nt === 58 ? Nt = 65 : Nt === 91 && (Nt = 97);
it[43] = pt;
it[45] = pt;
it[46] = pt;
it[95] = pt;
it[72] = [pt, Td];
it[104] = [pt, Td];
it[87] = [pt, Nd];
it[119] = [pt, Nd];
function $y(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !ns(f) || !Ad.call(i, i.previous) || mo(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return ns(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(Fy, d, c)(f) : f === 45 || f === 95 || lo(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && Mn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function Oy(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Sd.call(i, i.previous) || mo(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Vy, e.attempt(vd, e.attempt(wd, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function By(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && Cd.call(i, i.previous) && !mo(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (Mn(f) && r.length < 5)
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
    return f === null || Ux(f) || $e(f) || Ft(f) || $i(f) ? n(f) : e.attempt(vd, e.attempt(wd, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function jy(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function zy(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(kd, l, a)(c) : c === null || $e(c) || Ft(c) || c !== 45 && $i(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function _y(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(kd, t, o)(s) : s === null || $e(s) || Ft(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function Uy(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || $e(a) || Ft(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || $e(a) || Ft(a) ? t(a) : i(a);
  }
  function o(a) {
    return Mn(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : Mn(a) ? (e.consume(a), s) : n(a);
  }
}
function Wy(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return lo(o) ? n(o) : t(o);
  }
}
function Sd(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || $e(e);
}
function Cd(e) {
  return !Mn(e);
}
function Ad(e) {
  return !(e === 47 || ns(e));
}
function ns(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || lo(e);
}
function mo(e) {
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
function Hy(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function lt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return at(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return at(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Gy = {
  partial: !0,
  tokenize: qy
};
function qy(e, t, n) {
  return i;
  function i(o) {
    return at(o) ? lt(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Xt(o) ? t(o) : n(o);
  }
}
const Ky = {
  tokenize: nb,
  partial: !0
};
function Yy() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Jy,
        continuation: {
          tokenize: eb
        },
        exit: tb
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Zy
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Xy,
        resolveTo: Qy
      }
    }
  };
}
function Xy(e, t, n) {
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
    const c = jn(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Qy(e, t) {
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
function Zy(e, t, n) {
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
      f === null || f === 91 || $e(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(jn(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return $e(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, c) : c(f);
  }
}
function Jy(e, t, n) {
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
      p === null || p === 91 || $e(p)
    )
      return n(p);
    if (p === 93) {
      e.exit("chunkString");
      const x = e.exit("gfmFootnoteDefinitionLabelString");
      return o = jn(i.sliceSerialize(x)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return $e(p) || (a = !0), s++, e.consume(p), p === 92 ? f : d;
  }
  function f(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), s++, d) : d(p);
  }
  function h(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(o) || r.push(o), lt(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function eb(e, t, n) {
  return e.check(Gy, t, e.attempt(Ky, t, n));
}
function tb(e) {
  e.exit("gfmFootnoteDefinition");
}
function nb(e, t, n) {
  const i = this;
  return lt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function ib(e) {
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
            m && fi(h, h.length, 0, Hy(m, s.slice(c + 1, l), a)), fi(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), fi(s, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const x = Si(c);
      if (p === 126)
        return f > 1 ? l(p) : (s.consume(p), f++, m);
      if (f < 2 && !n) return l(p);
      const y = s.exit("strikethroughSequenceTemporary"), b = Si(p);
      return y._open = !b || b === 2 && !!x, y._close = !x || x === 2 && !!b, a(p);
    }
  }
}
class rb {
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
    sb(this, t, n, i);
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
function sb(e, t, n, i) {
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
function ob(e, t) {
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
function ab() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: lb,
        resolveAll: cb
      }
    }
  };
}
function lb(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(k) {
    let B = i.events.length - 1;
    for (; B > -1; ) {
      const {
        type: ee
      } = i.events[B][1];
      if (ee === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ee === "linePrefix")
        B--;
      else
        break;
    }
    const H = B > -1 ? i.events[B][1].type : null, O = H === "tableHead" || H === "tableRow" ? E : l;
    return O === E && i.parser.lazy[i.now().line] ? n(k) : O(k);
  }
  function l(k) {
    return e.enter("tableHead"), e.enter("tableRow"), c(k);
  }
  function c(k) {
    return k === 124 || (s = !0, o += 1), d(k);
  }
  function d(k) {
    return k === null ? n(k) : Xt(k) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(k), e.exit("lineEnding"), m) : n(k) : at(k) ? lt(e, d, "whitespace")(k) : (o += 1, s && (s = !1, r += 1), k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(k)));
  }
  function f(k) {
    return k === null || k === 124 || $e(k) ? (e.exit("data"), d(k)) : (e.consume(k), k === 92 ? h : f);
  }
  function h(k) {
    return k === 92 || k === 124 ? (e.consume(k), f) : f(k);
  }
  function m(k) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(k) : (e.enter("tableDelimiterRow"), s = !1, at(k) ? lt(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(k) : p(k));
  }
  function p(k) {
    return k === 45 || k === 58 ? y(k) : k === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), x) : P(k);
  }
  function x(k) {
    return at(k) ? lt(e, y, "whitespace")(k) : y(k);
  }
  function y(k) {
    return k === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), b) : k === 45 ? (o += 1, b(k)) : k === null || Xt(k) ? S(k) : P(k);
  }
  function b(k) {
    return k === 45 ? (e.enter("tableDelimiterFiller"), w(k)) : P(k);
  }
  function w(k) {
    return k === 45 ? (e.consume(k), w) : k === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(k));
  }
  function v(k) {
    return at(k) ? lt(e, S, "whitespace")(k) : S(k);
  }
  function S(k) {
    return k === 124 ? p(k) : k === null || Xt(k) ? !s || r !== o ? P(k) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(k)) : P(k);
  }
  function P(k) {
    return n(k);
  }
  function E(k) {
    return e.enter("tableRow"), C(k);
  }
  function C(k) {
    return k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), C) : k === null || Xt(k) ? (e.exit("tableRow"), t(k)) : at(k) ? lt(e, C, "whitespace")(k) : (e.enter("data"), A(k));
  }
  function A(k) {
    return k === null || k === 124 || $e(k) ? (e.exit("data"), C(k)) : (e.consume(k), k === 92 ? M : A);
  }
  function M(k) {
    return k === 92 || k === 124 ? (e.consume(k), A) : A(k);
  }
}
function cb(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new rb();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (ul(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", d, t]])), r = p.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = Xn(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = Xn(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = Xn(h, t, o, r, n, f)) : s[1] !== 0 && (f = Xn(h, t, s, r, n, f)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && ul(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = ob(t.events, n));
  }
  return e;
}
function Xn(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, Wt(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = Wt(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = Wt(t.events, n[2]), d = Wt(t.events, n[3]), f = {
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
  return r !== void 0 && (o.end = Object.assign({}, Wt(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function ul(e, t, n, i, r) {
  const o = [], s = Wt(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function Wt(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const ub = {
  name: "tasklistCheck",
  tokenize: fb
};
function db() {
  return {
    text: {
      91: ub
    }
  };
}
function fb(e, t, n) {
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
    return $e(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Xt(l) ? t(l) : at(l) ? e.check({
      tokenize: hb
    }, t, n)(l) : n(l);
  }
}
function hb(e, t, n) {
  return lt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function mb(e) {
  return Dy([
    Iy(),
    Yy(),
    ib(e),
    ab(),
    db()
  ]);
}
const pb = {};
function gb(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || pb, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(mb(n)), o.push(Py()), s.push(Ey(n));
}
const xb = ["img"], yb = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ u("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ u("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ u("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ u("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ u("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: $("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, bb = [gb];
function $2({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: $(t && "md-streaming"), children: /* @__PURE__ */ u(
    pf,
    {
      skipHtml: !0,
      remarkPlugins: bb,
      disallowedElements: xb,
      components: yb,
      children: e
    }
  ) });
}
const vb = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function wb(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function dl({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function O2({ spec: e }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(W, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ g("div", { children: [
          /* @__PURE__ */ g("dt", { className: "sr-only", children: [
            Ve(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ u("dd", { children: /* @__PURE__ */ g("details", { className: "group", children: [
            /* @__PURE__ */ g("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 break-words", children: Ve(t.name) }),
              /* @__PURE__ */ g("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ g("span", { className: "mono-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ u(W, { name: "chevron-down" }) })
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
                Ve(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = wb(t);
        return /* @__PURE__ */ g(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Ve(t.name) }),
              /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: vb[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(dl, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(dl, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: Ve(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function kb(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function B2({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = kb(e), c = e.provisional && n;
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(W, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn [letter-spacing:0.1em]", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ g("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Ve(e.name) }),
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
const Nb = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Tb = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Te = ms(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: c,
      type: a,
      className: $(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Nb[t],
        Tb[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(W, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ u(W, { name: r }) : null
      ]
    }
  );
});
function zi({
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
      className: $(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ u(W, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const Sb = de.out;
function is({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = _e(), s = he(), a = V([]), [l, c] = F(null), d = e.findIndex((x) => x.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), m = (x) => {
    const y = (x + e.length) % e.length;
    a.current[y]?.focus();
  }, p = (x) => {
    x !== n && (yt("toggle"), i(x));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (x) => {
        x.currentTarget.contains(x.relatedTarget) || c(null);
      },
      className: $(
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
          className: $(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            y === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            y === f ? /* @__PURE__ */ u(
              K.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : Q.settle, ease: Sb },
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
const Cb = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Ab = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function j2(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function z2({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = F(""), [s, a] = F(null), [l, c] = F(""), [d, f] = F(null), [h, m] = F(null), p = e.filter((E) => E.state !== "open"), x = e.find((E) => E.state === "open"), [y, b] = F(x?.id);
  if (x && y !== x.id && (b(x.id), o(""), f(null)), !x) return null;
  const w = s ?? x.unit, v = h === x.id || !!i, S = async (E) => {
    if (!(!t || v)) {
      m(x.id), f(null);
      try {
        await t(x, E);
      } catch (C) {
        f(C instanceof Error ? C.message : String(C));
      } finally {
        m(null);
      }
    }
  }, P = (E) => {
    E.preventDefault(), r.trim() && S({ size: r.trim(), unit: w, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${Ve(x.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: p.map((E) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Ve(E.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        E.state === "guessed" ? "~" : "",
        E.value_mm,
        " mm"
      ] })
    ] }, E.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: P, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: Ve(x.name) }),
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
              "aria-label": `Skip ${Ve(x.name)}`,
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
          x.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${Ve(x.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ g(Y, { children: [
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ g("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${Ve(x.name)} in ${w === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${x.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: w === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (E) => {
                    o(E.target.value), f(null);
                  },
                  className: $(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(is, { label: "Unit", options: Cb, value: w, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(is, { label: "Measured with", options: Ab, value: l, onValueChange: c }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(Te, { type: "submit", variant: "accent", size: "md", disabled: v || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(Te, { className: "grow whitespace-nowrap", disabled: v, onClick: () => {
                S({ guess: !0 });
              }, children: [
                "I don't know, use ",
                x.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(Te, { className: "grow whitespace-nowrap", disabled: v, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
function fl(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function Mb(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let o = null, s = null, a = null;
  function l(h, m) {
    (h.x !== m.x || h.y !== m.y) && t.pan(m.x - h.x, m.y - h.y);
    const p = m.span / h.span;
    p > 0 && Number.isFinite(p) && p !== 1 && t.pinchAt(m.x, m.y, p);
  }
  function c(h) {
    const { start: m, points: p } = h.detail;
    if (!p) {
      a && (t.enabled = !0), a = null;
      return;
    }
    if (!m && !a) return;
    const [x, y] = p.map(([w, v]) => ({ clientX: w * innerWidth, clientY: v * innerHeight }));
    if (m) {
      if (![x, y].every((w) => document.elementFromPoint(w.clientX, w.clientY) === e)) return;
      s = o = null, t.enabled = !1, t.stopMotion(), n();
    }
    const b = fl(x, y);
    a && !m && l(a, b), a = b;
  }
  window.addEventListener("nurb-touch", c, r);
  function d(h) {
    if (!t.enabled || t.hasTouchPair()) return;
    const m = h.targetTouches;
    if (m.length !== 2) {
      o = null;
      return;
    }
    h.preventDefault(), n();
    const p = fl(m[0], m[1]);
    o && h.type === "touchmove" && l(o, p), o = p;
  }
  function f(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      s = null;
      return;
    }
    const { clientX: m, clientY: p, scale: x } = h, y = { x: m, y: p, span: x };
    h.type === "gesturechange" && s && !o && l(s, y), s = h.type === "gestureend" ? null : y;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, d, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, f, r);
  return () => i.abort();
}
const hl = new ne(0, 1, 0);
class Pb extends Ff {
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
    this._quat.setFromUnitVectors(this.object.up, hl), this._quatInverse.copy(this._quat).invert();
    const n = super.update(t);
    return this.free && this.object.up.copy(hl).applyQuaternion(this.object.quaternion), n;
  }
}
const Eb = de.out;
function _i({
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
  const [m, p] = F(!1), [x, y] = F(""), [b, w] = F(), v = V(null), S = V(null), P = V(null), E = _e(), C = V(f);
  C.current = f, z(() => {
    C.current?.(m), m || y("");
  }, [m]);
  const A = x.trim().toLowerCase(), M = A ? t.filter((k) => typeof k.label == "string" && k.label.toLowerCase().includes(A)) : t;
  return et(() => {
    if (!m || !l) return;
    const k = P.current?.getBoundingClientRect();
    k && w({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - k.top + 4 } : { top: k.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - k.right } : { left: k.left }
    });
  }, [m, l, n, i]), z(() => {
    if (!m) return;
    const k = (H) => {
      const O = H.target;
      !v.current?.contains(O) && !S.current?.contains(O) && p(!1);
    }, B = (H) => {
      H.key === "Escape" && (p(!1), P.current?.focus());
    };
    return document.addEventListener("pointerdown", k), document.addEventListener("keydown", B), () => {
      document.removeEventListener("pointerdown", k), document.removeEventListener("keydown", B);
    };
  }, [m]), /* @__PURE__ */ g("div", { ref: v, className: $("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: P,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": m,
        "aria-controls": E,
        disabled: c,
        onClick: (k) => {
          k.preventDefault(), k.stopPropagation(), p((B) => !B);
        },
        onKeyDown: (k) => {
          k.stopPropagation(), k.key === "Escape" && p(!1);
        },
        className: $(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (m ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(m) : /* @__PURE__ */ u(W, { name: "dots" })
      }
    ),
    Dd(
      l,
      /* @__PURE__ */ u(De, { children: m ? /* @__PURE__ */ g(
        Ed,
        {
          id: E,
          ref: S,
          style: l ? b ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: $(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            o
          ),
          children: [
            h ? /* @__PURE__ */ g("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(W, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: Db,
                  value: x,
                  onChange: (k) => y(k.target.value),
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
              Pd,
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
function Md() {
  const [e, t] = F(null), [n, i] = F(), r = V(null), o = _e();
  et(() => {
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
  }, a = Dd(
    !0,
    /* @__PURE__ */ u(De, { children: e ? /* @__PURE__ */ u(
      Ed,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          Pd,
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
function Pd({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(Y, { children: e.map((i, r) => /* @__PURE__ */ g(hs, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ g(Y, { children: [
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
        className: $(
          "chrome mono-id flex h-7 w-full items-center gap-2 px-3 text-left transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(W, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(W, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Ed({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = s0();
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
      transition: { duration: Q.tick, ease: Eb },
      style: n,
      className: i,
      children: r
    }
  );
}
function Db(e) {
  e?.focus({ preventScroll: !0 });
}
function Dd(e, t) {
  return e && typeof document < "u" ? Zl(t, document.body) : t;
}
const Me = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Rd = Object.keys(Me);
function Bt(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), c = Me[e].map((f, h) => f + a * n[h] + l * i[h]), d = Rd.filter((f) => Me[f].some((h, m) => h && h === c[m])).join(" ");
    return { direction: c, label: d, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const Rb = [
  Bt("Front", "rotateY(0deg)", Me.Right, Me.Top),
  Bt("Right", "rotateY(90deg)", Me.Back, Me.Top),
  Bt("Back", "rotateY(180deg)", Me.Left, Me.Top),
  Bt("Left", "rotateY(-90deg)", Me.Front, Me.Top),
  Bt("Top", "rotateX(90deg)", Me.Right, Me.Back),
  Bt("Bottom", "rotateX(-90deg)", Me.Right, Me.Front)
];
function Lb(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function Vb({ cube: e, snap: t, free: n }) {
  const [i, r] = F("");
  return /* @__PURE__ */ g(
    "div",
    {
      className: "pointer-events-auto flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (o) => o.stopPropagation(),
      onPointerUp: (o) => o.stopPropagation(),
      onPointerMove: (o) => o.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: Rb.map(({ name: o, rotation: s, cells: a }) => /* @__PURE__ */ u(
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
            _i,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(W, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              items: [
                ...Rd.map((o) => ({ label: o, onSelect: () => t(Me[o]) })),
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
const Ld = (e, t) => Math.min(e / 5, t / 110);
function Fb(e, t, n) {
  const i = e.diameter / 2, r = Ld(i, n);
  return [-1, 1].map((o) => {
    const s = new ne().setComponent(e.axis, o), a = new Ke(
      new gf(i - r / 2, i + r / 2, 96),
      new ct({
        color: 1517367,
        side: Pi,
        clippingPlanes: [t],
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        depthWrite: !1
      })
    );
    return a.position.set(...e.center).addScaledVector(s, e.depth / 2), a.quaternion.setFromUnitVectors(new ne(0, 0, 1), s), a;
  });
}
function Ib(e, t, n, i) {
  const r = e.filter(({ axis: o, center: s, depth: a, diameter: l }) => {
    const c = t.clone().sub(new ne(...s)), d = Math.abs(c.getComponent(o)), f = c.setComponent(o, 0), h = l / 2, m = Ld(h, i);
    return Math.abs(f.length() - h) > m ? !1 : Math.abs(n.getComponent(o)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= m && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const Re = {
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
}, rs = () => nc() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Re.stage, gridMinor: Re.gridMinor, gridMajor: Re.gridMajor, gridBorder: Re.gridBorder }, $b = { fail: 0.4, warn: 0.38 }, Ob = 0.62, ml = 25, Vd = (e, t) => e === "fail" ? t.fail : t.warn;
function Bb() {
  const e = new xf(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new yf(16777215, Re.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const Qn = (e, t) => {
  const n = new En();
  return n.setAttribute("position", new Dn(new Float32Array(e), 3)), new Lt(n, t);
};
function jb([e, t], n = 10) {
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
  ], f = rs(), h = new Pt();
  return h.add(
    Qn(a, new Je({ color: f.gridMinor })),
    Qn(l, new Je({ color: f.gridMajor })),
    Qn(d, new Je({ color: f.gridBorder })),
    Qn(c, new Je({ color: Re.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
const Zn = 1.2;
function zb(e) {
  const t = new Ke(
    new Af(1, Zn, Zn),
    new ct({ color: Re.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + Zn * 2, Zn / 2), t;
}
const Fd = (e) => {
  const t = e.getSize(new ne());
  return Math.max(t.x, t.y, t.z) || 10;
};
function Id(e, t, n) {
  const i = n.getCenter(new ne()), r = Fd(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function $d(e, t, n) {
  const i = Fd(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Od(e, t) {
  return e.updateMatrixWorld(), new kf().setFromProjectionMatrix(
    new Nf().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const _b = /^color-([0-9a-f]{6})-/, Ub = /^piece-\d+-1$/, Wb = /^hardware-(brass|steel|rubber|bulb)$/, po = (e) => Wb.test(e), en = (e) => e === "context" || po(e);
function Hb(e) {
  const t = _b.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Gb = 0.4, pl = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function qb(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new Pt();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new ps({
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
    if (l.name = c, f !== void 0 && (l.userData.piece = { part: d, index: Number(f) }), po(l.name)) {
      const h = l.name === "hardware-bulb", m = l.name === "hardware-brass" ? n.brass : l.name === "hardware-rubber" ? n.rubber : h ? n.bulb : n.steel;
      a.color.setHex(m), a.roughness = l.name === "hardware-rubber" ? 0.8 : 0.45, h && (a.transparent = !0, a.opacity = 0.45, a.depthWrite = !1, a.emissive.setHex(n.bulb), a.emissiveIntensity = 0.4), l.add(
        new Lt(
          new Nr(s, ml),
          new Je({ color: pl(m), transparent: !0, opacity: ss, clippingPlanes: [t] })
        )
      );
      const p = new Ke(
        s,
        new ct({ color: m, transparent: !0, opacity: 0.35, depthFunc: wf, depthWrite: !1, clippingPlanes: [t] })
      );
      p.renderOrder = 2, l.add(p);
    } else if (l.name === "context")
      a.color.setHex(n.context), a.transparent = !0, a.opacity = 0.3;
    else {
      const h = Hb(l.name);
      if (l.name === "text" && a.color.setHex(n.text), Ub.test(l.name) && a.color.setHex(n.pieceAlt), h !== null && a.color.setHex(h).multiplyScalar(Gb), o.userData.sculpted) {
        r.add(l);
        continue;
      }
      const m = new Lt(
        new Nr(s, ml),
        new Je({
          color: h !== null ? pl(h) : l.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: ss,
          clippingPlanes: [t]
        })
      );
      l.add(m);
    }
    r.add(l);
  }
  return r;
}
const go = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function Kb(e) {
  return new Set(go(e).map((t) => t.userData.piece.index)).size;
}
const Yb = 0.06, Xb = 0.25, Jn = 1e-3;
function Qb(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new ne();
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
const Zb = (e, t) => e.lo[0] < t.hi[0] - Jn && t.lo[0] < e.hi[0] - Jn && e.lo[1] < t.hi[1] - Jn && t.lo[1] < e.hi[1] - Jn, gl = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Bd(e, t, n = [0, 0, 1]) {
  const i = go(e), r = new ne(...n).normalize(), o = new ne().crossVectors(r, Math.abs(r.z) < 0.9 ? new ne(0, 0, 1) : new ne(1, 0, 0)).normalize(), s = [o, new ne().crossVectors(r, o), r], a = Qb(i, s), l = [...a.values()], c = [0, 1, 2].map((x) => Math.min(...l.map((y) => y.lo[x]))), d = [0, 1, 2].map((x) => Math.max(...l.map((y) => y.hi[x]))), f = Yb * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([x, y], [b, w]) => y.lo[2] - w.lo[2] || gl(w) - gl(y) || x - b
  ), m = /* @__PURE__ */ new Map();
  for (const [x, y] of h) {
    let b = 0;
    for (const [w, v] of m) {
      const S = a.get(w);
      Zb(y, S) && (b = Math.max(b, S.hi[2] + v + f - y.lo[2]));
    }
    m.set(x, b);
  }
  const p = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const x of i) {
    const y = x.userData.piece.index, b = a.get(y), w = [0, 1].map((v) => ((b.lo[v] + b.hi[v]) / 2 - p[v]) * Xb);
    x.position.copy(s[0]).multiplyScalar(w[0]).addScaledVector(s[1], w[1]).addScaledVector(r, m.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function xl(e, t, n, i) {
  return t.intersectObjects(xo(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const Jb = 5592405, ss = 0.35, ev = 1;
function tv(e, t) {
  for (const n of go(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Jb : 0);
    for (const r of n.children) r.material.opacity = i ? ev : ss;
  }
}
const xo = (e) => e.children.filter((t) => t.isMesh && !en(t.name) && t.name !== "target");
function nv(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new tn();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new tn();
  for (const s of xo(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new ne()), r = new ne(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new No()) : new No();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function jd(e) {
  const t = new tn();
  for (const n of xo(e)) t.expandByObject(n);
  return t;
}
const yl = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Sf
};
function iv(e, t) {
  const n = new ct({
    ...yl,
    clippingPlanes: [t],
    side: Tf,
    stencilFail: Hi,
    stencilZFail: Hi,
    stencilZPass: Hi
  }), i = new ct({
    ...yl,
    clippingPlanes: [t],
    side: Cf,
    stencilFail: Gi,
    stencilZFail: Gi,
    stencilZPass: Gi
  });
  return [n, i].map((r) => {
    const o = new Ke(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function rv() {
  const e = new Ke(
    new bf(1, 1),
    new ps({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: Re.cap,
      metalness: 0,
      roughness: 0.85,
      side: Pi,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: vf,
      stencilFail: Wi,
      stencilZFail: Wi,
      stencilZPass: Wi
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function sv(e, t, n, i) {
  const r = new En();
  r.setAttribute("position", new Dn(new Float32Array(e), 3));
  const o = new ct({
    color: Vd(t, i),
    transparent: !0,
    opacity: $b[t],
    side: Pi,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new Ke(r, o);
}
function ov(e, t, n) {
  const i = new En();
  i.setAttribute("position", new Dn(new Float32Array(e), 3));
  const r = new Lt(
    new Nr(i, 1),
    new Je({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function av(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new En();
  s.setAttribute("position", new Dn(new Float32Array(o), 3));
  const a = new Pt(), l = new Lt(s, new Je({ color: r.sharp, clippingPlanes: [i] })), c = new Lt(
    s,
    new Je({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const d = new Ke(new gs(1, 12, 8), new ct({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function lv(e, t, n, i) {
  const r = new Pt();
  if (e.length === 0) return r;
  const o = new gs(1, 12, 8), s = new ct({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new Ke(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new En();
    c.setAttribute("position", new Dn(new Float32Array([...a, ...l]), 3));
    const d = new Lt(
      c,
      new Je({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function cv(e, t, n, i) {
  const r = new ct({ color: Vd(t, i), depthTest: !1, depthWrite: !1 }), o = new Ke(new gs(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const uv = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Pe(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), uv(n.material));
  });
}
const os = 1e6, dv = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, bl = 10, fv = 42, hv = 4e3, vl = Math.PI / 12, wl = 1.8, mv = 2, kl = 0.9, pv = 320, yo = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function as(e, t) {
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
const Nl = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Tl = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function gv(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), o = n.unschedule ?? ((m) => cancelAnimationFrame(m)), s = t ? Nl(t) : [], a = e ? Nl(e) : [];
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
    f = !1, Tl(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), Tl(s));
  };
}
const xv = (e, t) => !e || !t ? e === t : e.up?.join() === t.up?.join() && e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), yv = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function zd(e, t, n) {
  if (!e.controls) return !1;
  const i = new ne().fromArray(t.position), r = new ne().fromArray(t.target);
  if (!$d(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.up.set(0, 0, 1), e.controls.free && t.up && e.camera.up.fromArray(t.up).normalize(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new ne()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Od(e.camera, n);
}
function bv(e, t) {
  return !e.controls || !$d(e.camera.position, e.controls.target, t) ? !1 : Od(e.camera, t);
}
function jt(e, t) {
  e.plate && (e.scene.remove(e.plate), Pe(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? vv(e) : null;
  e.plateSize = n, n && (e.plate = jb(n, e.pitch), e.scene.add(e.plate));
}
function vv(e) {
  if (!e.part) return null;
  const t = new tn().setFromObject(e.part).getSize(new ne()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function xr(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Bd(e.part, e.explode, n), e.marks.visible = e.explode === 0, Ud(e), _d(e);
}
const wv = 1.1;
function bo(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new ne(), added: 0 };
}
function _d(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, bo(e), e.explode) {
    const t = jd(e.part), n = t.getCenter(new ne()).sub(e.box.getCenter(new ne())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new Vf()).radius / Math.sin(r) * wv, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function Sl(e, t) {
  if (!e.part) return;
  bo(e), e.explode && Bd(e.part, 0), e.box = nv(e.part), e.size = e.box.getSize(new ne()).length(), e.quiet = !0, !(e.framed ? bv(e, e.box) : t && zd(e, t, e.box)) && e.controls && Id(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function Cl(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Pe(t.group));
}
function kv(e) {
  const t = e.controls;
  if (!t || yo()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone(), o = new ne(0, 0, 1), s = performance.now(), a = Q.coast * 1e3;
  e.quiet = !0;
  const l = () => {
    e.nudgeRaf = 0;
    const c = Math.min(1, (performance.now() - s) / a);
    c >= 1 && (e.quiet = !1), e.camera.up.copy(r).applyAxisAngle(o, vl * as(c, de.out)), e.camera.position.copy(i).applyAxisAngle(o, vl * as(c, de.out)).add(n), t.update(), e.render(), c < 1 && (e.nudgeRaf = requestAnimationFrame(l));
  };
  e.nudgeRaf = requestAnimationFrame(l);
}
function ls(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Pe(e.purge), e.purge = null);
}
function Nv(e) {
  if (!e.plate || !e.plateSize || yo()) return !1;
  const [t, n] = e.plateSize, i = zb(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * as(a / wl, de.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - wl - mv;
    if (r.opacity = c <= 0 ? kl : kl * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    ls(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Al(e, t, n) {
  !t || n.current || (n.current = Nv(e));
}
function pn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function Tv(e) {
  if (pn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || en(t.name) || t.name === "target"))
        for (const n of iv(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function cn(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const d of e.writers) d.visible = !1;
    e.plane.constant = os, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = os, e.render();
    return;
  }
  e.writers.length || Tv(e);
  const n = jd(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = dv[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const d of e.writers) d.visible = !0;
  const c = n.getSize(new ne()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new ne()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function yr(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Pe(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...Fb(r, e.plane, e.size));
    }
    e.render();
  }
}
function un(e, t, n, i, r) {
  for (const a of e.marks.children) Pe(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = sv(a.face, a.severity, e.plane, Re);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = Ob, d.add(ov(a.face, e.plane, Re))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = cv(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      Re
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = av(a.line, a.at, s, e.plane, Re);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = lv(r, s, e.plane, Re);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function Ml(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Ud(e) {
  const t = e.hardware && e.explode === 0;
  for (const n of e.part?.children ?? []) po(n.name) && (n.visible = t);
}
function Sv(e) {
  const t = new tn();
  for (const n of e.children) {
    if (!n.isMesh || en(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const Cv = 10;
function Av(e, t, n, i, r) {
  const o = (m) => e.localToWorld(m).project(n), s = new ne(...t.center), a = o(s.clone());
  if (a.z > 1) return null;
  const l = "diameter" in t, f = (l ? [0, 1, 2].filter((m) => m !== t.axis) : [t.axis]).map((m) => {
    const p = o(s.clone().add(new ne().setComponent(m, l ? 1 : t.travel))), x = (p.x - a.x) * i / 2, y = (a.y - p.y) * r / 2, b = Math.hypot(x, y), w = (l && x < 0 ? -b : b) || 1;
    return { dir: [x / w, y / w], pxPerMm: b };
  }).sort((m, p) => p.pxPerMm - m.pxPerMm)[0];
  f.pxPerMm < 0.1 && (f.pxPerMm = 0);
  const h = l ? t.diameter * f.pxPerMm / 2 : 0;
  return { ...f, edge: [(1 + a.x) * i / 2, (1 - a.y) * r / 2 - h], out: [0, -1] };
}
function Mv(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((S) => S !== s), l = t.min.toArray(), c = t.max.toArray(), d = (S) => {
    const P = e.localToWorld(new ne(S[0], S[1], S[2])).project(i);
    return { x: (P.x + 1) / 2 * r, y: (1 - P.y) / 2 * o, z: P.z, world: e.localToWorld(new ne(S[0], S[1], S[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const S of [l, c])
    for (const P of [l, c]) {
      const E = (B) => {
        const H = [0, 0, 0];
        return H[s] = B[s], H[a[0]] = S[a[0]], H[a[1]] = P[a[1]], H;
      }, C = d(E(l)), A = d(E(c)), M = d(E(l.map((B, H) => (B + c[H]) / 2)));
      if (M.z > 1) continue;
      const k = n === "z" ? M.x : P === l ? -M.world.distanceTo(i.position) : -1 / 0;
      (!h || k > h.score) && (h = { a: C, b: A, mid: M, score: k });
    }
  if (!h) return null;
  const m = c[s] - l[s];
  let p = h.b.x - h.a.x, x = h.b.y - h.a.y;
  const y = Math.hypot(p, x);
  if (!m || y < 1) return null;
  p /= y, x /= y, (p < -0.2 || Math.abs(p) <= 0.2 && x > 0) && (p = -p, x = -x);
  let b = h.mid.x - f.x, w = h.mid.y - f.y;
  const v = Math.hypot(b, w) || 1;
  return b /= v, w /= v, {
    edge: [h.mid.x, h.mid.y],
    out: [b, w],
    dir: [p, x],
    pxPerMm: y / m
  };
}
function _2(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: m, explode: p, className: x } = e, [y, b] = F(!1), w = y || !!e.gridfinity, v = V(null), S = V(null), P = V(null), E = V(!1), C = V(null), A = V(null), M = V(e);
  M.current = e;
  const k = V(!1), B = V([]), H = V([]), O = V(null), ee = e.anchors ?? [], _ = e.sizes ?? [], le = [...ee.map((N) => `${N.key}@${N.point.join(",")}`), ..._.map((N) => `${N.key}@${N.axis}:${N.feature?.center}`)].join("|");
  et(() => {
    e.anchors?.length && P.current?.place();
  }, [e.anchors]), z(() => {
    P.current?.render();
  }, [le]), z(() => {
    const N = S.current;
    if (!N) return;
    const R = new Mf();
    R.background = new To(rs().stage);
    const L = new Pf(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const D = new Pt(), U = new Pt();
    D.add(U), R.add(D);
    for (const oe of Bb()) R.add(oe);
    const X = rv();
    R.add(X);
    const T = {
      renderer: null,
      scene: R,
      camera: L,
      controls: null,
      plane: new Ef(new ne(0, 0, -1), os),
      root: D,
      rims: new Pt(),
      marks: U,
      cap: X,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      floorGrid: e.floorGrid ?? !0,
      plateSize: null,
      pitch: bl,
      purge: null,
      writers: [],
      glows: [],
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new ne(), added: 0 },
      box: new tn(),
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
    P.current = T, N.__nurbViewer = T;
    const te = document.createElement("canvas");
    te.addEventListener("webglcontextrestored", (oe) => {
      T.renderer?.getContext().isContextLost() ? oe.stopImmediatePropagation() : T.render();
    });
    try {
      T.renderer = new Df({ canvas: te, antialias: !0, stencil: !0 });
    } catch {
      N.setAttribute("data-nogl", "");
    }
    const J = T.renderer?.domElement ?? null;
    let pe;
    T.renderer && J && (T.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), T.renderer.localClippingEnabled = !0, J.className = "block h-full w-full", N.appendChild(J), T.controls = new Pb(L, J), pe = Mb(J, T.controls, () => {
      C.current = null;
    }));
    const ke = () => {
      if (T.raf = 0, !T.renderer || !T.controls) return;
      const oe = T.controls.update();
      oe || T.controls.stopMotion(), T.renderer.render(R, L), v.current && Lb(v.current, L), T.place(), oe && T.render();
    };
    T.place = () => {
      const oe = T.part?.children.find((ce) => ce.isMesh && !en(ce.name));
      for (const [ce, ge] of (M.current.anchors ?? []).entries()) {
        const re = B.current[ce];
        if (!re) continue;
        const Ae = oe ? oe.localToWorld(new ne(...ge.point)).project(L) : null;
        if (!Ae || Ae.z > 1 || T.explode || T.loaded !== T.generation) {
          re.style.visibility = "hidden";
          continue;
        }
        const rt = (Ae.x + 1) / 2 * T.lastW, st = rt > T.lastW - pv;
        re.toggleAttribute("data-flip", st), re.style.visibility = "visible";
        const gt = (1 - Ae.y) / 2 * T.lastH;
        if (ge.keepVisible) {
          const wt = rt - (st ? re.offsetWidth : 0), Ot = Math.max(10, Math.min(wt, T.lastW - re.offsetWidth - 10)), _n = gt + re.offsetHeight + 24 < T.lastH, Un = wt === Ot ? 0 : _n ? 20 : -re.offsetHeight - 10, ko = Math.max(12, Math.min(gt + Un, T.lastH - re.offsetHeight - 10));
          re.style.setProperty("--pin-x", `${wt - Ot}px`), re.style.setProperty("--pin-y", `${gt - ko}px`), re.style.transform = `translate(${Ot}px, ${ko}px)`;
        } else
          re.style.transform = `translate(${rt}px, ${gt}px)${st ? " translateX(-100%)" : ""}`;
      }
      for (const [ce, ge] of (M.current.sizes ?? []).entries()) {
        const re = H.current[ce];
        if (!re) continue;
        const Ae = !oe || !T.localBox || T.explode ? null : ge.feature ? Av(oe, ge.feature, L, T.lastW, T.lastH) : Mv(oe, T.localBox, ge.axis, L, T.lastW, T.lastH);
        if (!Ae) {
          re.style.visibility = "hidden";
          continue;
        }
        re.style.visibility = "visible", re.dataset.dx = String(Ae.dir[0]), re.dataset.dy = String(Ae.dir[1]), re.dataset.pxMm = String(Ae.pxPerMm);
        const [rt, st] = Ae.out, gt = re.offsetWidth / 2, wt = re.offsetHeight / 2, Ot = Cv + Math.min(rt ? gt / Math.abs(rt) : 1 / 0, st ? wt / Math.abs(st) : 1 / 0), _n = Ae.edge[0] + rt * Ot - gt, Un = Ae.edge[1] + st * Ot - wt;
        re.style.transform = ge.feature ? `translate(${Math.max(4, Math.min(_n, T.lastW - 2 * gt - 4))}px, ${Math.max(4, Math.min(Un, T.lastH - 2 * wt - 4))}px)` : `translate(${_n}px, ${Un}px)`;
      }
    }, T.render = () => {
      !T.renderer || T.raf || (T.raf = requestAnimationFrame(ke));
    };
    const We = (oe, ce) => {
      const ge = Math.floor(oe), re = Math.floor(ce);
      !ge || !re || ge === T.lastW && re === T.lastH || (T.lastW = ge, T.lastH = re, T.renderer?.setSize(ge, re, !1), L.aspect = ge / re, L.updateProjectionMatrix(), T.render());
    }, Ue = new ResizeObserver((oe) => {
      const ce = oe[oe.length - 1].contentRect;
      We(ce.width, ce.height);
    });
    Ue.observe(N), We(N.clientWidth, N.clientHeight);
    const Se = () => {
      T.render(), !T.quiet && (T.camTimer && clearTimeout(T.camTimer), T.camTimer = setTimeout(() => {
        const oe = M.current.onCamera;
        !oe || !T.controls || oe({
          position: T.camera.position.toArray(),
          target: T.controls.target.toArray(),
          up: T.camera.up.toArray()
        });
      }, 250));
    };
    T.controls?.addEventListener("change", Se);
    const Oe = new MutationObserver(() => {
      R.background = new To(rs().stage), T.plateSize && jt(T, T.plateSize), T.render();
    });
    return Oe.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Oe.disconnect(), Ue.disconnect(), T.raf && cancelAnimationFrame(T.raf), T.nudgeRaf && cancelAnimationFrame(T.nudgeRaf), T.camTimer && clearTimeout(T.camTimer), T.generation++, T.targetGeneration++, Pe(T.rims), T.controls?.removeEventListener("change", Se), pe?.(), T.controls?.dispose(), pn(T), ls(T);
      for (const oe of U.children) Pe(oe);
      Cl(T), T.part && Pe(T.part), T.ghost && (T.ghost.geometry.dispose(), T.ghost.material.dispose()), T.plate && Pe(T.plate), Pe(X), T.renderer?.setAnimationLoop(null), T.renderer?.forceContextLoss(), T.renderer?.dispose(), J?.remove(), delete N.__nurbViewer, P.current = null;
    };
  }, []), z(() => {
    const N = P.current;
    if (!N || !N.controls) return;
    const R = ++N.generation;
    Cl(N);
    const L = () => {
      N.part && (N.root.remove(N.part), N.ghost && N.part.remove(N.ghost), Pe(N.part), N.part = null, N.localBox = null);
    };
    if (!t) {
      L(), Ce(N, null), N.pieces = 0, M.current.onPieces?.(0), jt(N, M.current.bed), pn(N), un(N, [], null, null), cn(N, M.current.section);
      return;
    }
    new So().loadAsync(t).then((D) => {
      if (R !== N.generation) {
        Pe(D.scene);
        return;
      }
      const U = qb(D.scene, N.plane, Re);
      if (N.loaded = R, N.loadedUrl = t, !U.children.length) {
        L(), Pe(U), pn(N), un(N, [], null, null), cn(N, M.current.section);
        return;
      }
      const X = N.part;
      X && N.ghost && X.remove(N.ghost), N.ghost && U.add(N.ghost), Ml(U, M.current.scenery ?? !0), N.hardware = M.current.hardware ?? !0, N.root.add(U, N.rims), N.part = U, N.localBox = Sv(U), Ce(N, null), N.pieces = Kb(U), Sl(N, M.current.camera), xr(N, M.current.explode ?? 0, M.current.up), M.current.onPieces?.(N.pieces), jt(N, M.current.bed), Al(N, M.current.purge, k), A.current = M.current.camera ?? null, pn(N), cn(N, M.current.section), yr(N, M.current), un(N, M.current.findings ?? [], M.current.highlight, M.current.sharpEdges, M.current.measure), X && (M.current.instantSwap || yo()) ? (N.root.remove(X), Pe(X)) : X && (N.fading = {
        group: X,
        cancel: gv(X, U, {
          seconds: Q.settle,
          render: N.render,
          onDone: () => {
            N.fading = null, N.root.remove(X), Pe(X), N.render();
          }
        })
      }), N.render();
    }).catch((D) => {
      R === N.generation && console.warn(`ViewerIsland: could not load ${t}`, D);
    });
  }, [t]);
  const Z = (i ?? [0, 0, 0]).join(",");
  z(() => {
    const N = P.current;
    if (!N || !N.controls) return;
    const R = ++N.targetGeneration;
    if (N.ghost && (N.ghost.parent?.remove(N.ghost), N.ghost.geometry.dispose(), N.ghost.material.dispose(), N.ghost = null), !n) {
      N.render();
      return;
    }
    new So().loadAsync(n).then((L) => {
      if (R !== N.targetGeneration) {
        Pe(L.scene);
        return;
      }
      const D = yv(L.scene);
      if (!D) return;
      D.attributes.normal || D.computeVertexNormals();
      const U = new Ke(
        D,
        new ps({
          color: Re.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Pi,
          clippingPlanes: [N.plane]
        })
      );
      U.name = "target";
      const X = Z.split(",").map(Number);
      U.position.set(X[0], X[1], X[2]), N.ghost = U, N.part?.add(U), N.render();
    }).catch(() => {
    });
  }, [n, Z]), et(() => {
    const N = P.current;
    N && yr(N, M.current);
  }, [t, e.holes, e.activeSize]), et(() => {
    C.current = null;
  }, [t]), z(() => {
    const N = P.current;
    !N || N.loaded !== N.generation || un(N, r ?? [], o, s, a);
  }, [r, o, s, a]), z(() => {
    const N = P.current;
    N && (Ml(N.part, e.scenery ?? !0), N.render());
  }, [e.scenery]), z(() => {
    const N = P.current;
    N && (N.hardware = e.hardware ?? !0, Ud(N), N.render());
  }, [e.hardware]), z(() => {
    const N = P.current;
    N && (N.floorGrid = e.floorGrid ?? !0, N.floorGrid || ls(N), jt(N, l), N.render());
  }, [l?.[0], l?.[1], !l, e.floorGrid]), z(() => {
    const N = P.current;
    N?.controls && (N.controls.setFree(!!e.freeOrbit), N.render());
  }, [e.freeOrbit]);
  const G = V(h);
  z(() => {
    const N = P.current, R = G.current;
    G.current = h, !(!N || h === void 0 || h === R) && kv(N);
  }, [h]), z(() => {
    const N = P.current;
    N && Al(N, m, k);
  }, [m, l?.[0], l?.[1]]), z(() => {
    let N = null;
    const R = () => {
      b(!0), N && clearTimeout(N), N = setTimeout(() => b(!1), hv);
    };
    return window.addEventListener("nurb:gridfinity", R), () => {
      window.removeEventListener("nurb:gridfinity", R), N && clearTimeout(N);
    };
  }, []), z(() => {
    const N = P.current;
    N && (N.pitch = w ? fv : bl, jt(N, M.current.bed), N.render());
  }, [w]);
  const I = (c ?? [0, 0, 1]).join(",");
  z(() => {
    const N = P.current;
    if (!N) return;
    const R = new ne(...I.split(",").map(Number)).normalize();
    N.root.quaternion.setFromUnitVectors(R, new ne(0, 0, 1)), N.root.updateMatrixWorld(!0), N.part && (Sl(N, M.current.camera), xr(N, N.explode, M.current.up), jt(N, M.current.bed), cn(N, M.current.section), yr(N, M.current), un(N, M.current.findings ?? [], M.current.highlight, M.current.sharpEdges, M.current.measure)), N.render();
  }, [I]), z(() => {
    const N = P.current;
    N && cn(N, d);
  }, [d]), z(() => {
    const N = P.current;
    N && xr(N, p ?? 0, M.current.up);
  }, [p]);
  const q = !!e.onPick;
  z(() => {
    const N = P.current;
    N && q && Ce(N, null);
  }, [q]), z(() => {
    const N = P.current;
    if (!N || !N.part || !f || xv(f, A.current)) return;
    A.current = f, N.quiet = !0;
    const R = zd(N, f, N.box);
    N.quiet = !1, R && N.render();
  }, [f]);
  function ie(N) {
    const R = P.current;
    if (!(!R?.controls || !R.part)) {
      if (R.nudgeRaf && cancelAnimationFrame(R.nudgeRaf), R.nudgeRaf = 0, R.quiet = !1, R.controls.stopMotion(), bo(R), N === "home")
        Id(R.camera, R.controls, R.box);
      else if (typeof N == "string") {
        const L = R.camera.position.clone().sub(R.controls.target).normalize();
        R.camera.up.applyAxisAngle(L, N === "clockwise" ? Math.PI / 2 : -Math.PI / 2), R.controls.update();
      } else {
        const L = R.camera.position.distanceTo(R.controls.target);
        R.box.getCenter(R.controls.target);
        const D = N[0] === 0 && N[1] === 0 ? N[2] : 0;
        R.camera.position.fromArray(N), D && !R.controls.free && (R.camera.position.y = -D * 1e-6), R.camera.position.setLength(L).add(R.controls.target), D && R.controls.free ? R.camera.up.set(0, D, 0) : R.camera.up.set(0, 0, 1), R.controls.update();
      }
      _d(R);
    }
  }
  const me = (N, R) => {
    const L = S.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const D = new Rf();
    return D.setFromCamera(
      new Lf((N.clientX - L.left) / L.width * 2 - 1, -((N.clientY - L.top) / L.height) * 2 + 1),
      R.camera
    ), D;
  }, Ce = (N, R, L) => {
    const D = O.current, U = S.current?.getBoundingClientRect();
    D && U && R && L ? (D.textContent = `Open ${Ve(R)}`, D.style.transform = `translate(${L.clientX - U.left + 14}px, ${L.clientY - U.top + 14}px)`, D.style.visibility = "visible") : D && (D.style.visibility = "hidden"), S.current && (S.current.style.cursor = R ? "pointer" : ""), !(R === N.lit || !N.part) && (N.lit = R, tv(N.part, R), N.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: S,
      className: $("relative block h-full w-full", e.onPick && "cursor-crosshair", x),
      onMouseDown: (N) => {
        E.current && N.preventDefault();
      },
      onPointerDown: (N) => {
        E.current = !1;
        const R = N.isPrimary === !1 || P.current?.controls?.enabled === !1;
        C.current = R ? null : [N.clientX, N.clientY];
      },
      onPointerCancel: () => {
        C.current = null;
      },
      onPointerMove: (N) => {
        const R = P.current, { onPiece: L, onPick: D } = M.current;
        if (!R?.part || !R.pieces || !L || D || N.buttons) return;
        const U = me(N, R);
        Ce(R, U ? xl(R.part, U, R.plane, R.cutting) : null, N);
      },
      onPointerLeave: () => {
        const N = P.current;
        N && Ce(N, null);
      },
      onPointerUp: (N) => {
        const R = C.current;
        C.current = null;
        const L = P.current, { onHighlight: D, onPick: U, onPiece: X, holes: T, faces: te, onFeature: J } = M.current;
        if (!R || !L || !D && !U && !X && !J || Math.hypot(N.clientX - R[0], N.clientY - R[1]) > 5) return;
        const pe = me(N, L);
        if (!pe) return;
        if (U) {
          if (L.loaded !== L.generation) return;
          const Ue = (L.part?.children ?? []).filter((ce) => ce.isMesh), Se = (ce) => !L.cutting || L.plane.distanceToPoint(ce.point) >= 0, Oe = pe.intersectObjects(Ue.filter((ce) => !en(ce.name)), !1).find(Se), oe = Oe ?? pe.intersectObjects(Ue.filter((ce) => ce.name === "context" && ce.visible), !1).find(Se);
          if (oe?.face) {
            const ce = oe.object.worldToLocal(oe.point.clone()), ge = oe.face.normal;
            U({ point: [ce.x, ce.y, ce.z], normal: [ge.x, ge.y, ge.z], on: Oe ? "part" : "object" });
          }
          return;
        }
        const ke = L.marks.visible ? pe.intersectObjects(L.glows, !1).find((Ue) => !L.cutting || L.plane.distanceToPoint(Ue.point) >= 0) : void 0;
        if (ke) {
          D?.(ke.object.userData.finding);
          return;
        }
        const We = X && L.part ? xl(L.part, pe, L.plane, L.cutting) : null;
        if (We && X) {
          Ce(L, null), X(We);
          return;
        }
        if (J && (T?.length || te?.length) && L.part && L.loadedUrl === t && L.loaded === L.generation && !L.explode && N.button === 0) {
          const Ue = L.part.children.filter((Oe) => Oe.isMesh && Oe.visible), Se = pe.intersectObjects(Ue, !1).find((Oe) => !L.cutting || L.plane.distanceToPoint(Oe.point) >= 0);
          if (Se?.face && !en(Se.object.name)) {
            const Oe = Se.object.worldToLocal(Se.point.clone()), oe = Se.face.normal, ce = Ib(T ?? [], Oe, oe, L.size), ge = te?.filter(({ axis: Ae, center: rt, sign: st }) => st * oe.getComponent(Ae) > 0.999 && Math.abs(Oe.getComponent(Ae) - rt[Ae]) < 1e-3), re = ce ?? (ge?.length === 1 ? ge[0] : null);
            if (re) {
              E.current = N.pointerType === "touch", J(re);
              return;
            }
          }
        }
        J?.(null), D?.(null);
      },
      children: [
        ee.map((N, R) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              B.current[R] = L;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            children: N.node
          },
          N.key
        )),
        _.map((N, R) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              H.current[R] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => {
              E.current = !1, L.stopPropagation();
            },
            onPointerUp: (L) => L.stopPropagation(),
            onWheel: (L) => S.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", L.nativeEvent)),
            children: N.node
          },
          N.key
        )),
        /* @__PURE__ */ u(
          "div",
          {
            ref: O,
            className: "mono-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ g("div", { className: "pointer-events-none absolute bottom-4 left-2 z-20 flex flex-col items-center gap-1", children: [
          w && e.floorGrid !== !1 && /* @__PURE__ */ u("div", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: "GRID 42.0 MM" }),
          e.viewCube && /* @__PURE__ */ g("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
            "Two-finger pan",
            /* @__PURE__ */ u("br", {}),
            "Pinch to zoom"
          ] }),
          e.viewCube && /* @__PURE__ */ u(Vb, { cube: v, snap: ie, free: !!e.freeOrbit })
        ] })
      ]
    }
  );
}
const Pv = de.out, Ev = { duration: Q.settle, ease: Pv }, Dv = { duration: 0 };
function Rv({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = F("idle"), r = V("idle"), o = V(0), s = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = ue(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = ue(() => {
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
function Lv({ still: e }) {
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
function Pl({ d: e, extra: t }) {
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
function Vv({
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
  const c = he(), { status: d, run: f, pending: h } = Rv({ action: r, resetAfter: o }), m = c ? Dv : Ev, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(Lv, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(Pl, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(Pl, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], x = p.find((y) => y.key === d) ?? p[0];
  return /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u(
      Te,
      {
        variant: s,
        disabled: a,
        "aria-label": x.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (yt("press"), f());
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
function dn(e) {
  return Math.round(e * 1e6) / 1e6;
}
function Fv({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = ve(() => o.map((y) => typeof y == "number" ? { value: y } : y), [o]), l = s ?? (i - n) * 0.045, c = V(t);
  c.current = t;
  const d = ve(() => a.findIndex((y) => dn(y.value) === dn(e)), [a, e]), f = V(d);
  f.current = d;
  const h = V(!1), m = ue(
    (y) => {
      let b = -1, w = l;
      for (let v = 0; v < a.length; v += 1) {
        const S = Math.abs(y - a[v].value);
        S <= w && (w = S, b = v);
      }
      return b >= 0 ? a[b].value : n + Math.round((y - n) / r) * r;
    },
    [l, a, n, r]
  ), p = ue(
    (y) => {
      const b = Number(y.target.value);
      if (!Number.isFinite(b)) return;
      const w = h.current;
      h.current = !1;
      const v = dn(Math.min(i, Math.max(n, w ? b : m(b)))), S = a.findIndex((P) => dn(P.value) === v);
      S >= 0 && S !== f.current && yt("tick"), v !== dn(e) && c.current(v);
    },
    [a, i, n, m, e]
  ), x = ue((y) => {
    (y.key.startsWith("Arrow") || y.key === "PageUp" || y.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: p, onKeyDown: x, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function Iv({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: $("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: $(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const $v = 9, br = /* @__PURE__ */ new Set();
function Wd(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function Hd(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: Wd(e) };
}
function Ov({ name: e, font: t, className: n, children: i }) {
  const r = V(null), [o, s] = F(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return z(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? Hd(e, t) : void 0, children: i });
}
function Bv(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || br.has(t.name) || (br.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(Wd(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => br.delete(t.name)));
}
function jv({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = F(!1), [l, c] = F(null), [d, f] = F(""), h = V(null), m = V(null), p = ve(() => n.filter((A) => t.includes(A.name) || A.kind === "installed"), [n, t]), x = ve(() => [...new Set(p.map((A) => A.kind))], [p]), y = p.length >= $v && x.length > 1, b = d.trim().toLowerCase(), w = p.filter((A) => (!y || !l || A.kind === l) && (!b || A.name.toLowerCase().includes(b))), v = n.find((A) => A.name === i), S = n.length > 0 && !v;
  z(() => Bv(p), [p]), z(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), m.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const A = (M) => {
      h.current?.contains(M.target) || a(!1);
    };
    return document.addEventListener("pointerdown", A), () => document.removeEventListener("pointerdown", A);
  }, [s]);
  const P = (A) => r.trim() || A, E = (A) => {
    A.error || (o(A.name), a(!1), h.current?.querySelector("button")?.focus());
  }, C = (A) => {
    const M = [...m.current?.querySelectorAll('[role="option"]') ?? []], k = M.indexOf(document.activeElement);
    if (A.key === "ArrowDown" || A.key === "ArrowUp") {
      A.preventDefault();
      const B = A.key === "ArrowDown" ? Math.min(k + 1, M.length - 1) : Math.max(k - 1, 0);
      M[B]?.focus();
    } else A.key === "Escape" && (A.preventDefault(), a(!1), h.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ g("div", { ref: h, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ g(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": s,
        onClick: () => a((A) => !A),
        className: $(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: Hd(S ? "Standard" : i, v), children: P(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: S ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(W, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: C, children: [
      y ? /* @__PURE__ */ u(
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
      y ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...x].map((A) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === A,
          onClick: () => c(A),
          className: $(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === A ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: A ? A[0].toUpperCase() + A.slice(1) : "All"
        },
        A ?? "all"
      )) }) : null,
      /* @__PURE__ */ g("div", { ref: m, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        w.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        w.map((A, M) => {
          const k = A.name === i, B = A.kind === "installed" && w[M - 1]?.kind !== "installed" && M > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            B ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ g(
              "div",
              {
                role: "option",
                "aria-selected": k,
                "aria-disabled": A.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => E(A),
                onKeyDown: (H) => {
                  (H.key === "Enter" || H.key === " ") && (H.preventDefault(), E(A));
                },
                className: $(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  A.error ? "cursor-default" : "cursor-pointer",
                  k ? "bg-raised" : !A.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(Ov, { name: A.name, font: A, className: $("truncate text-xl leading-8", A.error ? "text-muted" : "text-ink"), children: P(A.name) }),
                    /* @__PURE__ */ u("span", { className: $("text-xs leading-4", k ? "font-medium text-ink-soft" : "text-muted"), children: A.error ? `${A.name} · can't be used: ${A.error}` : A.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: k ? /* @__PURE__ */ u(W, { name: "check" }) : null })
                ]
              }
            )
          ] }, A.name);
        })
      ] })
    ] }) : null
  ] });
}
const Gd = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", vo = 12;
function zv(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !Gd.includes(i)) ? null : zn(n).every((i) => Uv(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const _v = (e) => e.map((t) => t.join("")).join("/");
function zn(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function Uv(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function qd(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = zn(e);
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
function Wv(e, t) {
  return zn(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function Hv(e, t) {
  const n = qd(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function wo(e, t) {
  const n = new Set(e.flat()), i = [...Gd].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function Gv(e, t) {
  const n = zn(e).find((o) => o.name === t);
  if (!n) return e;
  const i = wo(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function qv(e, t) {
  const n = e[0].length;
  if (t < 1 || t > vo) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = wo(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function Kv(e, t) {
  const n = e.length;
  if (t < 1 || t > vo) return null;
  if (t <= n) return e.slice(0, t);
  const i = wo(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const Yv = 256, Xv = 220, Xe = 4;
function Qv({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = ve(() => zv(t), [t]), [l, c] = F(null), d = V(null), f = V(null);
  if (z(() => c(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: e.name.replace(/_/g, " ") }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, m = a.length, [p, x] = r && r[0] > 0 && r[1] > 0 ? r : [h, m], y = Math.min(Yv / p, Xv / x), b = Math.round(p * y), w = Math.round(x * y), v = (b - Xe) / h, S = (w - Xe) / m, P = zn(a), E = l ? qd(a, l) : null, C = E ? Wv(a, E) : [], A = C.length > 1, M = C.length === 1 && C[0].cols * C[0].rows > 1 ? C[0] : null, k = (I) => C.some((q) => q.name === I), B = (I) => {
    const q = o?.[I];
    return q ? `${Math.round(q[0])} × ${Math.round(q[1])}` : null;
  }, H = C.length === 1 ? B(C[0].name) : null, O = (I) => {
    if (!I) return;
    c(null);
    const q = _v(I);
    q !== t && s(q);
  }, ee = (I) => {
    const q = f.current.getBoundingClientRect(), ie = Math.min(h - 1, Math.max(0, Math.floor((I.clientX - q.left - Xe / 2) / v))), me = Math.min(m - 1, Math.max(0, Math.floor((I.clientY - q.top - Xe / 2) / S)));
    return { col: ie, row: me };
  }, _ = (I) => {
    if (I.button !== 0) return;
    const q = ee(I), ie = I.shiftKey && l ? { col: l.c0, row: l.r0 } : q;
    d.current = ie, c({ c0: ie.col, r0: ie.row, c1: q.col, r1: q.row }), I.currentTarget.setPointerCapture?.(I.pointerId);
  }, le = (I) => {
    if (!d.current || !I.buttons) return;
    const q = ee(I);
    c({ c0: d.current.col, r0: d.current.row, c1: q.col, r1: q.row });
  }, Z = () => {
    d.current = null;
  }, G = (I, q, ie) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${I}`,
        disabled: q <= 1,
        onClick: () => O(ie(q - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ g("span", { className: "tabular-nums", children: [
      q,
      " ",
      I
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${I}`,
        disabled: q >= vo,
        onClick: () => O(ie(q + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${e.name.replace(/_/g, " ")}: ${P.length} compartments`, children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: $("mono-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: e.name.replace(/_/g, " ") }),
        i
      ] }),
      /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        P.length,
        " ",
        P.length === 1 ? "compartment" : "compartments"
      ] })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Back" }),
      /* @__PURE__ */ u(
        "div",
        {
          ref: f,
          "data-testid": "layout-plan",
          onPointerDown: _,
          onPointerMove: le,
          onPointerUp: Z,
          onPointerCancel: Z,
          onKeyDown: (I) => {
            I.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: b + 3, height: w + 3 },
          children: P.map((I) => {
            const q = I.cols * v - Xe, ie = I.rows * S - Xe, me = B(I.name), Ce = me && q >= me.length * 6 + 8 && ie >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": k(I.name),
                "aria-label": me ? `Compartment ${me} mm` : `Compartment ${I.cols} by ${I.rows} ${I.cols * I.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (N) => {
                  if (N.key !== "Enter" && N.key !== " ") return;
                  N.preventDefault();
                  const R = { c0: I.col, r0: I.row, c1: I.col + I.cols - 1, r1: I.row + I.rows - 1 };
                  c(N.shiftKey && l ? { c0: Math.min(l.c0, R.c0), r0: Math.min(l.r0, R.r0), c1: Math.max(l.c1, R.c1), r1: Math.max(l.r1, R.r1) } : R);
                },
                className: $(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  k(I.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: Xe / 2 + I.col * v + Xe / 2,
                  top: Xe / 2 + I.row * S + Xe / 2,
                  width: q,
                  height: ie
                },
                children: Ce ? me : null
              },
              I.name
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
          disabled: !A,
          onClick: () => E && O(Hv(a, E)),
          className: $(
            "flex-1 rounded-control py-1.5 text-sm font-medium transition-colors",
            A ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: A ? `Join ${C.length}` : "Join"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !M,
          onClick: () => M && O(Gv(a, M.name)),
          className: $(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            M ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      G("across", h, (I) => qv(a, I)),
      G("deep", m, (I) => Kv(a, I))
    ] }),
    H ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      H,
      " mm inside"
    ] }) : null,
    E ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const Kd = de.out, Yd = 2.5, ei = 20, Zv = 10;
function Jv({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [o, s] = F("idle"), a = V("idle"), l = V(!1), c = V(0), d = V(0), f = V(0), h = V(null), m = V(e);
  m.current = e;
  const p = ue((v) => {
    a.current = v, s(v);
  }, []), x = ue(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), y = ue(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = v ?? null, l.current = !0, p("holding"), yt("press"), f.current)) return;
      d.current = performance.now();
      const S = (P) => {
        const E = Math.min(64, P - d.current);
        if (d.current = P, c.current += l.current ? E : -E * Yd, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(ei), p("committed"), m.current();
          return;
        }
        if (c.current <= 0) {
          f.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const C = Math.min(ei, Math.floor(c.current / t * ei));
        r((A) => A === C ? A : C), f.current = requestAnimationFrame(S);
      };
      f.current = requestAnimationFrame(S);
    },
    [n, t, p]
  ), b = ue(() => {
    a.current === "holding" && (l.current = !1, h.current = null, p("releasing"));
  }, [p]);
  return z(() => {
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
      a.current !== "holding" || !S || Math.hypot(v.clientX - S.x, v.clientY - S.y) > Zv && b();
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
  }, phase: o, progress: i / ei, reset: x };
}
function ew({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = Jv({ onConfirm: i, holdMs: n, disabled: o }), d = he(), f = _e(), h = l === "committed", m = Math.round(n / 100) / 10, p = qu(0), x = gx(p, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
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
      const w = fr(p, 1, { duration: Q.tick, ease: "linear" });
      return () => w.stop();
    }
    const y = p.get();
    if (l === "holding") {
      const w = fr(p, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => w.stop();
    }
    const b = fr(p, 0, { duration: n * y / Yd / 1e3, ease: Kd });
    return () => b.stop();
  }, [l, n, d, p]), /* @__PURE__ */ g(
    Te,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(El, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          K.span,
          {
            "aria-hidden": "true",
            style: { clipPath: x },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(El, { committed: h, label: e, confirmLabel: t })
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
function El({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: Kd };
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
const tw = de.out;
function nw({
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
      transition: { duration: Q.settle, ease: tw },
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
          /* @__PURE__ */ u(Te, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(ew, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(Te, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function U2({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [o, s] = F(null);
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
  return /* @__PURE__ */ g(Y, { children: [
    o ? /* @__PURE__ */ u(
      nw,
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
      _i,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ g(Y, { children: [
          /* @__PURE__ */ u("span", { className: $("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(W, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function iw({ variants: e, onSave: t, onDone: n }) {
  const i = V(null), [r, o] = F(""), [s, a] = F(!1), [l, c] = F(null), d = r.trim(), f = e.some((m) => m.name === d);
  z(() => {
    l && i.current?.scrollIntoView?.({ block: "nearest" });
  }, [l]);
  const h = async (m) => {
    if (m.preventDefault(), !(!d || s)) {
      a(!0), c(null);
      try {
        await t(d), n();
      } catch (p) {
        c(p instanceof Error ? p.message : "That variant did not save."), a(!1);
      }
    }
  };
  return /* @__PURE__ */ g("form", { ref: i, className: "flex flex-col gap-1.5", onSubmit: (m) => {
    h(m);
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
          onChange: (m) => o(m.target.value),
          onKeyDown: (m) => {
            m.key === "Escape" && n();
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
      /* @__PURE__ */ u("p", { role: "status", className: $("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (f ? `${d} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "mono-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function rw(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -Qd(e));
  return { lo: rn(Math.floor(n / r) * r, r), hi: rn(Math.ceil(i / r) * r, r), step: r };
}
function Xd(e, t) {
  const n = rw(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Qd(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function rn(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const sw = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Ai(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : sw.has(e.kind);
}
const vr = 200;
function ow(e, t) {
  const n = {};
  for (const i of e) {
    if (!Ai(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function W2(e, t, n, i) {
  const r = e.filter(Ai), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const aw = /wall|thickness|lip|rim|shell/;
function lw(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = Xd(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (aw.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = rn(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = rn(d.value, s);
    c.has(f) || c.set(f, d);
  }
  return [...c.values()].sort((d, f) => d.value - f.value);
}
const Dl = "More";
function cw(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(Dl, [...t.get(Dl) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const cs = de.out, Rl = "mm", Ll = 4, uw = 60, Vl = 6;
function zt(e, t, n) {
  return String(t ? Math.round(e) : rn(e, n));
}
function dw(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Fe(e) {
  return e.replace(/_/g, " ");
}
function ti({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function fw({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = he(), s = _e();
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
          /* @__PURE__ */ u("span", { className: $("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(W, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(De, { initial: !1, children: t ? /* @__PURE__ */ u(
      K.div,
      {
        id: s,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        onAnimationComplete: () => {
          const a = document.activeElement;
          a?.matches(".param-slider[aria-describedby]") && document.getElementById(s)?.contains(a) && a.scrollIntoView?.({ block: "nearest" });
        },
        exit: { height: 0, opacity: 0 },
        transition: { duration: o ? 0 : Q.settle, ease: cs },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function $t({ param: e, onReset: t }) {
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
function hw({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  unit: a,
  invalid: l,
  holeCount: c,
  onSizeHighlight: d,
  onValue: f
}) {
  const h = t.kind === "int", m = Xd(t, h), p = Math.min(m.lo, n), x = Math.max(m.hi, n), y = h ? 1 : Math.min(m.step, 10 ** -Qd(n)), [b, w] = F(() => zt(n, h, y)), v = V(!1);
  if (!v.current) {
    const D = zt(n, h, y);
    D !== b && w(D);
  }
  const S = he(), P = ve(
    () => lw(t, r, o, s),
    [t, r, o, s]
  ), E = Fv({
    value: n,
    onValueChange: f,
    min: p,
    max: x,
    step: y,
    detents: P,
    pull: (x - p) * 0.045
  }), [C, A] = F(null), [M, k] = F(0);
  z(() => {
    if (!C) return;
    k(C.end === "max" ? 3 : -3);
    const D = setTimeout(() => k(0), S ? 0 : Q.tick * 1e3), U = setTimeout(() => A(null), 1200);
    return () => {
      clearTimeout(D), clearTimeout(U);
    };
  }, [C, S]);
  const B = (D) => A({ end: D }), H = (D) => {
    if (h) {
      f(Math.round(Number(D.target.value)));
      return;
    }
    E.onChange(D);
  }, O = V(!1), ee = V(!1), _ = (D) => {
    D.button === 0 && (O.current = !0, ee.current = !1);
  }, le = (D) => {
    if (!O.current) return;
    const U = D.currentTarget.getBoundingClientRect(), X = D.clientX > U.right + Vl ? "max" : D.clientX < U.left - Vl ? "min" : null;
    if (!X) {
      ee.current = !1;
      return;
    }
    ee.current || (X === "max" && n >= x ? (ee.current = !0, B("max")) : X === "min" && n <= p && (ee.current = !0, B("min")));
  }, Z = () => {
    O.current = !1, ee.current = !1;
  }, G = (D) => {
    const U = D.key === "ArrowRight" || D.key === "ArrowUp" || D.key === "PageUp", X = D.key === "ArrowLeft" || D.key === "ArrowDown" || D.key === "PageDown";
    U && n >= x ? B("max") : X && n <= p && B("min"), E.onKeyDown(D);
  }, I = () => {
    v.current = !1;
    const D = Number(b), U = h ? Math.round(D) : D;
    if (b.trim() === "" || !Number.isFinite(D) || U === n) {
      w(zt(n, h, y));
      return;
    }
    f(U);
  }, q = (D, U, X) => {
    const T = h ? Math.round(D + U * X) : rn(D + U * X, X);
    return T !== n && f(T), T;
  }, ie = V(null), me = V(0), Ce = (D) => {
    D.button === 0 && (ie.current = { x: D.clientX, from: n, step: y, scrubbing: !1 });
  }, N = (D) => {
    const U = ie.current;
    if (!U) return;
    const X = D.clientX - U.x;
    if (!U.scrubbing) {
      if (Math.abs(X) < Ll) return;
      U.scrubbing = !0, D.currentTarget.setPointerCapture?.(D.pointerId);
    }
    const T = n;
    if (q(U.from, Math.round(X / Ll), U.step) === T) return;
    const J = Date.now();
    J - me.current >= uw && (me.current = J, yt("tick"));
  }, R = (D) => {
    const U = ie.current;
    ie.current = null, U?.scrubbing && D.currentTarget.hasPointerCapture?.(D.pointerId) && D.currentTarget.releasePointerCapture(D.pointerId);
  }, L = c ? `${e}-holes` : void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      className: "flex flex-col gap-1 px-4",
      onFocus: () => d?.("focus", t.name),
      onBlur: (D) => {
        D.currentTarget.contains(D.relatedTarget) || d?.("focus");
      },
      onPointerEnter: (D) => {
        D.pointerType !== "touch" && d?.("hover", t.name);
      },
      onPointerLeave: (D) => {
        D.pointerType !== "touch" && d?.("hover");
      },
      children: [
        L && /* @__PURE__ */ g("span", { className: "sr-only", id: L, children: [
          "Sizes ",
          c === 1 ? "one through hole" : `${c} through holes`,
          "."
        ] }),
        /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
          /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
            /* @__PURE__ */ u(
              "label",
              {
                htmlFor: e,
                title: t.description,
                className: $("mono-caption min-w-0 truncate", l ? "text-fail" : i ? "font-medium text-ink" : "text-muted"),
                children: Fe(t.name)
              }
            ),
            i ? /* @__PURE__ */ u($t, { param: t, onReset: () => f(t.default) }) : null
          ] }),
          /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
            E.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: E.activeLabel }) : null,
            /* @__PURE__ */ u(
              "input",
              {
                value: b,
                onChange: (D) => {
                  v.current = !0, w(D.target.value);
                },
                onBlur: I,
                onPointerDown: Ce,
                onPointerMove: N,
                onPointerUp: R,
                onPointerCancel: R,
                onKeyDown: (D) => {
                  if (D.key === "Enter" && I(), D.key === "Escape") {
                    const U = ie.current;
                    ie.current = null, v.current = !1, U?.scrubbing ? f(U.from) : w(zt(n, h, y));
                  }
                  (D.key === "ArrowUp" || D.key === "ArrowDown") && (D.preventDefault(), q(n, (D.key === "ArrowUp" ? 1 : -1) * (D.shiftKey ? 10 : 1), y));
                },
                "aria-describedby": a ? `${e}-unit` : L,
                "aria-invalid": l,
                inputMode: h ? "numeric" : "decimal",
                "aria-label": `${t.name} value`,
                className: $(
                  "mono-value w-16 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
                  l ? "text-fail" : i ? "text-accent-ink" : "text-ink"
                )
              }
            ),
            a && /* @__PURE__ */ u("span", { id: `${e}-unit`, className: "mono-caption text-muted", children: a })
          ] })
        ] }),
        /* @__PURE__ */ g(
          K.div,
          {
            className: "relative",
            animate: { x: M },
            transition: { duration: S ? 0 : Q.tick, ease: cs },
            children: [
              /* @__PURE__ */ u(
                "input",
                {
                  id: e,
                  type: "range",
                  "aria-describedby": L,
                  min: p,
                  max: x,
                  step: y,
                  value: n,
                  onChange: H,
                  onKeyDown: G,
                  onPointerDown: _,
                  onPointerMove: le,
                  onPointerUp: Z,
                  onPointerCancel: Z,
                  onLostPointerCapture: Z,
                  "aria-label": Fe(t.name),
                  "aria-invalid": l,
                  "aria-valuetext": a ? `${n} ${a}` : `${n}`,
                  className: "param-slider w-full",
                  style: { "--pct": x === p ? 0 : (n - p) / (x - p) }
                }
              ),
              /* @__PURE__ */ u(Iv, { detents: E.detents, min: p, max: x, activeDetent: E.activeDetent })
            ]
          }
        ),
        /* @__PURE__ */ u(De, { children: C ? /* @__PURE__ */ u(
          K.p,
          {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: { duration: S ? 0 : Q.settle, ease: cs },
            className: "mono-caption text-accent-ink",
            children: C.end === "max" ? `${zt(x, h, y)} ${a ?? Rl} · widest this will go` : `${zt(p, h, y)} ${a ?? Rl} · thinnest this will go`
          }
        ) : null })
      ]
    }
  );
}
function Fl({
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
        className: $("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
        children: Fe(t.name)
      }
    ),
    i ? /* @__PURE__ */ u($t, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": Fe(t.name),
        onClick: () => r(!n),
        className: $(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
        ),
        children: /* @__PURE__ */ u(
          "span",
          {
            className: $(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
        )
      }
    )
  ] });
}
function Il({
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
            className: $("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Fe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u($t, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > vr * 0.8 ? /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        vr
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: vr,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          o.current = n;
        },
        onChange: (s) => r(s.target.value),
        onKeyDown: (s) => {
          s.key === "Escape" && r(o.current);
        },
        className: $(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function $l({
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
          className: $("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
          children: Fe(t.name)
        }
      ),
      i ? /* @__PURE__ */ u($t, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(jv, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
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
            className: $(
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
const Ol = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function Bl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = Ol.some((a) => a.hex === o);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: $("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Fe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u($t, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: $("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Ol.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: $(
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
          className: $(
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
              "aria-label": `${Fe(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function jl({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = F(!1), [l, c] = F(null), d = r?.kept ?? [], f = V(o);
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
            className: $("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Fe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u($t, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: $("mono-value min-w-0 truncate", i ? "text-accent-ink" : "text-ink"), children: Fe(n) })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((x) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": x.name === n,
          "aria-label": Fe(x.name),
          title: Fe(x.name),
          onClick: () => {
            c(null), o(x.name);
          },
          className: $(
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
          className: $(
            p,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            s && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ u(W, { name: "plus" }),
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
                "aria-label": `${Fe(t.name)}, add a logo or drawing`,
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
const mw = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function H2({
  holes: e,
  revealSize: t,
  onSizeHighlight: n,
  params: i,
  measurements: r,
  nozzle: o,
  values: s,
  onChange: a,
  onRelease: l,
  onApply: c,
  building: d,
  stats: f,
  error: h,
  note: m,
  artwork: p,
  onSuggestColors: x,
  onChooseJoint: y,
  variants: b = [],
  onSaveVariant: w,
  fonts: v
}) {
  const S = ve(() => i.filter(Ai), [i]), P = ve(() => i.filter((T) => !Ai(T)), [i]), { lead: E, folds: C } = ve(() => cw(S), [S]), A = E.filter((T) => T.kind === "bool"), M = E.filter((T) => T.kind === "int" || T.kind === "float"), k = [
    ...E.filter((T) => T.kind === "layout"),
    ...E.filter((T) => T.kind === "artwork"),
    ...E.filter((T) => T.kind === "str"),
    ...E.filter((T) => T.kind === "choice")
  ], B = E.filter((T) => T.kind === "color"), [H, O] = F({}), ee = (T) => H[T] ?? E.length === 0, _ = S.find((T) => T.kind === "str" && T.name === "text") ?? S.find((T) => T.kind === "str"), le = _ ? String(s[_.name] ?? _.default) : "", Z = ve(() => ow(i, s), [i, s]), G = Object.keys(Z).length, [I, q] = F(!1), ie = I ? null : m, me = V(null), Ce = ue((T) => {
    if (T)
      return () => {
        T.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && me.current?.textContent && me.current.focus();
        });
      };
  }, []);
  I && G === 0 && q(!1);
  const N = _e(), R = V(void 0);
  et(() => {
    if (!t || R.current === t) return;
    const T = C.find((J) => J.params.some((pe) => pe.name === t.param));
    if (T && !ee(T.name)) {
      O((J) => ({ ...J, [T.name]: !0 }));
      return;
    }
    R.current = t;
    const te = document.getElementById(N + t.param);
    te?.focus({ preventScroll: !0 }), te?.scrollIntoView?.({ block: "nearest" });
  }, [t, C, H, N]);
  const L = (T, te) => {
    a({ ...s, [T]: te });
  }, D = f?.size_mm ? [f.size_mm[0], f.size_mm[1]] : null, U = (T, te) => {
    const J = String(s[T.name] ?? T.default);
    return /* @__PURE__ */ u(
      Qv,
      {
        param: T,
        value: J,
        dirty: te,
        footprint: D,
        sizes: f?.compartments?.find((pe) => pe.layout === J)?.cells ?? null,
        reset: te ? /* @__PURE__ */ u($t, { param: T, onReset: () => L(T.name, T.default) }) : null,
        onValue: (pe) => L(T.name, pe)
      },
      T.name
    );
  }, X = (T) => {
    const te = { id: `${N}${T.name}`, param: T, dirty: T.name in Z }, J = s[T.name] ?? T.default;
    if (T.kind === "bool") return /* @__PURE__ */ u(Fl, { ...te, value: J, onValue: (ke) => L(T.name, ke) }, T.name);
    if (T.kind === "int" || T.kind === "float") {
      const ke = e?.filter((We) => We.param === T.name).length;
      return /* @__PURE__ */ u(
        hw,
        {
          ...te,
          holeCount: ke,
          onSizeHighlight: ke ? n : void 0,
          value: J,
          measurements: r,
          nozzle: o,
          onValue: (We) => L(T.name, We)
        },
        T.name
      );
    }
    if (T.kind === "choice")
      return /* @__PURE__ */ u($l, { ...te, value: String(J), onValue: (ke) => L(T.name, ke), fonts: v, sample: le }, T.name);
    if (T.kind === "artwork")
      return /* @__PURE__ */ u(jl, { ...te, value: String(J), source: p, onValue: (ke) => L(T.name, ke) }, T.name);
    if (T.kind === "layout") return U(T, te.dirty);
    const pe = T.kind === "str" ? Il : Bl;
    return /* @__PURE__ */ u(pe, { ...te, value: String(J), onValue: (ke) => L(T.name, ke) }, T.name);
  };
  return S.length === 0 && !x ? null : /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    h ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ g("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(W, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: h }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ g(
      "div",
      {
        className: "flex min-h-0 flex-1 flex-col overflow-y-auto pb-3",
        onPointerUp: (T) => {
          T.target instanceof HTMLInputElement && T.target.type === "range" && l?.();
        },
        children: [
          P.length > 0 ? /* @__PURE__ */ g(Y, { children: [
            /* @__PURE__ */ u(ti, { children: "Set by the plan" }),
            /* @__PURE__ */ u("dl", { className: "flex flex-col", children: P.map((T) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: T.description, children: [
              /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(W, { name: "lock" }) }),
              /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Fe(T.name) }),
              /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(s[T.name] ?? T.default) })
            ] }, T.name)) })
          ] }) : null,
          k.length > 0 ? /* @__PURE__ */ g(Y, { children: [
            /* @__PURE__ */ u(ti, { children: "Yours to set" }),
            /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: k.map((T) => {
              const te = {
                id: `${N}${T.name}`,
                param: T,
                value: String(s[T.name] ?? T.default),
                dirty: T.name in Z,
                onValue: (J) => L(T.name, J)
              };
              return T.kind === "artwork" ? /* @__PURE__ */ u(jl, { ...te, source: p }, T.name) : T.kind === "layout" ? U(T, te.dirty) : T.kind === "str" ? /* @__PURE__ */ u(Il, { ...te }, T.name) : /* @__PURE__ */ u($l, { ...te, fonts: v, sample: le }, T.name);
            }) })
          ] }) : null,
          B.length > 0 || x ? /* @__PURE__ */ g(Y, { children: [
            /* @__PURE__ */ u(ti, { children: "Colors" }),
            /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 pb-2", children: [
              B.map((T) => /* @__PURE__ */ u(
                Bl,
                {
                  id: `${N}${T.name}`,
                  param: T,
                  value: String(s[T.name] ?? T.default),
                  dirty: T.name in Z,
                  onValue: (te) => L(T.name, te)
                },
                T.name
              )),
              x ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => x(B.length > 0),
                  className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u(W, { name: "chat" }),
                    B.length > 0 ? "Suggest other colors" : "Suggest colors"
                  ]
                }
              ) }) : null
            ] })
          ] }) : null,
          A.length + M.length > 0 ? /* @__PURE__ */ u(ti, { children: "Yours to drag" }) : null,
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-3", children: [
            A.map((T) => /* @__PURE__ */ u(
              Fl,
              {
                id: `${N}${T.name}`,
                param: T,
                value: s[T.name] ?? T.default,
                dirty: T.name in Z,
                onValue: (te) => L(T.name, te)
              },
              T.name
            )),
            M.map(X)
          ] }),
          C.length > 0 ? /* @__PURE__ */ u("div", { className: $(E.length > 0 || P.length > 0 ? "mt-4" : "mt-1"), children: C.map((T) => /* @__PURE__ */ u(
            fw,
            {
              fold: T,
              open: ee(T.name),
              changed: T.params.some((te) => te.name in Z),
              onToggle: () => O((te) => ({ ...te, [T.name]: !ee(T.name) })),
              children: T.params.map(X)
            },
            T.name
          )) }) : null
        ]
      }
    ),
    f?.size_mm ? /* @__PURE__ */ g("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
        f.size_mm.map((T) => Math.round(T * 10) / 10).join(" × "),
        " mm",
        f.pieces && f.pieces > 1 ? ` · prints in ${f.pieces} pieces` : null,
        f.pieces && f.pieces > 1 && f.joint ? `, ${mw[f.joint]}` : null,
        d ? " · rebuilding" : null
      ] }),
      f.pieces && f.pieces > 1 && f.joint && y && !i.some((T) => T.name === "joint") ? (
        // A part that already offers the joint has its picker above; this is for one that does not.
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            title: "Writes the request in the chat for you to send",
            onClick: y,
            className: "mono-label mt-1 flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u(W, { name: "chat" }),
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
          dw(f.meshes)
        ] })
      ) : null
    ] }) : null,
    /* @__PURE__ */ u(
      "p",
      {
        ref: me,
        tabIndex: -1,
        role: "status",
        className: ie ? "mx-4 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: ie
      }
    ),
    G > 0 && I && w ? /* @__PURE__ */ u("div", { ref: Ce, className: "chrome mx-4 mb-3 rounded-content bg-accent-wash p-2 pl-3", children: /* @__PURE__ */ u(
      iw,
      {
        variants: b,
        onSave: w,
        onDone: () => q(!1)
      }
    ) }) : G > 0 ? /* @__PURE__ */ g("div", { ref: Ce, className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ g("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ g("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          G,
          " ",
          G === 1 ? "change" : "changes"
        ] }),
        /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: () => a({}),
            className: "mono-label shrink-0 rounded-control px-2 py-1 text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: "Reset"
          }
        )
      ] }),
      /* @__PURE__ */ u("span", { className: "flex [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ u(
        Vv,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          onAction: () => c(Z)
        }
      ) }),
      w ? /* @__PURE__ */ u(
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
const Zd = ms(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = F(null), f = ue(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const m = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(m, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return et(f, [f]), z(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : Zl(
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
}), Jd = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function pw(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const ef = "nurb.exportFormat";
function gw() {
  try {
    const e = localStorage.getItem(ef);
    if (Jd.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function G2({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = F(gw), [l, c] = F(!1), [d, f] = F(null), [h, m] = F(null), p = V(null), x = V(null), y = V(null), b = V(null), w = V(0), v = V({ partId: e, revision: i, runId: r });
  z(() => {
    const C = v.current;
    C.partId === e && Object.is(C.revision, i) && Object.is(C.runId, r) || (v.current = { partId: e, revision: i, runId: r }, w.current += 1, f(null), m(null));
  }, [e, i, r]), z(() => {
    if (!l) return;
    const C = (M) => {
      const k = M.target;
      p.current?.contains(k) || b.current?.contains(k) || c(!1);
    }, A = (M) => {
      if (M.key === "Escape") {
        c(!1), x.current?.focus();
        return;
      }
      if (M.key !== "ArrowDown" && M.key !== "ArrowUp") return;
      const k = Array.from(y.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (k.length === 0) return;
      M.preventDefault();
      const B = M.key === "ArrowDown" ? 1 : -1, H = k.indexOf(document.activeElement), O = H === -1 ? B === 1 ? 0 : k.length - 1 : (H + B + k.length) % k.length;
      k[O].focus();
    };
    return document.addEventListener("pointerdown", C), document.addEventListener("keydown", A), () => {
      document.removeEventListener("pointerdown", C), document.removeEventListener("keydown", A);
    };
  }, [l]);
  const S = async (C, A) => {
    const M = ++w.current;
    f(C), m(null);
    try {
      await A(), M === w.current && c(!1);
    } catch (k) {
      if (M !== w.current) return;
      m(k instanceof Error ? k.message : "The export did not finish."), c(!0);
    } finally {
      M === w.current && f(null);
    }
  }, P = (C) => S(C, () => t(C)), E = (C) => {
    a(C);
    try {
      localStorage.setItem(ef, C);
    } catch {
    }
    P(C);
  };
  return /* @__PURE__ */ g("div", { ref: p, className: "relative flex-1", children: [
    /* @__PURE__ */ g("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          disabled: d !== null,
          onClick: () => {
            P(s);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u(W, { name: "download" }),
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
          children: /* @__PURE__ */ u(W, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ g(
      Zd,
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
            i != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: An(i) }) : null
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
                Jd.map((C) => {
                  const A = d === C.format, M = s === C.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": M || void 0,
                      onClick: () => E(C.format),
                      className: $(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        M && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: C.format }),
                          M ? /* @__PURE__ */ u(W, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          A ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
                      P("gif");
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
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: pw(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function q2({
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
    Zd,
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
              className: $(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                f ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ u(W, { name: "check" }) : null }),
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
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(W, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Ui({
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
const us = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", _t = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", ni = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function K2({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = F("catalog"), [c, d] = F(""), [f, h] = F(null), [m, p] = F(""), [x, y] = F("256"), [b, w] = F("256"), [v, S] = F("256"), [P, E] = F(""), [C, A] = F(""), [M, k] = F(null);
  z(() => {
    const _ = (le) => {
      le.key === "Escape" && s();
    };
    return window.addEventListener("keydown", _), () => window.removeEventListener("keydown", _);
  }, [s]);
  const B = ve(() => {
    const _ = c.trim().toLowerCase(), le = _ ? e.filter(
      (I) => I.label.toLowerCase().includes(_) || I.brand.toLowerCase().includes(_) || us(I.bed).toLowerCase().includes(_)
    ) : e, Z = [], G = /* @__PURE__ */ new Map();
    for (const I of le)
      G.has(I.brand) || (G.set(I.brand, []), Z.push(I.brand)), G.get(I.brand).push(I);
    return Z.map((I) => ({ brand: I, rows: G.get(I) }));
  }, [e, c]), H = (_) => {
    _ && !m.trim() && p(_.trim()), k(null), l("custom");
  }, O = () => {
    if (!o) return;
    const _ = m.trim();
    if (!_) {
      k("Give this printer a name.");
      return;
    }
    const le = [Number(x), Number(b), Number(v)];
    if (le.some((Z) => !Number.isFinite(Z) || Z < 10 || Z > 2e3)) {
      k("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    k(null), o({
      label: _,
      bed: [le[0], le[1], le[2]],
      ...P.trim() ? { slicer: P.trim() } : {},
      ...C ? { slicer_app: C } : {}
    });
  }, ee = M || i;
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (_) => _.target === _.currentTarget && s(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              Ui,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(zi, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                o ? /* @__PURE__ */ u(
                  is,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (_) => {
                      k(null), l(_);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ g("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(W, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "SEARCH PRINTERS OR BED SIZE",
                    value: c,
                    onChange: (_) => d(_.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent font-mono text-[10.5px] tracking-[0.08em] text-ink uppercase placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(Y, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: B.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: () => H(c),
                    className: "chrome mono-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : B.map((_) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: _.brand }),
                _.rows.map((le) => {
                  const Z = f === le.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": Z,
                      onClick: () => h(le.name),
                      className: $(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        Z ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: Z ? /* @__PURE__ */ u(W, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: le.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: us(le.bed) })
                      ]
                    },
                    le.name
                  );
                })
              ] }, _.brand)) }),
              ee ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ee }) : null,
              /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                o ? /* @__PURE__ */ g("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ u(
                    "button",
                    {
                      type: "button",
                      onClick: () => H(c),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ u(Te, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                /* @__PURE__ */ u(
                  Te,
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
                onSubmit: (_) => {
                  _.preventDefault(), O();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ni, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: _t,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: m,
                          onChange: (_) => p(_.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ni, children: "Build volume (mm)" }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${_t} font-mono tabular-nums`,
                              value: x,
                              onChange: (_) => y(_.target.value)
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
                              className: `${_t} font-mono tabular-nums`,
                              value: b,
                              onChange: (_) => w(_.target.value)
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
                              className: `${_t} font-mono tabular-nums`,
                              value: v,
                              onChange: (_) => S(_.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ni, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "slicer-app",
                          className: _t,
                          value: C,
                          onChange: (_) => A(_.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((_) => /* @__PURE__ */ u("option", { value: _.name, children: _.label }, _.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ni, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: _t,
                          placeholder: "e.g. Voron 2.4 300",
                          value: P,
                          onChange: (_) => E(_.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  ee ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ee }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(Te, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                    /* @__PURE__ */ u(Te, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const Tt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", fn = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function Y2({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = F(l), [f, h] = F(e.nozzle), [m, p] = F(String(e.bed[0] ?? 256)), [x, y] = F(String(e.bed[1] ?? 256)), [b, w] = F(String(e.bed[2] ?? 256)), [v, S] = F(e.slicer ?? ""), [P, E] = F(e.slicer_app ?? ""), [C, A] = F(null), [M, k] = F(l);
  z(() => {
    const O = (ee) => {
      ee.key === "Escape" && a();
    };
    return window.addEventListener("keydown", O), () => window.removeEventListener("keydown", O);
  }, [a]);
  const B = () => {
    const O = c.trim();
    if (!O) {
      A("Give this printer a name.");
      return;
    }
    const ee = [Number(m), Number(x), Number(b)];
    if (ee.some((_) => !Number.isFinite(_) || _ < 10 || _ > 2e3)) {
      A("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    A(null), k(c), o({
      ...e.id ? { name: O, nozzle: f } : { label: O },
      bed: [ee[0], ee[1], ee[2]],
      slicer: v.trim(),
      slicer_app: P
    });
  }, H = C || (M === c ? r : null);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (O) => O.target === O.currentTarget && a(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[480px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": `Edit ${l}`,
          children: [
            /* @__PURE__ */ u(
              Ui,
              {
                label: "Edit printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(zi, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: (O) => {
                  O.preventDefault(), B();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ g("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ g("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: fn, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: Tt,
                            value: c,
                            maxLength: 80,
                            onChange: (O) => {
                              d(O.target.value), A(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: fn, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: Tt, value: f, onChange: (O) => h(O.target.value), children: e.nozzles.map((O) => /* @__PURE__ */ g("option", { value: O, children: [
                          O,
                          " mm"
                        ] }, O)) })
                      ] })
                    ] }),
                    t && /* @__PURE__ */ g("p", { className: "border-t border-line-soft pt-3 text-[12px] leading-4 text-muted", children: [
                      "Build volume and slicer settings apply to all your ",
                      e.label,
                      " printers."
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-2", children: [
                        /* @__PURE__ */ u("span", { className: fn, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ g("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase tabular-nums", children: [
                          "Default ",
                          us(e.default_bed),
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
                              className: `${Tt} font-mono tabular-nums`,
                              value: m,
                              onChange: (O) => p(O.target.value)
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
                              className: `${Tt} font-mono tabular-nums`,
                              value: x,
                              onChange: (O) => y(O.target.value)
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
                              className: `${Tt} font-mono tabular-nums`,
                              value: b,
                              onChange: (O) => w(O.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: fn, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: Tt,
                          value: P,
                          onChange: (O) => E(O.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map((O) => /* @__PURE__ */ u("option", { value: O.name, children: O.label }, O.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: fn, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: Tt,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: v,
                          onChange: (O) => S(O.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  H ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: H }) : null,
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
                    /* @__PURE__ */ u(Te, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(Te, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const xw = "" + new URL("nurb-lockup.svg", import.meta.url).href, yw = "" + new URL("nurb-mark-16.svg", import.meta.url).href, bw = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, vw = "" + new URL("nurb-mark-small.svg", import.meta.url).href, ww = "" + new URL("favicon.svg", import.meta.url).href, kw = "" + new URL("auth-plane.svg", import.meta.url).href, Nw = "" + new URL("ghost-bracket.svg", import.meta.url).href, Tw = "" + new URL("404-squiggle.svg", import.meta.url).href, tf = { lockup: xw, mark: yw, markOutline: bw, markSmall: vw, favicon: ww, authPlane: kw, ghostBracket: Nw, squiggle: Tw }, nf = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), hn = 240, ii = 148;
function xt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function rf({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((k) => k > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((k) => k / o), c = [
    xt(0, 0, 0),
    xt(s, 0, 0),
    xt(s, a, 0),
    xt(0, a, 0),
    xt(0, 0, l),
    xt(s, 0, l),
    xt(s, a, l),
    xt(0, a, l)
  ], d = c.map((k) => k[0]), f = c.map((k) => k[1]), h = Math.min(...d), m = Math.max(...d), p = Math.min(...f), x = Math.max(...f), y = Math.min((hn - 60) / (m - h), (ii - 40) / (x - p)), b = hn / 2 - (h + m) / 2 * y, w = ii / 2 - (p + x) / 2 * y, v = (k) => `${(c[k][0] * y + b).toFixed(1)},${(c[k][1] * y + w).toFixed(1)}`, S = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, P = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, E = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, C = hn / 2, A = Math.max(...c.map((k) => k[1])) * y + w + 6, M = (m - h) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${hn} ${ii}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: S }),
    /* @__PURE__ */ u("polygon", { points: P }),
    /* @__PURE__ */ u("polygon", { points: E })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${hn} ${ii}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: C, cy: A, rx: M, ry: M * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: S, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: P, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: E, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Sw = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Cw = Sw.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function X2({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: Cw }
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
const Aw = de.out, Mw = { duration: 0 }, Pw = typeof window > "u" ? z : et;
function Ew({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, o] = F({ status: "loading", instant: !1 }), s = V(t);
  s.current = t;
  const a = V(n);
  return a.current = n, Pw(() => {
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
function Dw({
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
  const f = he() === !0, { ref: h, status: m, instant: p } = Ew({ src: e, onReady: l, onError: c }), x = m === "ready", y = f || p, b = y ? Mw : { duration: Q.arrive, ease: Aw };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: $("relative w-full overflow-hidden rounded-[6px]", d),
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
        m === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(W, { name: "image" }) }) : null
      ]
    }
  );
}
const zl = 3e4;
function Rw(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return z(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + zl - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < zl : !1;
}
function Q2({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = Rx(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Zu(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = Rw(c, e.buildingSince), h = Md(), m = ic(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                Dw,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(rf, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          _i,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(Lw, { name: e.name, onDone: (x) => r?.(x) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(W, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(W, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ g("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          d ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : An(e.revision)) })
        ] })
      ]
    }
  );
}
function Lw({ name: e, onDone: t }) {
  const [n, i] = F(e), r = V(!1), o = (s) => {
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
function Z2({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Md(), r = ic(), o = Zu(e.builtAt), s = e.pictures.slice(0, 4);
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
          className: $(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(W, { name: "folder" }) }) : (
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
            ) : /* @__PURE__ */ u(rf, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        _i,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(W, { name: "folder" }) }),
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
function J2({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: nf(tf.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(Te, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(Te, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function ek({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ g("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: nf(tf.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function tk({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ g(
    "div",
    {
      className: $("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ u("div", { className: "flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function Vw({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ u(
    "div",
    {
      onContextMenu: n,
      className: $("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function nk({ children: e, className: t }) {
  return /* @__PURE__ */ u(Vw, { className: $("items-center justify-center", t), children: e });
}
const _l = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, Fw = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function Iw(e, t) {
  return Fw.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function ik({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !Iw(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${_l.oring}` } : { backgroundColor: _l[i.kind] ?? "#5A5E66" }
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
function rk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function sk({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function ok() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function $w({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: $("flex h-full items-center px-4", t), children: e });
}
function ak({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u($w, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function lk({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: $("flex h-full items-center gap-1 px-3", t), children: e });
}
function ck({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ g("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Ui,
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
function Ow(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function wr({ value: e, unit: t }) {
  return /* @__PURE__ */ g("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function Bw({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function uk({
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
    /* @__PURE__ */ u(Ui, { label: "Parameters", inset: 16, trailing: t ?? e }),
    /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      n && n.length > 0 ? /* @__PURE__ */ g(Y, { children: [
        /* @__PURE__ */ u(Bw, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: n.map((d) => /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(W, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: Ve(d.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: d.value })
        ] }, d.name)) })
      ] }) : null,
      i
    ] }),
    /* @__PURE__ */ g("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      r ? /* @__PURE__ */ g("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(wr, { value: r.grams == null ? "-" : String(Math.round(r.grams)), unit: "g" }),
        /* @__PURE__ */ u(wr, { value: r.seconds == null ? "-" : Ow(r.seconds), unit: "hr" }),
        /* @__PURE__ */ u(wr, { value: r.heightMm == null ? "-" : String(Math.round(r.heightMm)), unit: "mm" })
      ] }) : null,
      /* @__PURE__ */ u("div", { className: "h-px bg-line-soft" }),
      c > 0 && !a ? /* @__PURE__ */ g("div", { className: "flex items-center gap-2 px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: s > 0 ? "text-fail" : "text-warn", children: /* @__PURE__ */ u(W, { name: s > 0 ? "xmark" : "warning" }) }),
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
const jw = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, zw = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function dk({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = jw[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: $("shrink-0", zw[n]), children: /* @__PURE__ */ u(W, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: $("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(W, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const Ul = de.out;
function sf(e, t = 900) {
  const [n, i] = F({ direction: null, from: e, changeId: 0, flashing: !1 }), r = V(e), o = V(null);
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
function fk({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = sf(e, i), l = he(), c = t ? t(e) : String(e), [d, f] = F(c);
  z(() => {
    const p = setTimeout(() => f(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : Q.settle, ease: Ul }, m = { duration: l ? 0 : Q.tick * 2, ease: Ul };
  return /* @__PURE__ */ g(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: $(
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
            className: $(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(De, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(De, { initial: !1, children: s && o ? /* @__PURE__ */ u(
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
const _w = de.out;
function hk({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = he(), o = e.length, { direction: s, flashing: a } = sf(o), l = a && !r, c = s === "up", d = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", f = /* @__PURE__ */ u(
    "p",
    {
      "aria-live": "polite",
      className: $(
        "mono-caption py-1 text-center transition-colors duration-(--duration-settle) ease-out-strong",
        l ? c ? "bg-fail-wash text-fail" : "bg-pass-wash text-pass" : "text-muted"
      ),
      children: d
    }
  );
  return o === 0 ? f : /* @__PURE__ */ g(Y, { children: [
    f,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, m) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        K.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : Q.settle, ease: _w, delay: r ? 0 : m * 0.06 },
          children: /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              "aria-pressed": n === m,
              onMouseEnter: () => i?.(m),
              onClick: () => i?.(n === m ? null : m),
              className: $(
                "flex w-full items-start gap-2 px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                n === m && "bg-raised"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: $("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(W, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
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
function mk({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: $(
        "flex w-full items-start gap-2 border-t border-line-soft px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: [
        /* @__PURE__ */ u("span", { className: $("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u(W, { name: "eye" }) }),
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
const Uw = de.out;
function pk({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = he();
  return /* @__PURE__ */ u(De, { children: e ? /* @__PURE__ */ g(
    K.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : Q.settle, ease: Uw },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(W, { name: "warning" }) }),
        /* @__PURE__ */ g("span", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ g("span", { className: "mono-label text-fail", children: [
            An(t),
            " failed at these values"
          ] }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            An(n).toLowerCase(),
            ", the last one that built."
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function gk({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const Ww = de.out;
function xk({ open: e, expected: t }) {
  return /* @__PURE__ */ u(De, { children: e ? /* @__PURE__ */ u(Hw, { expected: t ?? null }, "building") : null });
}
function Hw({ expected: e }) {
  const t = he(), [n] = F(() => performance.now()), [i, r] = F(0), [o, s] = F(!1);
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
      transition: { duration: Q.settle, ease: Ww },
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
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: Bn(i) }),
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
const Gw = de.out;
function yk({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = he() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ g(
    K.div,
    {
      ...s,
      transition: { duration: o ? 0 : Q.settle, ease: Gw },
      className: $("panel flex w-[260px] flex-col gap-2 p-4", r),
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
          t || !n ? null : /* @__PURE__ */ u(Te, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(Te, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const qw = de.out, Wl = [100, 93, 97, 88, 95, 91];
function Kw(e, t) {
  return t > 1 && e === t - 1 ? 62 : Wl[(e * 7 + 3) % Wl.length];
}
function Yw({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = F(!1), o = V(0);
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
function bk({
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
  const { showSkeleton: c } = Yw({ loading: e, delay: o, minVisible: s }), d = he(), f = V(null), h = V(null), [m, p] = F(!1), x = r ?? n * i, y = { duration: d ? 0 : Q.settle, ease: qw };
  return z(() => {
    const b = f.current;
    if (!b || typeof ResizeObserver > "u") return;
    const w = () => p(b.scrollHeight - b.clientHeight > 1);
    w();
    const v = new ResizeObserver(w);
    return v.observe(b), h.current && v.observe(h.current), () => v.disconnect();
  }, []), /* @__PURE__ */ g(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: m ? 0 : void 0,
      style: { height: x },
      className: $("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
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
        /* @__PURE__ */ u(De, { initial: !1, children: c ? /* @__PURE__ */ u(
          K.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: y,
            children: Array.from({ length: n }, (b, w) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${Kw(w, n)}%` } }) }, w))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Hl = de.out, Gl = 0.35, Xw = 2200;
function vk({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = he(), l = _e(), [c, d] = F(0), f = e === null;
  z(() => {
    if (!f || a) return;
    const v = performance.now();
    let S = requestAnimationFrame(function P() {
      const E = Gl * (1 - Math.exp(-(performance.now() - v) / Xw));
      d((C) => Math.max(C, E)), Gl - E > 2e-3 && (S = requestAnimationFrame(P));
    });
    return () => cancelAnimationFrame(S);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(f ? c : 0, h), p = n ? Math.round(m * n) / n : m, x = Math.round(p * 100), y = !f && p >= 1, b = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${x}%` }, w = { duration: a ? 0 : Q.settle, ease: Hl };
  return /* @__PURE__ */ g("div", { className: $("w-full", s), children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ g("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          K.span,
          {
            className: "mono-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: w,
            children: r
          }
        ),
        /* @__PURE__ */ g(
          K.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: w,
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
            "data-lit": S < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: S < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Q.tick, ease: Hl }
          },
          S
        )) }) : /* @__PURE__ */ u(
          K.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: p },
            transition: w
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: y ? o : f ? r : "" })
  ] });
}
const kr = de.out, ql = { duration: 0 }, Kl = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function Qw({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = F(t), s = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = ue((p) => {
    o(p), a.current?.(p);
  }, []), d = ue(() => c("folded"), [c]), f = ue(() => c("open"), [c]), h = ue(() => c(s === "open" ? "folded" : "open"), [c, s]), m = ue(() => {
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
function wk({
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
  const h = he() === !0, m = _e(), p = `${m}-body`, x = `${m}-title`, { state: y, open: b, dismissed: w, toggle: v, fold: S, dismiss: P } = Qw({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), E = !!(t || n || i), C = { duration: h ? 0 : Q.settle, ease: kr };
  return /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u(
      K.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: w ? 0 : "auto", opacity: w ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ g(
          "div",
          {
            role: "region",
            "aria-labelledby": x,
            className: $("rounded-[12px] border", Kl[r].surface, f),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex shrink-0", Kl[r].mark), children: /* @__PURE__ */ u(W, { name: r === "neutral" ? "box" : "warning" }) }),
                E ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (A) => {
                      A.key !== "Escape" || !b || (A.stopPropagation(), S());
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
                          transition: h ? ql : { duration: Q.tick, ease: kr },
                          children: /* @__PURE__ */ u(W, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(zi, { icon: "xmark", label: d, onClick: P }) : null
              ] }),
              E ? /* @__PURE__ */ u(
                K.div,
                {
                  id: p,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: h ? ql : { height: C, opacity: { duration: Q.tick, ease: kr, delay: b ? 0.05 : 0 } },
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
const Zw = de.out, ds = { duration: 0 }, Jw = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function kk({ linger: e = 2e3 } = {}) {
  const [t, n] = F(null), i = V(0), r = V(null), o = ue(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = ue(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = ue((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = ue(() => {
    o(), n(null);
  }, [o]), c = ue(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = ue(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return z(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function Nk({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = he() === !0, [o, s] = F(""), a = V(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return z(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, l]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: $("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(De, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ g(
      K.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: ds } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? ds : { duration: Q.settle, ease: Zw },
        style: { transformOrigin: "50% 0%" },
        className: $(
          "pointer-events-auto flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          l === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(e2, { tone: l, reduced: r }),
          /* @__PURE__ */ g("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: e.title }),
            e.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: $(
                  "block",
                  l === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "mono-caption truncate text-muted"
                ),
                children: e.detail
              }
            ) : null
          ] }),
          t && l !== "working" ? /* @__PURE__ */ u(zi, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function e2({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(W, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(W, { name: "warning" }) }) : /* @__PURE__ */ u(
    K.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? ds : Jw,
      children: /* @__PURE__ */ u(W, { name: "loader" })
    }
  );
}
const t2 = de.out, Yl = { duration: 0 }, n2 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function Tk({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = n2,
  className: r
}) {
  const o = he() === !0, [s, a] = F(0);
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
      className: $(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(De, { initial: !1, children: e > 0 ? /* @__PURE__ */ g(
          K.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Yl } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Yl : { duration: Q.settle, ease: t2 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(W, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const of = de.out, Ht = { duration: 0 };
function i2({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function r2({ reduced: e }) {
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
      transition: { duration: e ? 0 : Q.settle, ease: of }
    }
  ) });
}
function s2() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function o2({ reduced: e }) {
  return /* @__PURE__ */ g(
    K.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Ht : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const a2 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function Sk({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = i2({ steps: e, current: t, failed: n }), l = he() === !0, [c, d] = F("");
  z(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : Q.settle, ease: of };
  return /* @__PURE__ */ g("div", { className: $("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(De, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ht },
              transition: f,
              children: /* @__PURE__ */ u(r2, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ht },
              transition: f,
              children: /* @__PURE__ */ u(s2, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ht },
              transition: f,
              children: /* @__PURE__ */ u(o2, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ht },
              transition: Ht
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: $("mono-id min-w-0 flex-1 truncate transition-colors", a2[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: $(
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
const l2 = de.out, af = /-?\d*\.?\d+/g, c2 = "12", u2 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function d2(e) {
  const t = e.match(af);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function f2(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(af, c2);
    return { key: o, d: l, visible: !d2(l) };
  });
}
function Ck({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = u2[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = ve(() => f2(s, a), [s, a]), d = he() ? { duration: 0 } : { duration: Q.settle, ease: l2 };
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
const lf = de.out;
function h2({ value: e }) {
  const t = he() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(De, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    K.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: lf },
      children: e
    },
    e
  ) }) });
}
function Ak({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = F(0), o = V(!1), s = e.length;
  z(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, yt("scan"));
  }, [s]);
  const a = ao(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: $("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(h2, { value: d }),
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
    /* @__PURE__ */ u(K.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(De, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      K.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Q.settle, ease: lf },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(Te, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const m2 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function p2(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Xl(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(m2);
  if (!n) return t;
  for (const i of p2(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function g2(e, t) {
  const n = Xl(e), i = Xl(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function x2(e, t) {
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
function y2(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Ql = 12;
function Mk({ input: e, className: t }) {
  const [n, i] = F(null), [r, o] = F(!1), s = ao(n !== null), a = y2(e), l = a?.before !== void 0 ? g2(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = x2(a.before ?? "", a.after), f = r ? d : d.slice(0, Ql);
  return /* @__PURE__ */ g("div", { className: $("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((m) => m === h ? null : h),
        className: $(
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
          className: $(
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
      !r && d.length > Ql ? /* @__PURE__ */ u(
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
const cf = de.out;
function Pk({ active: e, label: t = "Drop the photo here" }) {
  const n = he() === !0;
  return /* @__PURE__ */ u(De, { initial: !1, children: e ? /* @__PURE__ */ u(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: cf },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function Ek({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = F(0), s = he() === !0;
  return z(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(De, { initial: !1, children: /* @__PURE__ */ u(
    K.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : Q.settle, ease: cf },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function Dk(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  xb as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  K2 as AddPrinterDialog,
  Ak as ApprovalCard,
  $2 as AssistantMarkdown,
  Dw as BlurUpImage,
  I2 as BuildCard,
  pk as BuildFailedBanner,
  Te as Button,
  ck as ChatPanel,
  wk as CollapsibleBanner,
  nw as ConfirmDialog,
  Ek as CyclingPlaceholder,
  Iv as DetentMarks,
  Pk as DropHint,
  Mk as EditChips,
  Y2 as EditPrinterDialog,
  ek as EmptyProject,
  J2 as EmptyShelf,
  G2 as ExportMenu,
  hk as FindingsList,
  Zd as Floating,
  sk as FloatingHeader,
  ik as HardwareList,
  $w as HeaderCell,
  ok as HeaderDivider,
  lk as HeaderIcons,
  ak as HeaderStack,
  ew as HoldToConfirm,
  W as Icon,
  zi as IconButton,
  Ck as IconMorph,
  rf as IsoBox,
  Nk as LiveActivity,
  Vv as LoadingButton,
  X2 as Lockup,
  B2 as MeasurementCard,
  _i as Menu,
  Tk as NewItemsPill,
  Ui as PanelStrip,
  uk as ParamRail,
  hw as ParamSlider,
  H2 as ParamsPanel,
  Q2 as PartCard,
  q2 as PrinterMenu,
  vk as ProgressBar,
  Z2 as ProjectCard,
  dk as RailDisclosure,
  is as SegmentedControl,
  mk as SharpEdges,
  z2 as SizeCard,
  bk as SkeletonSwap,
  O2 as SpecCard,
  tk as Stage,
  xk as StageBuilding,
  Vw as StageColumn,
  nk as StageEmpty,
  gk as StageNotice,
  Sk as TaskSteps,
  td as ToolStepCard,
  jx as ToolStepGroup,
  yk as UpdateCard,
  fk as ValueFlash,
  U2 as VariantPicker,
  _2 as ViewerIsland,
  Ai as adjustable,
  j2 as askedSizes,
  us as bedLine,
  tf as brand,
  x2 as changedLines,
  kb as changedSize,
  Qu as clock,
  yt as cue,
  W2 as currentVariant,
  Qd as decimals,
  g2 as diffDefaults,
  wb as dimensionSource,
  ow as dirtyValues,
  Q as duration,
  de as ease,
  Bn as elapsedLabel,
  Rx as formatBbox,
  F2 as initials,
  nc as isDark,
  Xl as keywordDefaults,
  Dk as photoDescription,
  Xd as rangeFor,
  A2 as readSoundPrefs,
  Qf as readThemeChoice,
  Zu as relativeTime,
  An as rev,
  M2 as setSoundEnabled,
  P2 as setSoundVolume,
  E2 as setThemeChoice,
  rw as sliderRange,
  y2 as sourceEdit,
  V2 as stackLabel,
  D2 as startTheme,
  rn as tidy,
  rk as totalHardware,
  Rv as useAsyncAction,
  ao as useAutoHeight,
  Ew as useBlurUpImage,
  Qw as useCollapsibleBanner,
  Md as useContextMenu,
  R2 as useCopyToClipboard,
  Jv as useHoldToConfirm,
  ic as useIsDark,
  kk as useLiveActivity,
  Yw as useSkeletonSwap,
  Fv as useSliderDetents,
  i2 as useTaskSteps,
  sf as useValueFlash,
  Ve as words
};
