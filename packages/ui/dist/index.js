import * as Ci from "react";
import { useSyncExternalStore as uf, useState as F, useRef as V, useEffect as z, useCallback as ce, createContext as sn, useLayoutEffect as Je, useId as ze, useContext as we, useInsertionEffect as us, useMemo as ye, Children as df, isValidElement as ff, Fragment as ds, createElement as hf, forwardRef as fs, Component as mf } from "react";
import { jsx as u, jsxs as g, Fragment as Y } from "react/jsx-runtime";
import I from "clsx";
import pf from "react-markdown";
import { Vector3 as ne, Mesh as Ge, RingGeometry as gf, MeshBasicMaterial as ot, DoubleSide as Ai, DirectionalLight as xf, HemisphereLight as yf, PlaneGeometry as bf, MeshStandardMaterial as hs, ReplaceStencilOp as _i, NotEqualStencilFunc as vf, Group as Mt, LineSegments as Rt, EdgesGeometry as wr, LineBasicMaterial as Ze, GreaterDepth as wf, BufferGeometry as En, BufferAttribute as Dn, SphereGeometry as ms, Box3 as tn, Quaternion as wo, Frustum as kf, Matrix4 as Nf, IncrementWrapStencilOp as Ui, BackSide as Tf, AlwaysStencilFunc as Sf, DecrementWrapStencilOp as Wi, FrontSide as Cf, BoxGeometry as Af, Scene as Mf, Color as ko, PerspectiveCamera as Pf, Plane as Ef, WebGLRenderer as Df, Raycaster as Rf, Vector2 as Lf, Sphere as Vf } from "three";
import { OrbitControls as Ff } from "three/addons/controls/OrbitControls.js";
import { createPortal as Xl } from "react-dom";
import { GLTFLoader as No } from "three/addons/loaders/GLTFLoader.js";
const Ql = {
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
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Ql, e);
}
const ps = 0.05, Of = 0.05, $f = 1e-3, Bf = 4;
function jf(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + ps);
}
function zf(e, t, n, i) {
  const r = n.attack + n.decay + ps, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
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
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + ps));
}
function Wf(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log($f) / Math.log(e.feedback)));
}
let Hi = null;
function Hf(e) {
  if (Hi)
    return Hi;
  const t = e.createGain();
  t.gain.value = Bf;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Hi = t, t;
}
function To(e, t, n) {
  const i = e.currentTime, r = Hf(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? _f(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? jf(e, o, l, c) : zf(e, o, l, c);
  }
  const a = (Uf(t) + Wf(t.shimmer) + Of) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let _n = null, kr = !0, Nr = 1;
function Zl(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Gf(e) {
  typeof e == "boolean" && (kr = e);
}
function qf(e) {
  Nr = Zl(e, Nr);
}
function Kf() {
  if (_n)
    return _n;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    _n = new e();
  } catch {
    return null;
  }
  return _n;
}
function Yf(e = "chime", t) {
  if (!kr || !If(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Nr * Zl(t?.volume, 1);
  if (n === 0)
    return;
  const i = Kf();
  if (!i)
    return;
  const r = Ql[e];
  if (i.state === "running")
    To(i, r, n);
  else
    try {
      i.resume().then(() => {
        kr && i.state === "running" && To(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Qt = "nurb-sound-enabled", gs = "nurb-sound-volume", So = "nurb-completion-sound", xs = 0.6;
function St(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function di(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function ys(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : xs;
}
function C2() {
  const e = St(So);
  e !== null && (e === "off" && St(Qt) === null && di(Qt, "off"), di(So, null));
  const t = St(Qt) !== "off", n = St(gs), i = n === null ? xs : ys(Number(n));
  return bs(t, i), { enabled: t, volume: i };
}
function A2(e) {
  di(Qt, e ? null : "off"), bs(e, Xf());
}
function M2(e) {
  const t = ys(e);
  di(gs, String(t)), bs(St(Qt) !== "off", t);
}
function Xf() {
  const e = St(gs);
  return e === null ? xs : ys(Number(e));
}
function bs(e, t) {
  try {
    Gf(e), qf(t);
  } catch {
  }
}
function mt(e, t) {
  if (!(typeof window > "u") && St(Qt) !== "off")
    try {
      Yf(e, t);
    } catch {
    }
}
const Tr = "nurb-theme", Jl = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Qf() {
  let e = null;
  try {
    e = localStorage.getItem(Tr);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Sr() {
  const e = Qf(), t = e === "dark" || e === "system" && !!Jl?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function P2(e) {
  try {
    e === "system" ? localStorage.removeItem(Tr) : localStorage.setItem(Tr, e);
  } catch {
  }
  Sr();
}
function E2() {
  Sr(), Jl?.addEventListener("change", Sr);
}
const ec = () => document.documentElement.dataset.theme === "dark", Zf = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, tc = () => uf(Zf, ec, () => !1), X = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, ue = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function D2({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = F("idle"), o = V(null);
  z(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = ce(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = ce(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!Jf(l)) throw new Error("clipboard unavailable");
        mt("success"), t?.(l), s("copied");
      } catch (c) {
        mt("error"), n?.(c), s("error");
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
const vs = sn({});
function Rn(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const th = typeof window < "u", wn = th ? Je : z, Ln = /* @__PURE__ */ sn(null);
function ws(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Lt(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const qe = (e, t, n) => n > t ? t : n < e ? e : n;
function Cr(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Ft = () => {
}, je = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Ft = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Cr(t, n));
}, je = (e, t, n) => {
  if (!e)
    throw new Error(Cr(t, n));
});
const at = {}, ks = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Ns = (e) => typeof e == "object" && e !== null, Ts = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function nc(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const He = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Vn = (...e) => e.reduce((t, n) => (i) => n(t(i))), nn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class fi {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return ws(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Lt(this.subscriptions, t);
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
const Ie = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, $e = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, ic = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Co = /* @__PURE__ */ new Set();
function Mi(e, t, n) {
  e || Co.has(t) || (console.warn(Cr(t, n)), Co.add(t));
}
const nh = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, rc = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, ih = 1e-7, rh = 12;
function sh(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = rc(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > ih && ++a < rh);
  return s;
}
// @__NO_SIDE_EFFECTS__
function Fn(e, t, n, i) {
  if (e === t && n === i)
    return He;
  const r = (o) => sh(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : rc(r(o), t, i);
}
const sc = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Ss = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), oc = /* @__PURE__ */ Fn(0.33, 1.53, 0.69, 0.99), Cs = /* @__PURE__ */ Ss(oc), ac = /* @__PURE__ */ sc(Cs), lc = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * Cs(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), As = (e) => 1 - Math.sin(Math.acos(e)), cc = /* @__PURE__ */ Ss(As), uc = /* @__PURE__ */ sc(As), oh = /* @__PURE__ */ Fn(0.42, 0, 1, 1), ah = /* @__PURE__ */ Fn(0, 0, 0.58, 1), dc = /* @__PURE__ */ Fn(0.42, 0, 0.58, 1), fc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function hc(e, t) {
  return /* @__PURE__ */ fc(e) ? e[nh(0, e.length, t)] : e;
}
const mc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Ao = {
  linear: He,
  easeIn: oh,
  easeInOut: dc,
  easeOut: ah,
  circIn: As,
  circInOut: uc,
  circOut: cc,
  backIn: Cs,
  backInOut: ac,
  backOut: oc,
  anticipate: lc
}, lh = (e) => typeof e == "string", Mo = (e) => {
  if (/* @__PURE__ */ mc(e)) {
    je(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Fn(t, n, i, r);
  } else if (lh(e))
    return je(Ao[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Ao[e];
  return e;
}, Un = [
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
function pc(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Un.reduce((v, S) => (v[S] = ch(o), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: m, postRender: p } = s, x = () => {
    const v = at.useManualTiming, S = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(S - r.timestamp, uh), 1)), r.timestamp = S, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(x));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(x);
  };
  return { schedule: Un.reduce((v, S) => {
    const E = s[S];
    return v[S] = (D, A = !1, C = !1) => (n || y(), E.schedule(D, A, C)), v;
  }, {}), cancel: (v) => {
    for (let S = 0; S < Un.length; S++)
      s[Un[S]].cancel(v);
  }, state: r, steps: s };
}
const { schedule: ie, cancel: lt, state: ge, steps: Gi } = /* @__PURE__ */ pc(typeof requestAnimationFrame < "u" ? requestAnimationFrame : He, !0);
let ni;
function dh() {
  ni = void 0;
}
const Ae = {
  now: () => (ni === void 0 && Ae.set(ge.isProcessing || at.useManualTiming ? ge.timestamp : performance.now()), ni),
  set: (e) => {
    ni = e, queueMicrotask(dh);
  }
}, Zt = (e) => Math.round(e * 1e5) / 1e5, gc = (e) => (t) => typeof t == "string" && t.startsWith(e), xc = /* @__PURE__ */ gc("--"), fh = /* @__PURE__ */ gc("var(--"), Ms = (e) => fh(e) ? hh.test(e.split("/*")[0].trim()) : !1, hh = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Po(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const on = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, kn = {
  ...on,
  transform: (e) => qe(0, 1, e)
}, Wn = {
  ...on,
  default: 1
}, Ps = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function mh(e) {
  return e == null;
}
const ph = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Es = (e, t) => (n) => !!(typeof n == "string" && ph.test(n) && n.startsWith(e) || t && !mh(n) && Object.prototype.hasOwnProperty.call(n, t)), yc = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(Ps);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, gh = (e) => qe(0, 255, e), qi = {
  ...on,
  transform: (e) => Math.round(gh(e))
}, Ct = {
  test: /* @__PURE__ */ Es("rgb", "red"),
  parse: /* @__PURE__ */ yc("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + qi.transform(e) + ", " + qi.transform(t) + ", " + qi.transform(n) + ", " + Zt(kn.transform(i)) + ")"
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
const Ar = {
  test: /* @__PURE__ */ Es("#"),
  parse: xh,
  transform: Ct.transform
}, In = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), it = /* @__PURE__ */ In("deg"), et = /* @__PURE__ */ In("%"), j = /* @__PURE__ */ In("px"), yh = /* @__PURE__ */ In("vh"), bh = /* @__PURE__ */ In("vw"), Eo = {
  ...et,
  parse: (e) => et.parse(e) / 100,
  transform: (e) => et.transform(e * 100)
}, Gt = {
  test: /* @__PURE__ */ Es("hsl", "hue"),
  parse: /* @__PURE__ */ yc("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + et.transform(Zt(t)) + ", " + et.transform(Zt(n)) + ", " + Zt(kn.transform(i)) + ")"
}, xe = {
  test: (e) => Ct.test(e) || Ar.test(e) || Gt.test(e),
  parse: (e) => Ct.test(e) ? Ct.parse(e) : Gt.test(e) ? Gt.parse(e) : Ar.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? Ct.transform(e) : Gt.transform(e),
  getAnimatableNone: (e) => {
    const t = xe.parse(e);
    return t.alpha = 0, xe.transform(t);
  }
}, vh = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, bc = /* @__PURE__ */ new RegExp(Ps.source), vc = /* @__PURE__ */ new RegExp(vh.source, "i");
function wh(e) {
  return isNaN(e) && typeof e == "string" && (bc.test(e) || vc.test(e));
}
const wc = "number", kc = "color", kh = "var", Nh = "var(", Do = "${}", Th = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Sh(e) {
  const t = e.toString();
  return bc.test(t) || vc.test(t);
}
function Nn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Th, (l) => (xe.test(l) ? (i.color.push(o), r.push(kc), n.push(xe.parse(l))) : l.startsWith(Nh) ? (i.var.push(o), r.push(kh), n.push(l)) : (i.number.push(o), r.push(wc), n.push(parseFloat(l))), ++o, Do)).split(Do);
  return { values: n, split: a, indexes: i, types: r };
}
function Ch(e) {
  return Nn(e).values;
}
function Nc({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === wc ? r += Zt(i[o]) : s === kc ? r += xe.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function Ah(e) {
  return Nc(Nn(e));
}
const Mh = (e) => typeof e == "number" ? 0 : xe.test(e) ? xe.getAnimatableNone(e) : e, Ph = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Mh(e);
function Eh(e) {
  const t = Nn(e);
  return Nc(t)(t.values.map((i, r) => Ph(i, t.split[r])));
}
const Be = {
  test: wh,
  parse: Ch,
  createTransformer: Ah,
  getAnimatableNone: Eh
};
function Ki(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Dh({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Ki(l, a, e + 1 / 3), o = Ki(l, a, e), s = Ki(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function hi(e, t) {
  return (n) => n > 0 ? t : e;
}
const oe = (e, t, n) => e + (t - e) * n, Yi = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Rh = [Ar, Ct, Gt], Lh = (e) => Rh.find((t) => t.test(e));
function Ro(e) {
  const t = Lh(e);
  if (!t)
    return Ft(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Gt && (n = Dh(n)), n;
}
const Lo = (e, t) => {
  const n = Ro(e), i = Ro(t);
  if (!n || !i)
    return hi(e, t);
  const r = { ...n };
  return (o) => (r.red = Yi(n.red, i.red, o), r.green = Yi(n.green, i.green, o), r.blue = Yi(n.blue, i.blue, o), r.alpha = oe(n.alpha, i.alpha, o), Ct.transform(r));
}, Mr = /* @__PURE__ */ new Set(["none", "hidden"]);
function Vh(e, t) {
  return Mr.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Fh(e, t) {
  return (n) => oe(e, t, n);
}
function Ds(e) {
  return typeof e == "number" ? Fh : typeof e == "string" ? Ms(e) ? hi : xe.test(e) ? Lo : $h : Array.isArray(e) ? Tc : typeof e == "object" ? xe.test(e) ? Lo : Ih : hi;
}
function Tc(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => Ds(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function Ih(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Ds(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function Oh(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const $h = (e, t) => {
  const n = Be.createTransformer(t), i = Nn(e), r = Nn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Mr.has(e) && !r.values.length || Mr.has(t) && !i.values.length ? Vh(e, t) : Vn(Tc(Oh(i, r), r.values), n) : (Ft(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), hi(e, t));
}, Vo = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Bh(e, t) {
  const n = Vo.exec(e);
  if (!n)
    return;
  const i = Vo.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => Zt(oe(o, s, a)) + r;
}
function Rs(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return oe(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Bh(e, t);
    if (r)
      return r;
  }
  return Ds(e)(e, t);
}
const jh = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ie.update(t, n),
    stop: () => lt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ge.isProcessing ? ge.timestamp : Ae.now()
  };
}, Sc = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Ls = 2e4;
function Vs(e, t = 50, n = Ls, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Cc(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Vs(i), Ls);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ $e(r)
  };
}
const de = {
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
function Pr(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const zh = 12;
function _h(e, t, n) {
  let i = n;
  for (let r = 1; r < zh; r++)
    i = i - e(i) / t(i);
  return i;
}
const Xi = 1e-3;
function Uh({ duration: e = de.duration, bounce: t = de.bounce, velocity: n = de.velocity, mass: i = de.mass }) {
  let r, o;
  Ft(e <= /* @__PURE__ */ Ie(de.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = qe(de.minDamping, de.maxDamping, s), e = qe(de.minDuration, de.maxDuration, /* @__PURE__ */ $e(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, m = Pr(c, s), p = Math.exp(-f);
    return Xi - h / m * p;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, m = s * s * c * c * e, p = Math.exp(-f), x = Pr(c * c, s);
    return (-r(c) + Xi > 0 ? -1 : 1) * ((h - m) * p) / x;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -Xi + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = _h(r, o, a);
  if (e = /* @__PURE__ */ Ie(e), isNaN(l))
    return {
      stiffness: de.stiffness,
      damping: de.damping,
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
const Ac = ["duration", "bounce"], Mc = ["stiffness", "damping", "mass"];
function mi(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Wh(e) {
  let t = {
    velocity: de.velocity,
    stiffness: de.stiffness,
    damping: de.damping,
    mass: de.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!mi(e, Mc) && mi(e, Ac))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * qe(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: de.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = Uh({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: de.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Tn(e = de.visualDuration, t = de.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = Wh({
    ...n,
    velocity: -/* @__PURE__ */ $e(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), m = /* @__PURE__ */ $e(Math.sqrt(s / l)), p = h * m, x = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, y = () => {
    const A = Math.abs(x.delta) < 5;
    x.restSpeed = n.restSpeed || (A ? de.restSpeed.granular : de.restSpeed.default), x.restDelta = n.restDelta || (A ? de.restDelta.granular : de.restDelta.default);
  };
  y();
  let b, N, v;
  if (h < 1) {
    const A = Pr(m, h), C = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      C.A = (x.velocity + p * x.delta) / A, C.sinC = p * C.A + x.delta * A, C.cosC = p * x.delta - C.A * A;
    };
    const P = (k) => {
      k !== C.t && (C.t = k, C.env = Math.exp(-p * k), C.sin = Math.sin(A * k), C.cos = Math.cos(A * k));
    };
    b = (k) => (P(k), x.target - C.env * (C.A * C.sin + x.delta * C.cos)), N = (k) => (P(k), C.env * (C.sinC * C.sin + C.cosC * C.cos));
  } else if (h === 1) {
    b = (C) => x.target - Math.exp(-m * C) * (x.delta + (x.velocity + m * x.delta) * C);
    const A = { C: 0 };
    v = () => {
      A.C = x.velocity + m * x.delta;
    }, N = (C) => Math.exp(-m * C) * (m * A.C * C - x.velocity);
  } else {
    const A = m * Math.sqrt(h * h - 1);
    b = (P) => {
      const k = Math.exp(-p * P), $ = Math.min(A * P, 300);
      return x.target - k * ((x.velocity + p * x.delta) * Math.sinh($) + A * x.delta * Math.cosh($)) / A;
    };
    const C = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      C.P = (x.velocity + p * x.delta) / A, C.sinh = p * C.P - x.delta * A, C.cosh = p * x.delta - C.P * A;
    }, N = (P) => {
      const k = Math.exp(-p * P), $ = Math.min(A * P, 300);
      return k * (C.sinh * Math.sinh($) + C.cosh * Math.cosh($));
    };
  }
  v();
  const S = !mi(n, Mc) && mi(n, Ac), E = f && c || null, D = {
    calculatedDuration: E,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (A, C) => {
      x.target = A[A.length - 1], x.delta = x.target - A[0], x.velocity = S ? 0 : -/* @__PURE__ */ $e(C), n.restSpeed && n.restDelta || y(), D.calculatedDuration = E, o.done = !1, v();
    },
    velocity: (A) => /* @__PURE__ */ Ie(N(A)),
    next: (A) => {
      const C = b(A);
      if (f)
        o.done = A >= c;
      else {
        const P = /* @__PURE__ */ Ie(N(A));
        o.done = Math.abs(P) <= x.restSpeed && Math.abs(x.target - C) <= x.restDelta;
      }
      return o.value = o.done ? x.target : C, o;
    },
    toString: () => {
      const A = Math.min(Vs(D), Ls), C = Sc((P) => D.next(A * P).value, A, 30);
      return A + "ms " + C;
    },
    toTransition: () => {
    }
  };
  return D;
}
Tn.applyToOptions = (e) => {
  const t = Cc(e, 100, Tn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Ie(t.duration), e.type = "keyframes", e;
};
function Er({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, m = (A) => A < a || A > l, p = (A) => a === void 0 ? l : l === void 0 || Math.abs(a - A) < Math.abs(l - A) ? a : l;
  let x = n * t;
  const y = f + x, b = s === void 0 ? y : s(y);
  b !== y && (x = b - f);
  const N = (A) => -x * Math.exp(-A / i), v = (A) => {
    const C = N(A);
    h.done = Math.abs(C) <= c, h.value = h.done ? b : b + C;
  };
  let S, E;
  const D = (A) => {
    m(h.value) && (S = A, E = Tn({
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
  return D(0), {
    calculatedDuration: null,
    next: (A) => {
      let C = !1;
      return !E && S === void 0 && (C = !0, v(A), D(A)), S !== void 0 && A >= S ? E.next(A - S) : (!C && v(A), h);
    }
  };
}
function Hh(e, t, n) {
  const i = [], r = n || at.mix || Rs, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || He : t;
      a = Vn(l, a);
    }
    i.push(a);
  }
  return i;
}
function Pc(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (je(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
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
  return n ? (d) => c(qe(e[0], e[o - 1], d)) : c;
}
function Ec(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ nn(0, t, i);
    e.push(oe(n, 1, r));
  }
}
function Dc(e) {
  const t = [0];
  return Ec(t, e.length - 1), t;
}
function Gh(e, t) {
  return e.map((n) => n * t);
}
function qh(e, t) {
  return e.map(() => t || dc).splice(0, e.length - 1);
}
function qt({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ fc(i) ? i.map(Mo) : Mo(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (at.mix || Rs)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? qe(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = Gh(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Dc(t),
    e
  ), a = Pc(s, t, {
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
  return /* @__PURE__ */ ic(n - e(i), t - i);
}
function Xh(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Yh((i) => e.next(i).value, t, e.next(t).value);
}
const Qh = (e) => e !== null;
function Pi(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(Qh), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Zh = {
  decay: Er,
  inertia: Er,
  tween: qt,
  keyframes: qt,
  spring: Tn
};
function Rc(e) {
  typeof e.type == "string" && (e.type = Zh[e.type]);
}
function Lc(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Ae.now(),
    frameTimestamp: ge.timestamp,
    frameIsProcessing: ge.isProcessing
  };
}
function Vc(e, t, n) {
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
function Jh(e, t) {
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
class Fs {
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
class pi extends Fs {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Ae.now() && this.tick(Ae.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Vc(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Rc(t);
    const { type: n = qt, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || qt;
    process.env.NODE_ENV !== "production" && l !== qt && je(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== qt && typeof a[0] != "number" && (this.mixKeyframes = Vn(em, Rs(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = Vs(c));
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
    let v = this.currentTime, S = i;
    if (f) {
      const C = Math.min(this.currentTime, r) / a;
      let P = Math.floor(C), k = C % 1;
      !k && C >= 1 && (k = 1), k === 1 && P--, P = Math.min(P, f + 1), P % 2 && (h === "reverse" ? (k = 1 - k, m && (k -= m / a)) : h === "mirror" && (S = s)), v = qe(0, 1, k) * a;
    }
    let E;
    N ? (this.delayState.value = d[0], E = this.delayState) : E = S.next(v), o && !N && (E.value = o(E.value));
    let { done: D } = E;
    !N && l !== null && (D = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const A = this.holdTime === null && (this.state === "finished" || this.state === "running" && D);
    return A && p !== Er && (E.value = Pi(d, this.options, y, this.speed)), x && x(E.value), A && this.finish(), E;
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
    return /* @__PURE__ */ $e(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ $e(t);
  }
  get time() {
    return /* @__PURE__ */ $e(this.currentTime);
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
    n && this.driver && this.updateTime(Ae.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ $e(this.currentTime));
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
    this.state = "paused", this.updateTime(Ae.now()), this.holdTime = this.currentTime;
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
  const [i] = n.match(Ps) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = tm.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const im = /\b([a-z-]*)\(.*?\)/gu, Dr = {
  ...Be,
  getAnimatableNone: (e) => {
    const t = e.match(im);
    return t ? t.map(nm).join(" ") : e;
  }
}, Rr = {
  ...Be,
  getAnimatableNone: (e) => {
    const t = Be.parse(e);
    return Be.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Fo = {
  ...on,
  transform: Math.round
}, Lr = {
  rotate: it,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: it,
  rotateX: it,
  rotateY: it,
  rotateZ: it,
  scale: Wn,
  scaleX: Wn,
  scaleY: Wn,
  scaleZ: Wn,
  skew: it,
  skewX: it,
  skewY: it,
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
  originX: Eo,
  originY: Eo,
  originZ: j
}, tt = {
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
  ...Lr,
  zIndex: Fo,
  // SVG
  fillOpacity: kn,
  strokeOpacity: kn,
  numOctaves: Fo
}, rm = {
  ...tt,
  // Color props
  color: xe,
  backgroundColor: xe,
  outlineColor: xe,
  fill: xe,
  stroke: xe,
  // Border props
  borderColor: xe,
  borderTopColor: xe,
  borderRightColor: xe,
  borderBottomColor: xe,
  borderLeftColor: xe,
  filter: Dr,
  WebkitFilter: Dr,
  mask: Rr,
  WebkitMask: Rr
}, Fc = (e) => rm[e], sm = /* @__PURE__ */ new Set([Dr, Rr]);
function Is(e, t) {
  let n = Fc(e);
  return sm.has(n) || (n = Be), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function om(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const At = (e) => e * 180 / Math.PI, Vr = (e) => {
  const t = At(Math.atan2(e[1], e[0]));
  return Fr(t);
}, am = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Vr,
  rotateZ: Vr,
  skewX: (e) => At(Math.atan(e[1])),
  skewY: (e) => At(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Fr = (e) => (e = e % 360, e < 0 && (e += 360), e), Io = Vr, Oo = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), $o = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), lm = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Oo,
  scaleY: $o,
  scale: (e) => (Oo(e) + $o(e)) / 2,
  rotateX: (e) => Fr(At(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Fr(At(Math.atan2(-e[2], e[0]))),
  rotateZ: Io,
  rotate: Io,
  skewX: (e) => At(Math.atan(e[4])),
  skewY: (e) => At(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Ir(e) {
  return e.includes("scale") ? 1 : 0;
}
function Or(e, t) {
  if (!e || e === "none")
    return Ir(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = lm, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = am, r = a;
  }
  if (!r)
    return Ir(t);
  const o = i[t], s = r[1].split(",").map(cm);
  return typeof o == "function" ? o(s) : s[o];
}
const Ic = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Or(n, t);
};
function cm(e) {
  return parseFloat(e.trim());
}
const pt = [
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
], dt = /* @__PURE__ */ new Set([...pt, "pathRotation"]), Bo = (e) => e === on || e === j, um = /* @__PURE__ */ new Set(["x", "y", "z"]), dm = pt.filter((e) => !um.has(e));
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
function jo(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Pt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => jo(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => jo(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => Or(e, "x"),
  y: ({ transform: e }) => Or(e, "y")
};
Pt.translateX = Pt.x;
Pt.translateY = Pt.y;
const Et = /* @__PURE__ */ new Set();
let $r = !1, Br = !1, jr = !1;
function Oc() {
  if (Br) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    Et.forEach((r) => {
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
  Br = !1, $r = !1, Et.forEach((e) => e.complete(jr)), Et.clear();
}
function $c() {
  Et.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Br = !0);
  });
}
function mm() {
  jr = !0, $c(), Oc(), jr = !1;
}
function pm(e, t, n) {
  if (typeof e == "string") {
    if (ks(e) || Ts(e))
      return parseFloat(e);
    if (!Be.test(e) && Be.test(n))
      return Is(t, n);
  }
  return e ?? void 0;
}
class Os {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Et.add(this), $r || ($r = !0, ie.read($c), ie.resolveKeyframes(Oc))) : (this.readKeyframes(), this.complete());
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), Et.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Et.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const $s = (e) => e.startsWith("--");
function Bc(e, t, n) {
  $s(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const gm = {};
function jc(e, t) {
  const n = /* @__PURE__ */ nc(e);
  return () => gm[t] ?? n();
}
const xm = /* @__PURE__ */ jc(() => window.ScrollTimeline !== void 0, "scrollTimeline"), zc = /* @__PURE__ */ jc(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), mn = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, zo = {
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
function _c(e, t) {
  if (e)
    return typeof e == "function" ? zc() ? Sc(e, t) : "ease-out" : /* @__PURE__ */ mc(e) ? mn(e) : Array.isArray(e) ? e.map((n) => _c(n, t) || zo.easeOut) : zo[e];
}
function ym(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = _c(a, r);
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
function Bs(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function bm({ type: e, ...t }) {
  return Bs(e) && zc() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Uc extends Fs {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, je(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = bm(t);
    this.animation = ym(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = Pi(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), Bc(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Vc(this, t, c);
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
    return /* @__PURE__ */ $e(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ $e(t);
  }
  get time() {
    return /* @__PURE__ */ $e(Number(this.animation.currentTime) || 0);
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && xm() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), He) : r(this);
  }
}
const Wc = {
  anticipate: lc,
  backInOut: ac,
  circInOut: uc
};
function vm(e) {
  return e in Wc;
}
function wm(e) {
  typeof e.ease == "string" && vm(e.ease) && (e.ease = Wc[e.ease]);
}
const Qi = 10;
class km extends Uc {
  constructor(t) {
    wm(t), Rc(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    }), l = Math.max(Qi, Ae.now() - this.startTime), c = qe(0, Qi, l - Qi), d = a.sample(l).value, { name: f } = this.options;
    o && f && Bc(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const _o = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(Be.test(e) || e === "0") && // And it contains numbers and/or colors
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
  const o = e[e.length - 1], s = _o(r, t), a = _o(o, t);
  return !s || !a ? (s !== a && Ft(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Nm(e) || (n === "spring" || Bs(n)) && i;
}
function zr(e) {
  e.duration = 0, e.type = "keyframes";
}
const _r = /* @__PURE__ */ new Set([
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
const Uo = /* @__PURE__ */ new Set([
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
]), Am = /* @__PURE__ */ nc(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Mm(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(_r.has(n) || Uo.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return Am() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (_r.has(n) || Uo.has(n) && Cm(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const Pm = 40;
class Em extends Fs {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Ae.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || Os;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = Ae.now();
    let f = !0;
    Tm(t, o, s, a) || (f = !1, (at.instantAnimations || !l) && d?.(Pi(t, i, n)), t[0] = t[t.length - 1], zr(i), i.repeat = 0);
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
    return Wo(this.animations, "duration");
  }
  get iterationDuration() {
    return Wo(this.animations, "iterationDuration");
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
function Wo(e, t) {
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
function Hc(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const Ho = 30, Lm = (e) => !isNaN(parseFloat(e)), gn = {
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
      const r = Ae.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Ae.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Lm(this.current));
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
    return process.env.NODE_ENV !== "production" && Mi(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new fi())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new fi(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    ie.read(() => {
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
    const t = Ae.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Ho)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Ho);
    return /* @__PURE__ */ ic(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function ct(e, t) {
  return new xn(e, t);
}
function Gc(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function js(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Gc(n, e) : n;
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
}, Om = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, $m = (e, { keyframes: t }) => t.length > 2 ? Im : dt.has(e) ? e.startsWith("scale") ? Fm(t[1]) : Vm : Om, Bm = /* @__PURE__ */ new Set([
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
const Ei = (e, t, n, i = {}, r, o) => (s) => {
  const a = js(i, e) || {}, l = a.delay || i.delay || 0;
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
  jm(a) || Object.assign(d, $m(e, d)), d.duration && (d.duration = /* @__PURE__ */ Ie(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Ie(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (zr(d), d.delay === 0 && (f = !0)), (at.instantAnimations || at.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, zr(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = Pi(d.keyframes, a);
    if (h !== void 0) {
      ie.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new pi(d) : new Em(d);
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
function qc(e, t, n = 1) {
  je(n <= Um, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = _m(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return ks(s) ? parseFloat(s) : s;
  }
  return Ms(r) ? qc(r, t, n + 1) : r;
}
function Go(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function zs(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = Go(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = Go(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function Dt(e, t, n) {
  const i = e.getProps();
  return zs(i, t, n !== void 0 ? n : i.custom, e);
}
const _s = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...pt
]), Ur = (e) => Array.isArray(e);
function Wm(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, ct(n));
}
function Hm(e) {
  return Ur(e) ? e[e.length - 1] || 0 : e;
}
function Gm(e, t) {
  const n = Dt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = Hm(o[s]);
    Wm(e, s, a);
  }
}
const be = (e) => !!(e && e.getVelocity);
function qm(e) {
  return !!(be(e) && e.add);
}
function Wr(e, t) {
  const n = e.getValue("willChange");
  if (qm(n))
    return n.add(t);
  if (!n && at.WillChange) {
    const i = new at.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function On(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Km = "framerAppearId", Kc = "data-" + On(Km);
function Yc(e) {
  return e.props[Kc];
}
const Ym = typeof window < "u";
function Xm({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Xc(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Gc(o, l) : l;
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
      ...js(o || {}, p)
    };
    d && (b.skipAnimations = !0);
    const N = x.get();
    if (N !== void 0 && !x.isAnimating() && !Array.isArray(y) && y === N && !b.velocity) {
      ie.update(() => x.set(y));
      continue;
    }
    let v = !1;
    if (Ym && window.MotionHandoffAnimation) {
      const D = Yc(e);
      if (D) {
        const A = window.MotionHandoffAnimation(D, p, ie);
        A !== null && (b.startTime = A, v = !0);
      }
    }
    Wr(e, p);
    const S = c ?? e.shouldReduceMotion;
    x.start(Ei(p, x, y, S && _s.has(p) ? { type: !1 } : b, e, v));
    const E = x.animation;
    E && f.push(E);
  }
  if (s) {
    const p = () => ie.update(() => {
      s && Gm(e, s);
    });
    f.length ? Promise.all(f).then(p) : p();
  }
  return f;
}
function Hr(e, t, n = {}) {
  const i = Dt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Xc(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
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
    l.notify("AnimationStart", t), a.push(Hr(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + Hc(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Zm(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => Hr(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Hr(e, t, n);
  else {
    const r = typeof t == "function" ? Dt(e, t, n.custom) : t;
    i = Promise.all(Xc(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Jm = {
  test: (e) => e === "auto",
  parse: (e) => e
}, ep = (e) => (t) => t.test(e), tp = [on, j, et, it, bh, yh, Jm], qo = (e) => tp.find(ep(e));
function np(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Ts(e) : !0;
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
      e[o] !== r && (e[o] = Is(n, r));
}
class Qc extends Os {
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
      if (typeof f == "string" && (f = f.trim(), Ms(f))) {
        const h = qc(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !_s.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = qo(r), a = qo(o), l = Po(r), c = Po(o);
    if (l !== c && Pt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (Bo(s) && Bo(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else Pt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || np(t[r])) && i.push(r);
    i.length && rp(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return Pt[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Us = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Ws = [];
function sp(e) {
  je(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Zc(e), Ws.unshift(e);
}
function Zc(e) {
  Lt(Ws, e);
}
function op(e) {
  return Ws.find((t) => t.test(e));
}
function Jc(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      ie.update(() => d.set(c));
      continue;
    }
    d.start(Ei(l, d, c, s && _s.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => ie.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function eu(e, t, n, i, r) {
  return Jc((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = ap(l) ?? e.read(t, o, l), je(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = ct(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function ap(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Jt(e) {
  return Ns(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function an(e) {
  return Ns(e) && "ownerSVGElement" in e;
}
const ut = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Hs(e, t, n) {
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
  constructor(t = ie.render) {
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
function Gs(e, { step: t, ...n } = {}) {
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
}, Ko = {};
function up(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Ko[s] || (Ko[s] = (cp[s] || s) + "(")) + ut(a, Lr[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + ut(r, Lr.pathRotation) + ")"), t || "none";
}
const dp = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Zi = (e, t) => ut(e.get(t)?.get(), tt[t]), qs = (e, t, n, i) => {
  let r, o;
  if (dt.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => pt.indexOf(a) - pt.indexOf(l)));
    }
    t.get("transform") || (!Jt(e) && !t.get("transformBox") && qs(e, t, "transformBox", new xn("fill-box")), t.set("transform", new xn("none"), () => {
      e.style.transform = up(t);
    })), o = t.get("transform");
  } else dp.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new xn(""), () => {
    const s = Zi(t, "originX") ?? "50%", a = Zi(t, "originY") ?? "50%", l = Zi(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : $s(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = ut(i.get(), tt[n]);
  };
  return t.set(n, i, r, o);
}, fp = (e) => Jt(e) || an(e), tu = (e, t) => {
  if (dt.has(t))
    return Ic(e, t);
  const n = getComputedStyle(e), i = $s(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, hp = /* @__PURE__ */ Gs(qs, {
  test: fp,
  read: tu
}), mp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, pp = pt.length;
function gp(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < pp; s++) {
    const a = pt[s], l = e[a];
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
      const d = ut(l, tt[a]);
      if (!c) {
        r = !1;
        const f = mp[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${ut(o, tt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Ks(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (dt.has(l)) {
      s = !0;
      continue;
    } else if (xc(l)) {
      r[l] = c;
      continue;
    } else {
      const d = ut(c, tt[l]);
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
const Ys = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function nu(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Ks(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const m of Ys)
    f[m] !== void 0 && (h[m] = f[m], delete f[m]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && bp(f, r, o, s, !1);
}
function vp(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Yo = (e, t, n, i, r = n) => {
  const o = vp(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = On(r));
  const s = tt[n] || tt[r], a = o ? () => {
    e[r] = ut(i.get(), tt[n]);
  } : () => {
    const l = ut(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function wp(e, t, n, i) {
  return ie.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new xn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const kp = (e, t, n, i) => n.startsWith("path") ? wp(e, t, n, i) : n.startsWith("attr") ? Yo(e, t, n, i, iu(n)) : (n in e.style ? qs : Yo)(e, t, n, i), Np = (e, t) => dt.has(t) ? tt[t]?.default || 0 : Ys.includes(t) ? tu(e, t) : (t = iu(t), e.getAttribute(On(t)) ?? e.getAttribute(t) ?? void 0), Tp = /* @__PURE__ */ Gs(kp, {
  test: an,
  read: Np
});
function iu(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function ru({ top: e, left: t, right: n, bottom: i }) {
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
function Ji(e) {
  return e === void 0 || e === 1;
}
function Gr({ scale: e, scaleX: t, scaleY: n }) {
  return !Ji(e) || !Ji(t) || !Ji(n);
}
function Tt(e) {
  return Gr(e) || su(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function su(e) {
  return Xo(e.x) || Xo(e.y);
}
function Xo(e) {
  return e && e !== "0%";
}
function gi(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Qo(e, t, n, i, r) {
  return r !== void 0 && (e = gi(e, r, i)), gi(e, n, i) + t;
}
function qr(e, t = 0, n = 1, i, r) {
  e.min = Qo(e.min, t, n, i, r), e.max = Qo(e.max, t, n, i, r);
}
function ou(e, { x: t, y: n }) {
  qr(e.x, t.translate, t.scale, t.originPoint), qr(e.y, n.translate, n.scale, n.originPoint);
}
const Zo = 0.999999999999, Jo = 1.0000000000001;
function Ap(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (Qe(e.x, -o.scroll.offset.x), Qe(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, ou(e, s)), i && Tt(o.latestValues) && ii(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < Jo && t.x > Zo && (t.x = 1), t.y < Jo && t.y > Zo && (t.y = 1);
}
function Qe(e, t) {
  e.min += t, e.max += t;
}
function ea(e, t, n, i, r = 0.5) {
  const o = oe(e.min, e.max, r);
  qr(e, t, n, o, i);
}
function ta(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function ii(e, t, n) {
  const i = n ?? e;
  ea(e.x, ta(t.x, i.x), t.scaleX, t.scale, t.originX), ea(e.y, ta(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Xs(e, t) {
  return ru(Cp(e.getBoundingClientRect(), t));
}
function Mp(e, t, n) {
  const i = Xs(e, n), { scroll: r } = t;
  return r && (Qe(i.x, r.offset.x), Qe(i.y, r.offset.y)), i;
}
const Pp = {}, Ep = (e) => an(e) ? Tp : hp;
class Dp {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Qc;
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
    return Xs(this.current);
  }
  getProps() {
    return Pp;
  }
}
function Rp(e, t, n, i) {
  if (i)
    return Jc((o) => i.getValue(o, null), t, n, i);
  const r = Ep(e);
  return eu(r, e, t, n, new Dp(r, e));
}
const Lp = /* @__PURE__ */ Gs((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Ns(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Qs } = /* @__PURE__ */ pc(queueMicrotask, !1), We = {
  x: !1,
  y: !1
};
function au() {
  return We.x || We.y;
}
function Vp(e) {
  return e === "x" || e === "y" ? We[e] ? null : (We[e] = !0, () => {
    We[e] = !1;
  }) : We.x || We.y ? null : (We.x = We.y = !0, () => {
    We.x = We.y = !1;
  });
}
function lu(e, t) {
  const n = Hs(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Fp(e) {
  return !(e.pointerType === "touch" || au());
}
function Ip(e, t, n = {}) {
  const [i, r, o] = lu(e, n);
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
const cu = (e, t) => t ? e === t ? !0 : cu(e, t.parentElement) : !1, Zs = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Op = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function $p(e) {
  return Op.has(e.tagName) || e.isContentEditable === !0;
}
const Bp = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function jp(e) {
  return Bp.has(e.tagName) || e.isContentEditable === !0;
}
const ri = /* @__PURE__ */ new WeakSet();
function na(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function er(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const zp = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = na(() => {
    if (ri.has(n))
      return;
    er(n, "down");
    const r = na(() => {
      er(n, "up");
    }), o = () => er(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function ia(e) {
  return Zs(e) && !au();
}
const ra = /* @__PURE__ */ new WeakSet();
function _p(e, t, n = {}) {
  const [i, r, o] = lu(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!ia(a) || ra.has(a))
      return;
    ri.add(l), n.stopPropagation && ra.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (p, x) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", m, d), ri.has(l) && ri.delete(l), ia(p) && typeof c == "function" && c(p, { success: x });
    }, h = (p) => {
      f(p, l === window || l === document || n.useGlobalTarget || cu(l, p.target));
    }, m = (p) => {
      f(p, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", m, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), Jt(a) && (a.addEventListener("focus", (c) => zp(c, r)), !$p(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const si = /* @__PURE__ */ new WeakMap();
let oi;
const uu = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : an(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Up = /* @__PURE__ */ uu("inline", "width", "offsetWidth"), Wp = /* @__PURE__ */ uu("block", "height", "offsetHeight");
function Hp({ target: e, borderBoxSize: t }) {
  si.get(e)?.forEach((n) => {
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
  typeof ResizeObserver > "u" || (oi = new ResizeObserver(Gp));
}
function Kp(e, t) {
  oi || qp();
  const n = Hs(e);
  return n.forEach((i) => {
    let r = si.get(i);
    r || (r = /* @__PURE__ */ new Set(), si.set(i, r)), r.add(t), oi?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = si.get(i);
      r?.delete(t), r?.size || oi?.unobserve(i);
    });
  };
}
const ai = /* @__PURE__ */ new Set();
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
    ai.forEach((t) => t(e));
  }, window.addEventListener("resize", Kt);
}
function Xp(e) {
  return ai.add(e), Kt || Yp(), () => {
    ai.delete(e), !ai.size && typeof Kt == "function" && (window.removeEventListener("resize", Kt), Kt = void 0);
  };
}
function sa(e, t) {
  return typeof e == "function" ? Xp(e) : Kp(e, t);
}
function Qp(e) {
  return an(e) && e.tagName === "svg";
}
function Zp(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = Pc(r, o, s);
  return t ? a(i) : a;
}
const oa = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Yt = () => ({
  x: oa(),
  y: oa()
}), aa = () => ({ min: 0, max: 0 }), pe = () => ({
  x: aa(),
  y: aa()
}), du = /* @__PURE__ */ new WeakMap();
function Di(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Sn(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Js = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], xi = ["initial", ...Js];
function Ri(e) {
  if (Di(e.animate))
    return !0;
  for (let t = 0; t < xi.length; t++)
    if (Sn(e[xi[t]]))
      return !0;
  return !1;
}
function fu(e) {
  return !!(Ri(e) || e.variants);
}
function Jp(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (be(r))
      e.addValue(i, r);
    else if (be(o))
      e.addValue(i, ct(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, ct(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const yi = { current: null }, eo = { current: !1 }, eg = typeof window < "u";
function hu() {
  if (eo.current = !0, !!eg)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => yi.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      yi.current = !1;
}
const la = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let bi = {};
function mu(e) {
  bi = e;
}
function tg() {
  return bi;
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Os, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = Ae.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, ie.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = Ri(n), this.isVariantNode = fu(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const m in h) {
      const p = h[m];
      c[m] !== void 0 && be(p) && p.set(c[m]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, du.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (eo.current || hu(), this.shouldReduceMotion = yi.current), process.env.NODE_ENV !== "production" && Mi(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), lt(this.notifyUpdate), lt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && _r.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Uc({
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
    const i = dt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && ie.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in bi) {
      const n = bi[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : pe();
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
    for (let i = 0; i < la.length; i++) {
      const r = la[i];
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
    return i === void 0 && n !== void 0 && (i = ct(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (ks(i) || Ts(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !Be.test(i) && Be.test(n) && (i = Is(t, n))
    ), this.setBaseTarget(t, be(i) ? i.get() : i)), be(i) ? i.get() : i;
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
      const o = zs(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !be(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new fi()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Qs.render(this.render);
  }
}
class pu extends ng {
  constructor() {
    super(...arguments), this.KeyframeResolver = Qc;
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
    be(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class gt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function gu(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function ca(e, t) {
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
    const n = ca(e, t.target.x), i = ca(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, ig = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = Be.parse(e);
    if (r.length > 5)
      return i;
    const o = Be.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = oe(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Kr = {
  borderRadius: {
    ...ln,
    applyTo: [...Us]
  },
  borderTopLeftRadius: ln,
  borderTopRightRadius: ln,
  borderBottomLeftRadius: ln,
  borderBottomRightRadius: ln,
  boxShadow: ig
};
function xu(e, { layout: t, layoutId: n }) {
  return dt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Kr[e] || e === "opacity");
}
function to(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (be(i[s]) || r && be(r[s]) || xu(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function rg(e) {
  return window.getComputedStyle(e);
}
class sg extends pu {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = gu;
  }
  mount(t) {
    je(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (dt.has(n))
      return this.projection?.isProjecting ? Ir(n) : Ic(t, n);
    {
      const i = rg(t), r = (xc(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Xs(t, n);
  }
  build(t, n, i) {
    Ks(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return to(t, n, i);
  }
}
const yu = /* @__PURE__ */ new Set([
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
]), bu = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function og(e, t, n, i) {
  gu(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(yu.has(r) ? r : On(r), t.attrs[r]);
}
function vu(e, t, n) {
  const i = to(e, t, n);
  for (const r in e)
    if (be(e[r]) || be(t[r])) {
      const o = pt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class ag extends pu {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = pe;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (dt.has(n)) {
      const i = Fc(n);
      return i && i.default || 0;
    }
    if (Ys.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = yu.has(n) ? n : On(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return vu(t, n, i);
  }
  build(t, n, i) {
    nu(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    og(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = bu(t.tagName), super.mount(t);
  }
}
const lg = xi.length;
function wu(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? wu(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < lg; n++) {
    const i = xi[n], r = e.props[i];
    (Sn(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function ku(e, t) {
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
const cg = [...Js].reverse(), ug = Js.length;
function dg(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Zm(e, n, i)));
}
function fg(e) {
  let t = dg(e), n = ua(), i = !0, r = !1;
  const o = (c) => (d, f) => {
    const h = Dt(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: d } = e, f = wu(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, x = 1 / 0;
    for (let b = 0; b < ug; b++) {
      const N = cg[b], v = n[N], S = d[N] !== void 0 ? d[N] : f[N], E = Sn(S), D = N === c ? v.isActive : null;
      D === !1 && (x = b);
      let A = S === f[N] && S !== d[N] && E;
      if (A && (i || r) && e.manuallyAnimateOnMount && (A = !1), v.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && D === null || // If we didn't and don't have any defined prop for this animation type
      !S && !v.prevProp || // Or if the prop doesn't define an animation
      Di(S) || typeof S == "boolean")
        continue;
      if (N === "exit" && v.isActive && D !== !0) {
        v.prevResolvedValues && (p = {
          ...p,
          ...v.prevResolvedValues
        });
        continue;
      }
      const C = hg(v.prevProp, S);
      let P = C || // If we're making this variant active, we want to always make it active
      N === c && v.isActive && !A && E || // If we removed a higher-priority variant (i is in reverse order)
      b > x && E, k = !1;
      const $ = Array.isArray(S) ? S : [S];
      let _ = $.reduce(o(N), {});
      D === !1 && (_ = {});
      const { prevResolvedValues: O = {} } = v, te = {
        ...O,
        ..._
      }, B = (H) => {
        P = !0, m.has(H) && (k = !0, m.delete(H)), v.needsAnimating[H] = !0;
        const L = e.getValue(H);
        L && (L.liveStyle = !1);
      };
      for (const H in te) {
        const L = _[H], G = O[H];
        if (p.hasOwnProperty(H))
          continue;
        let le = !1;
        Ur(L) && Ur(G) ? le = !ku(L, G) || C : le = L !== G, le ? L != null ? B(H) : m.add(H) : L !== void 0 && m.has(H) ? B(H) : v.protectedKeys[H] = !0;
      }
      v.prevProp = S, v.prevResolvedValues = _, v.isActive && (p = { ...p, ..._ }), (i || r) && e.blockInitialAnimation && (P = !1);
      const ae = A && C;
      P && (!ae || k) && h.push(...$.map((H) => {
        const L = { type: N };
        if (typeof H == "string" && (i || r) && !ae && e.manuallyAnimateOnMount && e.parent) {
          const { parent: G } = e, le = Dt(G, H);
          if (G.enteringChildren && le) {
            const { delayChildren: he } = le.transition || {};
            L.delay = Hc(G.enteringChildren, e, he);
          }
        }
        return {
          animation: H,
          options: L
        };
      }));
    }
    if (m.size) {
      const b = {};
      if (typeof d.initial != "boolean") {
        const N = Dt(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        N && N.transition && (b.transition = N.transition);
      }
      m.forEach((N) => {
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
      n = ua(), r = !0;
    }
  };
}
function hg(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !ku(t, e) : !1;
}
function wt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function ua() {
  return {
    animate: wt(!0),
    whileInView: wt(),
    whileHover: wt(),
    whileTap: wt(),
    whileDrag: wt(),
    whileFocus: wt(),
    exit: wt()
  };
}
function Yr(e, t) {
  e.min = t.min, e.max = t.max;
}
function Ue(e, t) {
  Yr(e.x, t.x), Yr(e.y, t.y);
}
function da(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Nu = 1e-4, mg = 1 - Nu, pg = 1 + Nu, Tu = 0.01, gg = 0 - Tu, xg = 0 + Tu;
function Re(e) {
  return e.max - e.min;
}
function yg(e, t, n) {
  return Math.abs(e - t) <= n;
}
function fa(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = oe(t.min, t.max, e.origin), e.scale = Re(n) / Re(t), e.translate = oe(n.min, n.max, e.origin) - e.originPoint, (e.scale >= mg && e.scale <= pg || isNaN(e.scale)) && (e.scale = 1), (e.translate >= gg && e.translate <= xg || isNaN(e.translate)) && (e.translate = 0);
}
function yn(e, t, n, i) {
  fa(e.x, t.x, n.x, i ? i.originX : void 0), fa(e.y, t.y, n.y, i ? i.originY : void 0);
}
function ha(e, t, n, i = 0) {
  const r = i ? oe(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Re(t);
}
function bg(e, t, n, i) {
  ha(e.x, t.x, n.x, i?.x), ha(e.y, t.y, n.y, i?.y);
}
function ma(e, t, n, i = 0) {
  const r = i ? oe(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Re(t);
}
function vi(e, t, n, i) {
  ma(e.x, t.x, n.x, i?.x), ma(e.y, t.y, n.y, i?.y);
}
function pa(e, t, n, i, r) {
  return e -= t, e = gi(e, 1 / n, i), r !== void 0 && (e = gi(e, 1 / r, i)), e;
}
function vg(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (et.test(t) && (t = parseFloat(t), t = oe(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = oe(o.min, o.max, i);
  e === o && (a -= t), e.min = pa(e.min, t, n, a, r), e.max = pa(e.max, t, n, a, r);
}
function ga(e, t, [n, i, r], o, s) {
  vg(e, t[n], t[i], t[r], t.scale, o, s);
}
const wg = ["x", "scaleX", "originX"], kg = ["y", "scaleY", "originY"];
function xa(e, t, n, i) {
  ga(e.x, t, wg, n ? n.x : void 0, i ? i.x : void 0), ga(e.y, t, kg, n ? n.y : void 0, i ? i.y : void 0);
}
function ya(e) {
  return e.translate === 0 && e.scale === 1;
}
function Su(e) {
  return ya(e.x) && ya(e.y);
}
function ba(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Ng(e, t) {
  return ba(e.x, t.x) && ba(e.y, t.y);
}
function va(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Cu(e, t) {
  return va(e.x, t.x) && va(e.y, t.y);
}
function wa(e) {
  return Re(e.x) / Re(e.y);
}
function ka(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Xe(e) {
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
const Sg = Us.length, Na = (e) => typeof e == "string" ? parseFloat(e) : e, Ta = (e) => typeof e == "number" || j.test(e);
function Cg(e, t, n, i, r, o) {
  r ? (e.opacity = oe(0, n.opacity ?? 1, Ag(i)), e.opacityExit = oe(t.opacity ?? 1, 0, Mg(i))) : o && (e.opacity = oe(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < Sg; s++) {
    const a = Us[s];
    let l = Sa(t, a), c = Sa(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Ta(l) === Ta(c) ? (e[a] = Math.max(oe(Na(l), Na(c), i), 0), (et.test(c) || et.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = oe(t.rotate || 0, n.rotate || 0, i));
}
function Sa(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Ag = /* @__PURE__ */ Au(0, 0.5, cc), Mg = /* @__PURE__ */ Au(0.5, 0.95, He);
function Au(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ nn(e, t, i));
}
function Mu(e, t, n) {
  const i = be(e) ? e : ct(e);
  return i.start(Ei("", i, t, n)), i.animation;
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
    ws(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Lt(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Pg), this.isDirty = !1, this.children.forEach(t);
  }
}
function Dg(e, t) {
  const n = Ae.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (lt(i), e(o - t));
  };
  return ie.setup(i, !0), () => lt(i);
}
function li(e) {
  return be(e) ? e.get() : e;
}
class Rg {
  constructor() {
    this.members = [];
  }
  add(t) {
    ws(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Lt(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Lt(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const ci = {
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
}, tr = ["", "X", "Y", "Z"], Lg = 1e3;
let Vg = 0;
function nr(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Pu(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Yc(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ie, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Pu(i);
}
function Eu({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = Vg++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Og), this.nodes.forEach(Ug), this.nodes.forEach(Wg), this.nodes.forEach($g);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Eg());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new fi()), this.eventHandlers.get(s).add(a);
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
        ie.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const m = window.innerWidth;
          m !== f && (f = m, this.root.updateBlockedByResize = !0, d && d(), d = Dg(h, 250), ci.hasAnimatedSinceResize && (ci.hasAnimatedSinceResize = !1, this.nodes.forEach(Ma)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || Yg, { onLayoutAnimationStart: x, onLayoutAnimationComplete: y } = c.getProps(), b = !this.targetLayout || !Cu(this.targetLayout, m), N = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || N || f && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...js(p, "layout"),
            onPlay: x,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(d, N, v.path);
        } else
          f || Ma(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), lt(this.updateProjection);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Pu(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(jg), this.nodes.forEach(Ca);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Aa);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(zg), this.nodes.forEach(_g), this.nodes.forEach(Fg), this.nodes.forEach(Ig)) : this.nodes.forEach(Aa), this.clearAllSnapshots();
      const a = Ae.now();
      ge.delta = qe(0, 1e3 / 60, a - ge.timestamp), ge.timestamp = a, ge.isProcessing = !0, Gi.update.process(ge), Gi.preRender.process(ge), Gi.render.process(ge), ge.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Qs.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Bg), this.sharedNodes.forEach(Gg);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, ie.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      ie.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Re(this.snapshot.measuredBox.x) && !Re(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = pe()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Su(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || Tt(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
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
        return pe();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Qg))) {
        const { scroll: c } = this.root;
        c && (Qe(a.x, c.offset.x), Qe(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = pe();
      if (Ue(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && Ue(a, s), Qe(a.x, d.offset.x), Qe(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || pe();
      Ue(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (Qe(c.x, -f.scroll.offset.x), Qe(c.y, -f.scroll.offset.y)), Tt(f.latestValues) && ii(c, f.latestValues, f.layout?.layoutBox);
      }
      return Tt(this.latestValues) && ii(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = pe();
      Ue(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!Tt(c.latestValues))
          continue;
        let d;
        c.instance && (Gr(c.latestValues) && c.updateSnapshot(), d = pe(), Ue(d, c.measurePageBox())), xa(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return Tt(this.latestValues) && xa(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== ge.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = ge.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = pe(), this.targetWithTransforms = pe()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), bg(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Ue(this.target, this.layout.layoutBox), ou(this.target, this.targetDelta)) : Ue(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Gr(this.parent.latestValues) || su(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = pe(), this.relativeTargetOrigin = pe(), vi(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Ue(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === ge.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      Ue(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      Ap(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = pe());
      const { target: m } = s;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (da(this.prevProjectionDelta.x, this.projectionDelta.x), da(this.prevProjectionDelta.y, this.projectionDelta.y)), yn(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !ka(this.projectionDelta.x, this.prevProjectionDelta.x) || !ka(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      const m = pe(), p = c ? c.source : void 0, x = this.layout ? this.layout.source : void 0, y = p !== x, b = this.getStack(), N = !b || b.members.length <= 1, v = !!(y && !N && this.options.crossfade === !0 && !this.path.some(Kg));
      this.animationProgress = 0;
      let S;
      const E = l?.interpolateProjection(s);
      this.mixTargetDelta = (D) => {
        const A = D / 1e3, C = E?.(A);
        C ? (h.x.translate = C.x, h.x.scale = oe(s.x.scale, 1, A), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = C.y, h.y.scale = oe(s.y.scale, 1, A), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (Pa(h.x, s.x, A), Pa(h.y, s.y, A)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (vi(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), qg(this.relativeTarget, this.relativeTargetOrigin, m, A), S && Ng(this.relativeTarget, S) && (this.isProjectionDirty = !1), S || (S = pe()), Ue(S, this.relativeTarget)), y && (this.animationValues = f, Cg(f, d, this.latestValues, A, v, N)), C && C.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = C.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = A;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (lt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ie.update(() => {
        ci.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = ct(0)), this.motionValue.jump(0, !1), this.currentAnimation = Mu(this.motionValue, [0, 1e3], {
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
        if (this !== s && this.layout && l && Du(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || pe();
          const f = Re(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = Re(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        Ue(a, d), ii(a, c), yn(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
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
      l.z && nr("z", s, c, this.animationValues);
      for (let d = 0; d < tr.length; d++)
        nr(`rotate${tr[d]}`, s, c, this.animationValues), nr(`skew${tr[d]}`, s, c, this.animationValues);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = li(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = li(a?.pointerEvents) || ""), this.hasProjected && !Tt(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = Tg(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: m } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const p in Kr) {
        if (d[p] === void 0)
          continue;
        const { correct: x, applyTo: y, isCSSVariable: b } = Kr[p], N = f === "none" ? d[p] : x(d[p], c);
        if (y) {
          const v = y.length;
          for (let S = 0; S < v; S++)
            s[y[S]] = N;
        } else
          b ? this.options.visualElement.renderState.vars[p] = N : s[p] = N;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? li(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(Ca), this.root.sharedNodes.clear();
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
      Xe((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Re(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Yr(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else Du(r, t.layoutBox, n) && Xe((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = Re(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = Yt();
    yn(s, n, t.layoutBox);
    const a = Yt();
    o ? yn(a, e.applyTransform(i, !0), t.measuredBox) : yn(a, n, t.layoutBox);
    const l = !Su(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const m = e.options.layoutAnchor || void 0, p = pe();
          vi(p, t.layoutBox, f.layoutBox, m);
          const x = pe();
          vi(x, n, h.layoutBox, m), Cu(p, x) || (c = !0), d.options.layoutRoot && (e.relativeTarget = x, e.relativeTargetOrigin = p, e.relativeParent = d);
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
function Og(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function $g(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Bg(e) {
  e.clearSnapshot();
}
function Ca(e) {
  e.clearMeasurements();
}
function jg(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Aa(e) {
  e.isLayoutDirty = !1;
}
function zg(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function _g(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Ma(e) {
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
function Pa(e, t, n) {
  e.translate = oe(t.translate, 0, n), e.scale = oe(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Ea(e, t, n, i) {
  e.min = oe(t.min, n.min, i), e.max = oe(t.max, n.max, i);
}
function qg(e, t, n, i) {
  Ea(e.x, t.x, n.x, i), Ea(e.y, t.y, n.y, i);
}
function Kg(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Yg = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Da = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Ra = Da("applewebkit/") && !Da("chrome/") ? Math.round : He;
function La(e) {
  e.min = Ra(e.min), e.max = Ra(e.max);
}
function Xg(e) {
  La(e.x), La(e.y);
}
function Du(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !yg(wa(t), wa(n), 0.2);
}
function Qg(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Zg = Eu({
  attachResizeListener: (e, t) => Cn(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), ir = {
  current: void 0
}, Ru = Eu({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!ir.current) {
      const e = new Zg({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), ir.current = e;
    }
    return ir.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Li = sn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Va(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Jg(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = Va(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : Va(e[r], null);
        }
      };
  };
}
function e0(...e) {
  return Ci.useCallback(Jg(...e), e);
}
class t0 extends Ci.Component {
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
  const s = ze(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = we(Li), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = e0(a, d);
  return us(() => {
    const { width: h, height: m, top: p, left: x, right: y, bottom: b, direction: N } = l.current;
    if (t || o === !1 || !a.current || !h || !m)
      return;
    const v = N === "rtl", S = n === "left" ? v ? `right: ${y}` : `left: ${x}` : v ? `left: ${x}` : `right: ${y}`, E = i === "bottom" ? `bottom: ${b}` : `top: ${p}`;
    a.current.dataset.motionPopId = s;
    const D = document.createElement("style");
    c && (D.nonce = c);
    const A = r ?? document.head;
    return A.appendChild(D), D.sheet && D.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${S}px !important;
            ${E}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), A.contains(D) && A.removeChild(D);
    };
  }, [t]), u(t0, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : Ci.cloneElement(e, { ref: f }) });
}
const i0 = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = Rn(r0), f = ze(), h = V(n), m = V(i);
  wn(() => {
    h.current = n, m.current = i;
  });
  let p = !0, x = ye(() => (p = !1, {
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
  return o && p && (x = { ...x }), ye(() => {
    d.forEach((y, b) => d.set(b, !1));
  }, [n]), Ci.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(n0, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(Ln.Provider, { value: x, children: e });
};
function r0() {
  return /* @__PURE__ */ new Map();
}
function Lu(e = !0) {
  const t = we(Ln);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = ze();
  z(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = ce(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function s0() {
  return o0(we(Ln));
}
function o0(e) {
  return e === null ? !0 : e.isPresent;
}
const Hn = (e) => e.key || "";
function Fa(e) {
  const t = [];
  return df.forEach(e, (n) => {
    ff(n) && t.push(n);
  }), t;
}
const Me = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = Lu(s), h = ye(() => Fa(e), [e]), m = s && !d ? [] : h.map(Hn), p = V(!0), x = V(h), y = Rn(() => /* @__PURE__ */ new Map()), b = V(/* @__PURE__ */ new Set()), [N, v] = F(h), [S, E] = F(h);
  wn(() => {
    s && !d && !S.length && f?.();
  }, [d, s, S.length, f]), wn(() => {
    p.current = !1, x.current = h;
    for (let C = 0; C < S.length; C++) {
      const P = Hn(S[C]);
      m.includes(P) ? (y.delete(P), b.current.delete(P)) : y.get(P) !== !0 && y.set(P, !1);
    }
  }, [S, m.length, m.join("-")]);
  const D = [];
  if (h !== N) {
    let C = [...h], P = 0;
    for (const k of S) {
      const $ = m.indexOf(Hn(k));
      $ === -1 ? (C.splice(P++, 0, k), D.push(k)) : P = $ + D.length + 1;
    }
    return o === "wait" && D.length && (C = D), E(Fa(C)), v(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && S.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: A } = we(vs);
  return u(Y, { children: S.map((C) => {
    const P = Hn(C), k = s && !d ? !1 : h === S || m.includes(P), $ = () => {
      if (b.current.has(P))
        return;
      if (y.has(P))
        b.current.add(P), y.set(P, !0);
      else
        return;
      let _ = !0;
      y.forEach((O) => {
        O || (_ = !1);
      }), _ && (A?.(), E(x.current), s && f?.(), i && i());
    };
    return u(i0, { isPresent: k, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: k ? void 0 : $, anchorX: a, anchorY: l, children: C }, P);
  }) });
}, Vu = sn({ strict: !1 }), Ia = {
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
let Oa = !1;
function a0() {
  if (Oa)
    return;
  const e = {};
  for (const t in Ia)
    e[t] = {
      isEnabled: (n) => Ia[t].some((i) => !!n[i])
    };
  mu(e), Oa = !0;
}
function Fu() {
  return a0(), tg();
}
function l0(e) {
  const t = Fu();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  mu(t);
}
const Vi = /* @__PURE__ */ sn({});
function c0(e, t) {
  if (Ri(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Sn(n) ? n : void 0,
      animate: Sn(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function u0(e) {
  const { initial: t, animate: n } = c0(e, we(Vi));
  return ye(() => ({ initial: t, animate: n }), [$a(t), $a(n)]);
}
function $a(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const no = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Iu(e, t, n) {
  for (const i in t)
    !be(t[i]) && !xu(i, n) && (e[i] = t[i]);
}
function d0({ transformTemplate: e }, t) {
  return ye(() => {
    const n = no();
    return Ks(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function f0(e, t) {
  const n = e.style || {}, i = {};
  return Iu(i, n, e), Object.assign(i, d0(e, t)), i;
}
function h0(e, t) {
  const n = {}, i = f0(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Ou = () => ({
  ...no(),
  attrs: {}
});
function m0(e, t, n, i) {
  const r = ye(() => {
    const o = Ou();
    return nu(o, t, bu(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    Iu(o, e.style, e), r.style = { ...o, ...r.style };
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
function wi(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || p0.has(e);
}
function g0(e, t) {
  return e.startsWith("on") ? !wi(e) : t?.(e) ?? !wi(e);
}
function x0(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || be(e[o]) || (g0(o, i) || n === !0 && wi(o) || !t && !wi(o) || // If trying to use native HTML drag events, forward drag listeners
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
function io(e) {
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
  const c = (s ?? io(e) ? m0 : h0)(t, i, r, e), d = x0(t, typeof e == "string", o, a), f = e !== ds ? { ...d, ...c, ref: n } : {}, { children: h } = t, m = ye(() => be(h) ? h.get() : h, [h]);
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
    r[h] = li(o[h]);
  let { initial: s, animate: a } = e;
  const l = Ri(e), c = fu(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !Di(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let m = 0; m < h.length; m++) {
      const p = zs(e, h[m]);
      if (p) {
        const { transitionEnd: x, transition: y, ...b } = p;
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
  const i = we(Vi), r = we(Ln), o = () => v0(e, t, i, r);
  return n ? o() : Rn(o);
}, k0 = /* @__PURE__ */ $u({
  scrapeMotionValuesFromProps: to,
  createRenderState: no
}), N0 = /* @__PURE__ */ $u({
  scrapeMotionValuesFromProps: vu,
  createRenderState: Ou
}), T0 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function S0(e, t, n) {
  const i = V(n);
  us(() => {
    i.current = n;
  });
  const r = V(null);
  return ce((o) => {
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
const Bu = sn({});
function Ut(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function C0(e, t, n, i, r, o) {
  const { visualElement: s } = we(Vi), a = we(Vu), l = we(Ln), c = we(Li), d = c.reducedMotion, f = c.skipAnimations, h = V(null), m = V(!1);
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
  const p = h.current, x = we(Bu);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && A0(h.current, n, r, x);
  const y = V(!1);
  us(() => {
    p && y.current && p.update(n, l);
  });
  const b = n[Kc], N = V(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return wn(() => {
    m.current = !0, p && (y.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), N.current && p.animationState && p.animationState.animateChanges());
  }), z(() => {
    p && (!N.current && p.animationState && p.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), N.current = !1), p.enteringChildren = void 0);
  }), p;
}
function A0(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : ju(e.parent)), e.projection.setOptions({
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
function ju(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : ju(e.parent);
}
function rr(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && l0(i);
  const o = n ? n === "svg" : io(e), s = o ? N0 : k0;
  function a(c, d) {
    let f;
    const h = {
      ...we(Li),
      ...c,
      layoutId: M0(c)
    }, { isStatic: m, isValidProp: p } = h, x = u0(c), y = s(c, m);
    if (!m && typeof window < "u") {
      P0(h, i);
      const b = E0(h);
      f = b.MeasureLayout, x.visualElement = C0(e, y, h, r, b.ProjectionNode, o);
    }
    return g(Vi.Provider, { value: x, children: [f && x.visualElement ? u(f, { visualElement: x.visualElement, ...h }) : null, b0(e, c, S0(y, x.visualElement, d), y, m, t, o, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = fs(a);
  return l[T0] = e, l;
}
function M0({ layoutId: e }) {
  const t = we(vs).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function P0(e, t) {
  const n = we(Vu).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Ft(!1, i, "lazy-strict-mode") : je(!1, i, "lazy-strict-mode");
  }
}
function E0(e) {
  const t = Fu(), { drag: n, layout: i } = t;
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
    return rr;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => rr(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && Mi(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, rr(s, void 0, e, t)), n.get(s))
  });
}
const R0 = (e, t) => t.isSVG ?? io(e) ? new ag(t) : new sg(t, {
  allowProjection: e !== ds
});
class L0 extends gt {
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
    Di(t) && (this.unmountControls = t.subscribe(this.node));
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
class F0 extends gt {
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
          const a = Dt(this.node, o, s);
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
function $n(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const O0 = (e) => (t) => Zs(t) && e(t, $n(t));
function bn(e, t, n, i) {
  return Cn(e, t, O0(n), i);
}
const zu = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Ba = (e, t) => Math.abs(e - t);
function $0(e, t) {
  const n = Ba(e.x, t.x), i = Ba(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const ja = /* @__PURE__ */ new Set(["auto", "scroll"]);
class _u {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Gn(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = sr(this.lastMoveEventInfo, this.history), x = this.startEvent !== null, y = $0(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!x && !y)
        return;
      const { point: b } = p, { timestamp: N } = ge;
      this.history.push({ ...b, timestamp: N });
      const { onStart: v, onMove: S } = this.handlers;
      x || (v && v(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), S && S(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, x) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = x, this.lastMoveEventInfo = Gn(x, this.transformPagePoint), ie.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, x) => {
      this.end();
      const { onEnd: y, onSessionEnd: b, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = sr(p.type === "pointercancel" ? this.lastMoveEventInfo : Gn(x, this.transformPagePoint), this.history);
      this.startEvent && y && y(p, v), b && b(p, v);
    }, !Zs(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = $n(t), c = Gn(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = ge;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, sr(c, this.history));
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
      (ja.has(i.overflowX) || ja.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), ie.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), lt(this.updatePoint);
  }
}
function Gn(e, t) {
  return t ? { point: t(e.point) } : e;
}
function za(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function sr({ point: e }, t) {
  return {
    point: e,
    delta: za(e, Uu(t)),
    offset: za(e, B0(t)),
    velocity: j0(t, 0.1)
  };
}
function B0(e) {
  return e[0];
}
function Uu(e) {
  return e[e.length - 1];
}
function j0(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Uu(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Ie(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Ie(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ $e(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function z0(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? oe(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? oe(n, e, i.max) : Math.min(e, n)), e;
}
function _a(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function _0(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: _a(e.x, n, r),
    y: _a(e.y, t, i)
  };
}
function Ua(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function U0(e, t) {
  return {
    x: Ua(e.x, t.x),
    y: Ua(e.y, t.y)
  };
}
function W0(e, t) {
  let n = 0.5;
  const i = Re(e), r = Re(t);
  return r > i ? n = /* @__PURE__ */ nn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ nn(e.min, e.max - r, t.min)), qe(0, 1, n);
}
function H0(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Xr = 0.35;
function G0(e = Xr) {
  return e === !1 ? e = 0 : e === !0 && (e = Xr), {
    x: Wa(e, "left", "right"),
    y: Wa(e, "top", "bottom")
  };
}
function Wa(e, t, n) {
  return {
    min: Ha(e, t),
    max: Ha(e, n)
  };
}
function Ha(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const q0 = /* @__PURE__ */ new WeakMap();
class K0 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = pe(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor($n(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: m, dragPropagation: p, onDragStart: x } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = Vp(m), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Xe((b) => {
        let N = this.getAxisMotionValue(b).get() || 0;
        if (et.test(N)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const S = v.layout.layoutBox[b];
            S && (N = Re(S) * (parseFloat(N) / 100));
          }
        }
        this.originPoint[b] = N;
      }), x && ie.update(() => x(f, h), !1, !0), Wr(this.visualElement, "transform");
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
      this.updateAxis("x", h.point, b), this.updateAxis("y", h.point, b), this.visualElement.render(), y && ie.update(() => y(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new _u(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: zu(this.visualElement),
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
    a && ie.postRender(() => a(i, r));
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
    if (!i || !qn(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = z0(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Ut(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = _0(i.layoutBox, t) : this.constraints = !1, this.elastic = G0(n), r !== this.constraints && !Ut(t) && i && this.constraints && !this.hasMutatedConstraints && Xe((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = H0(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Ut(t))
      return !1;
    const i = t.current;
    je(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = Mp(i, r.root, this.visualElement.getTransformPagePoint());
    let s = U0(r.layout.layoutBox, o);
    if (n) {
      const a = n(Sp(s));
      this.hasMutatedConstraints = !!a, a && (s = ru(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Xe((d) => {
      if (!qn(d, n, this.currentDirection))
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
    return Wr(this.visualElement, t), i.start(Ei(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Xe((t) => this.getAxisMotionValue(t).stop());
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
    Xe((n) => {
      const { drag: i } = this.getProps();
      if (!qn(n, i, this.currentDirection))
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
    if (!Ut(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Xe((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = W0({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Xe((s) => {
      if (!qn(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(oe(l, c, r[s]));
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
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), ie.read(r);
    const a = Cn(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Xe((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Xr, dragMomentum: a = !0 } = t;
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
function Ga(e) {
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
  const i = sa(e, Ga(n)), r = sa(t, Ga(n));
  return () => {
    i(), r();
  };
}
function qn(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function X0(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Q0 extends gt {
  constructor(t) {
    super(t), this.removeGroupControls = He, this.removeListeners = He, this.controls = new K0(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || He;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const or = (e) => (t, n) => {
  e && ie.update(() => e(t, n), !1, !0);
};
class Z0 extends gt {
  constructor() {
    super(...arguments), this.removePointerDownListener = He;
  }
  onPointerDown(t) {
    this.session = new _u(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: zu(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: or(t),
      onStart: or(n),
      onMove: or(i),
      onEnd: (o, s) => {
        delete this.session, r && ie.postRender(() => r(o, s));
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
let ar = !1;
class J0 extends mf {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), ar && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), ci.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), ar = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || ie.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Qs.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    ar = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Wu(e) {
  const [t, n] = Lu(), i = we(vs);
  return u(J0, { ...e, layoutGroup: i, switchLayoutGroup: we(Bu), isPresent: t, safeToRemove: n });
}
const e1 = {
  pan: {
    Feature: Z0
  },
  drag: {
    Feature: Q0,
    ProjectionNode: Ru,
    MeasureLayout: Wu
  }
};
function qa(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && ie.postRender(() => o(t, $n(t)));
}
class t1 extends gt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Ip(t, (n, i) => (qa(this.node, i, "Start"), (r) => qa(this.node, r, "End"))));
  }
  unmount() {
  }
}
class n1 extends gt {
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
function Ka(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && ie.postRender(() => o(t, $n(t)));
}
class i1 extends gt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = _p(t, (r, o) => (Ka(this.node, o, "Start"), (s, { success: a }) => Ka(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Qr = /* @__PURE__ */ new WeakMap(), lr = /* @__PURE__ */ new WeakMap(), r1 = (e) => {
  const t = Qr.get(e.target);
  t && t(e);
}, s1 = (e) => {
  e.forEach(r1);
};
function o1({ root: e, ...t }) {
  const n = e || document;
  lr.has(n) || lr.set(n, {});
  const i = lr.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(s1, { root: e, ...t })), i[r];
}
function a1(e, t, n) {
  const i = o1(t);
  return Qr.set(e, n), i.observe(e), () => {
    Qr.delete(e), i.unobserve(e);
  };
}
const l1 = {
  some: 0,
  all: 1
};
class c1 extends gt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : l1[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = a1(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(u1(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function u1({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const d1 = {
  inView: {
    Feature: c1
  },
  tap: {
    Feature: i1
  },
  focus: {
    Feature: n1
  },
  hover: {
    Feature: t1
  }
}, f1 = {
  layout: {
    ProjectionNode: Ru,
    MeasureLayout: Wu
  }
}, h1 = {
  ...I0,
  ...d1,
  ...e1,
  ...f1
}, m1 = /* @__PURE__ */ D0(h1, R0);
function Hu(e) {
  const t = Rn(() => ct(e)), { isStatic: n } = we(Li);
  if (n) {
    const [, i] = F(e);
    z(() => t.on("change", i), []);
  }
  return t;
}
function Gu(e, t) {
  const n = Hu(t()), i = () => n.set(t());
  return i(), wn(() => {
    const r = () => ie.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), lt(i);
    };
  }), n;
}
function p1(e) {
  gn.current = [], e();
  const t = Gu(gn.current, e);
  return gn.current = void 0, t;
}
function g1(e, t, n, i) {
  if (typeof e == "function")
    return p1(e);
  const o = typeof t == "function" ? t : Zp(t, n, i), s = Array.isArray(e) ? Ya(e, o) : Ya([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function Ya(e, t) {
  const n = Rn(() => []);
  return Gu(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function fe() {
  !eo.current && hu();
  const [e] = F(yi.current);
  return process.env.NODE_ENV !== "production" && Mi(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function ro(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function qu(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && ro(t) ? Hs(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function x1(e, t, n) {
  return e * (t + 1) + n * t;
}
function Xa(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function y1(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Lt(e, r), i--);
  }
}
function b1(e, t, n, i, r, o) {
  y1(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: oe(r, o, i[s]),
      easing: /* @__PURE__ */ hc(n, s)
    });
}
function v1(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function w1(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const k1 = "easeInOut", cr = 20;
function N1(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, f);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, Xa(f, p.at, d, c));
      continue;
    }
    let [x, y, b = {}] = p;
    b.at !== void 0 && (f = Xa(f, b.at, d, c));
    let N = 0;
    const v = (S, E, D, A = 0, C = 0) => {
      const P = T1(S), { delay: k = 0, times: $ = Dc(P), type: _ = t.type || "keyframes", repeat: O, repeatType: te, repeatDelay: B = 0, ...ae } = E;
      let { ease: Q = t.ease || "easeOut", duration: H } = E;
      const L = typeof k == "function" ? k(A, C) : k, G = P.length, le = Bs(_) ? _ : r?.[_ || "keyframes"];
      if (G <= 2 && le) {
        let M = 100;
        if (G === 2 && A1(P)) {
          const K = P[1] - P[0];
          M = Math.abs(K);
        }
        const R = {
          ...t,
          ...ae
        };
        H !== void 0 && (R.duration = /* @__PURE__ */ Ie(H));
        const U = Cc(R, M, le);
        Q = U.ease, H = U.duration;
      }
      H ?? (H = o);
      const he = f + L;
      $.length === 1 && $[0] === 0 && ($[1] = 1);
      const Ne = $.length - P.length;
      if (Ne > 0 && Ec($, Ne), P.length === 1 && P.unshift(null), O && Ft(O < cr, `Sequence segments can't repeat ${O} times — ignoring repeat option. Use a value below ${cr} or apply repeat at the sequence level instead.`), O && O < cr) {
        const M = H > 0 ? B / H : 0;
        H = x1(H, O, B);
        const R = [...P], U = [...$];
        Q = Array.isArray(Q) ? [...Q] : [Q];
        const K = [...Q], re = te === "reverse" || te === "mirror";
        let T = R, Z = K;
        re && (T = [...R].reverse(), te === "reverse" && (Z = [...K].reverse().map((J) => typeof J == "function" ? /* @__PURE__ */ Ss(J) : J)));
        for (let J = 0; J < O; J++) {
          const Te = re && J % 2 === 0, ve = Te ? T : R, Pe = Te ? Z : K, Le = (J + 1) * (1 + M);
          M > 0 && (P.push(P[P.length - 1]), $.push(Le), Q.push("linear")), P.push(...ve);
          for (let me = 0; me < ve.length; me++)
            $.push(U[me] + Le), Q.push(me === 0 ? "linear" : /* @__PURE__ */ hc(Pe, me - 1));
        }
        v1($, O, M);
      }
      const w = he + H;
      b1(D, P, Q, $, he, w), N = Math.max(L + H, N), h = Math.max(w, h);
    };
    if (be(x)) {
      const S = Qa(x, a);
      v(y, b, Za("default", S));
    } else {
      const S = qu(x, y, i, l), E = S.length;
      for (let D = 0; D < E; D++) {
        y = y, b = b;
        const A = S[D], C = Qa(A, a);
        for (const P in y)
          v(y[P], S1(b, P), Za(P, C), D, E);
      }
    }
    d = f, f += N;
  }
  return a.forEach((m, p) => {
    for (const x in m) {
      const y = m[x];
      y.sort(w1);
      const b = [], N = [], v = [];
      for (let A = 0; A < y.length; A++) {
        const { at: C, value: P, easing: k } = y[A];
        b.push(P), N.push(/* @__PURE__ */ nn(0, h, C)), v.push(k || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), b.unshift(b[0]), v.unshift(k1)), N[N.length - 1] !== 1 && (N.push(1), b.push(null)), s.has(p) || s.set(p, {
        keyframes: {},
        transition: {}
      });
      const S = s.get(p);
      S.keyframes[x] = b;
      const { type: E, ...D } = t;
      S.transition[x] = {
        ...D,
        duration: h,
        ease: v,
        times: N,
        ...n
      };
    }
  }), s;
}
function Qa(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Za(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function T1(e) {
  return Array.isArray(e) ? e : [e];
}
function S1(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const C1 = (e) => typeof e == "number", A1 = (e) => e.every(C1);
function M1(e, t) {
  return be(e) || typeof e == "number" || typeof e == "string" && !ro(t);
}
function Ku(e, t, n, i) {
  const r = [];
  if (M1(e, t))
    r.push(Mu(e, ro(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = qu(e, t, i), s = o.length;
    je(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...Rp(l, t, c, du.get(l))) : r.push(...eu(op(l) ?? Lp, l, t, c));
    }
  }
  return r;
}
function P1(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = ct(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return N1(r, t, n, { spring: Tn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...Ku(l, s, a));
  }), i;
}
function E1(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function D1(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), E1(o)) {
      const { onComplete: h, ...m } = s || {};
      typeof h == "function" && (c = h), l = P1(o, { ...d, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = Ku(o, s, { ...d, ...m }, t);
    }
    const f = new Rm(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      Lt(t.animations, f);
    })), f;
  }
  return r;
}
const ur = Object.assign(D1(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: sp,
  removeEffect: Zc
}), q = m1;
function An(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function L2(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Yu(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Bn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Yu(t);
}
function Xu(e, t = Date.now()) {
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
function R1(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function V2(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Ve(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const L1 = typeof window > "u" ? z : Je, V1 = ue.out;
function so(e) {
  const t = V(null), [n, i] = F(0), [r, o] = F(!1), [s, a] = F(e), l = V(e);
  l.current !== e && (l.current = e, s && a(!1)), L1(() => {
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
  const c = fe();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : X.settle, ease: V1 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const F1 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function ki(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function I1({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  z(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: Bn(r) });
}
function Qu({ open: e }) {
  const t = fe() === !0;
  return /* @__PURE__ */ u(
    q.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : X.tick, ease: ue.out },
      children: /* @__PURE__ */ u(W, { name: "chevron-down" })
    }
  );
}
function Zu({ open: e, id: t, className: n, children: i }) {
  const r = so(e);
  return /* @__PURE__ */ u(q.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function O1(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(ki(e, Date.now()))} seconds`;
  const n = ki(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Ju({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  z(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = ze(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(W, { name: F1[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(I1, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Bn(ki(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Qu, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: O1(e) })
        ]
      }
    ),
    /* @__PURE__ */ g(Zu, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function $1(e) {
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
function B1({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = ze();
  z(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + ki(a, Date.now()), 0);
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Qu, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Zu, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(Ju, { step: s }, s.id)) })
  ] });
}
function j1({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: $1(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(B1, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(Ju, { step: n.step }, n.step.id)
  ) });
}
function z1({ findings: e, passed: t }) {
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
      /* @__PURE__ */ u("span", { className: I("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(W, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function _1({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return z(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(Y, { children: Bn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function F2({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? An(e.revision) : null,
    n ? /* @__PURE__ */ u(_1, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Yu(e.elapsed_s) : null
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
      e.steps.length > 0 ? /* @__PURE__ */ u(j1, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(z1, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function Ja(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Mn = Ii(/[A-Za-z]/), oo = Ii(/[\dA-Za-z]/);
function U1(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Xt(e) {
  return e !== null && e < -2;
}
function Oe(e) {
  return e !== null && (e < 0 || e === 32);
}
function rt(e) {
  return e === -2 || e === -1 || e === 32;
}
const Fi = Ii(new RegExp("\\p{P}|\\p{S}", "u")), Vt = Ii(/\s/);
function Ii(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function W1(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Oi = (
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
      return K1;
    if (typeof e == "function")
      return $i(e);
    if (typeof e == "object")
      return Array.isArray(e) ? H1(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        G1(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return q1(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function H1(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Oi(e[n]);
  return $i(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function G1(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return $i(n);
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
function q1(e) {
  return $i(t);
  function t(n) {
    return n && n.type === e;
  }
}
function $i(e) {
  return t;
  function t(n, i, r) {
    return !!(Y1(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function K1() {
  return !0;
}
function Y1(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const ed = [], X1 = !0, vn = !1, Zr = "skip";
function td(e, t, n, i) {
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
  const c = Oi(o), d = r ? 1 : -1;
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
      let N = ed;
      if (a && b && (N = el(a(h, p, m)), N[0] === vn))
        return N;
      if ("children" in h && h.children) {
        const v = (
          /** @type {UnistParent} */
          h
        );
        if (v.children && N[0] !== Zr) {
          let S = (r ? -1 : v.children.length) + d;
          const E = [...p, v];
          for (; S > -1 && S < v.children.length; ) {
            const D = v.children[S], A = f(D, S, E)();
            if (A[0] === vn)
              return A;
            S = typeof A[1] == "number" ? A[1] : S + d;
          }
        }
      }
      if (l && b) {
        const v = el(l(h, p, m));
        if (v[0] === Zr)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === vn || typeof v[1] == "number")
          return v;
      }
      return N;
    }
  }
}
function el(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [X1, e] : e == null ? ed : [e];
}
function Q1(e, t, n) {
  const r = Oi((n || {}).ignore || []), o = Z1(t);
  let s = -1;
  for (; ++s < o.length; )
    td(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Zr;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], m = o[s][0], p = o[s][1];
    let x = 0, y = !1, b = [];
    m.lastIndex = 0;
    let N = m.exec(c.value);
    for (; N; ) {
      const S = N.index, E = {
        index: N.index,
        input: N.input,
        stack: [...d, c]
      };
      let D = p(...N, E);
      if (typeof D == "string" && (D = D.length > 0 ? { type: "text", value: D } : void 0), D === !1)
        m.lastIndex = S + 1;
      else {
        if (x !== S && v({ type: "text", value: c.value.slice(x, S) }), Array.isArray(D))
          for (const A of D) v(A);
        else D && v(D);
        x = S + N[0].length, y = !0;
      }
      if (!m.global)
        break;
      N = m.exec(c.value);
    }
    return y ? (x < c.value.length && v({ type: "text", value: c.value.slice(x) }), h.children.splice(f, 1, ...b)) : b = [c], f + b.length;
    function v(S) {
      const E = b[b.length - 1];
      E && E.type === "text" && S.type === "text" ? E.value += S.value : b.push(S);
    }
  }
}
function Z1(e) {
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
    t.push([J1(r[0]), ex(r[1])]);
  }
  return t;
}
function J1(e) {
  return typeof e == "string" ? new RegExp(W1(e), "g") : e;
}
function ex(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const dr = "phrasing", fr = ["autolink", "link", "image", "label"];
function tx() {
  return {
    transforms: [lx],
    enter: {
      literalAutolink: ix,
      literalAutolinkEmail: hr,
      literalAutolinkHttp: hr,
      literalAutolinkWww: hr
    },
    exit: {
      literalAutolink: ax,
      literalAutolinkEmail: ox,
      literalAutolinkHttp: rx,
      literalAutolinkWww: sx
    }
  };
}
function nx() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: dr,
        notInConstruct: fr
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: dr,
        notInConstruct: fr
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: dr,
        notInConstruct: fr
      }
    ]
  };
}
function ix(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function hr(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function rx(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function sx(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function ox(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function ax(e) {
  this.exit(e);
}
function lx(e) {
  Q1(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, cx],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, ux]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function cx(e, t, n, i, r) {
  let o = "";
  if (!nd(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !dx(n)))
    return !1;
  const s = fx(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function ux(e, t, n, i) {
  return (
    // Not an expected previous character.
    !nd(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function dx(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function fx(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Ja(e, "(");
  let o = Ja(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function nd(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Vt(n) || Fi(n)) && (!t || n !== 47);
}
function jn(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
id.peek = wx;
function hx() {
  this.buffer();
}
function mx(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function px() {
  this.buffer();
}
function gx(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function xx(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = jn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function yx(e) {
  this.exit(e);
}
function bx(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = jn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function vx(e) {
  this.exit(e);
}
function wx() {
  return "[";
}
function id(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function kx() {
  return {
    enter: {
      gfmFootnoteCallString: hx,
      gfmFootnoteCall: mx,
      gfmFootnoteDefinitionLabelString: px,
      gfmFootnoteDefinition: gx
    },
    exit: {
      gfmFootnoteCallString: xx,
      gfmFootnoteCall: yx,
      gfmFootnoteDefinitionLabelString: bx,
      gfmFootnoteDefinition: vx
    }
  };
}
function Nx(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: id },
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
        t ? rd : Tx
      )
    )), c(), l;
  }
}
function Tx(e, t, n) {
  return t === 0 ? e : rd(e, t, n);
}
function rd(e, t, n) {
  return (n ? "" : "    ") + e;
}
const Sx = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
ao.attention = Ex;
ao.peek = Dx;
function Cx() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: Mx },
    exit: { strikethrough: Px }
  };
}
function Ax() {
  return {
    handlers: { delete: ao },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: Sx
      }
    ]
  };
}
function Mx(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Px(e) {
  this.exit(e);
}
function ao(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function Ex() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function Dx() {
  return "~";
}
function Rx(e) {
  return e.length;
}
function Lx(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || Rx, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const x = [], y = [];
    let b = -1;
    for (e[d].length > c && (c = e[d].length); ++b < e[d].length; ) {
      const N = Vx(e[d][b]);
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
      o[f] = tl(i[f]);
  else {
    const x = tl(i);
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
      let S = "", E = "";
      if (n.alignDelimiters !== !1) {
        const D = l[f] - (y[f] || 0), A = o[f];
        if (A === 114)
          S = " ".repeat(D);
        else if (A === 99) {
          const C = D / 2;
          D % 2 ? (S = " ".repeat(C + 0.5), E = " ".repeat(C - 0.5)) : (S = " ".repeat(C), E = S);
        } else
          E = " ".repeat(D);
      }
      n.delimiterStart !== !1 && !f && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || f) && N.push(" "), n.alignDelimiters !== !1 && N.push(S), N.push(v), n.alignDelimiters !== !1 && N.push(E), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || f !== b - 1) && N.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? N.join("").replace(/ +$/, "") : N.join("")
    );
  }
  return p.join(`
`);
}
function Vx(e) {
  return e == null ? "" : String(e);
}
function tl(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function Fx(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    Ix
  );
  return r(), s;
}
function Ix(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function Ox(e, t) {
  return nl(e, t.inConstruct, !0) && !nl(e, t.notInConstruct, !1);
}
function nl(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function il(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && Ox(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function $x(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function Bx(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function jx(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function zx(e, t, n, i) {
  const r = jx(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (Bx(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, _x);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max($x(o, r) + 1, 3)), c = n.enter("codeFenced");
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
function _x(e, t, n) {
  return (n ? "" : "    ") + e;
}
function lo(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Ux(e, t, n, i) {
  const r = lo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function Wx(e) {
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
function Ni(e) {
  if (e === null || Oe(e) || Vt(e))
    return 1;
  if (Fi(e))
    return 2;
}
function Ti(e, t, n) {
  const i = Ni(e), r = Ni(t);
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
sd.peek = Hx;
function sd(e, t, n, i) {
  const r = Wx(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = Ti(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Pn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Ti(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Pn(f));
  const m = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function Hx(e, t, n) {
  return n.options.emphasis || "*";
}
function od(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), td(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const Gx = {};
function co(e, t) {
  const n = Gx, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return ad(e, i, r);
}
function ad(e, t, n) {
  if (qx(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return rl(e.children, t, n);
  }
  return Array.isArray(e) ? rl(e, t, n) : "";
}
function rl(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = ad(e[r], t, n);
  return i.join("");
}
function qx(e) {
  return !!(e && typeof e == "object");
}
function Kx(e, t) {
  let n = !1;
  return od(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, vn;
  }), !!((!e.depth || e.depth < 3) && co(e) && (t.options.setext || n));
}
function Yx(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (Kx(e, n)) {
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
ld.peek = Xx;
function ld(e) {
  return e.value || "";
}
function Xx() {
  return "<";
}
cd.peek = Qx;
function cd(e, t, n, i) {
  const r = lo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function Qx() {
  return "!";
}
ud.peek = Zx;
function ud(e, t, n, i) {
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
function Zx() {
  return "!";
}
dd.peek = Jx;
function dd(e, t, n) {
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
function Jx() {
  return "`";
}
function fd(e, t) {
  const n = co(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
hd.peek = ey;
function hd(e, t, n, i) {
  const r = lo(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (fd(e, n)) {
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
  return fd(e, n) ? "<" : "[";
}
md.peek = ty;
function md(e, t, n, i) {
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
function uo(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function ny(e) {
  const t = uo(e), n = e.options.bulletOther;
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
function pd(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function ry(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? iy(n) : uo(n);
  const a = e.ordered ? s === "." ? ")" : "." : ny(n);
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
  let o = n.bulletCurrent || uo(n);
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
  Oi([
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
gd.peek = dy;
function gd(e, t, n, i) {
  const r = uy(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = Ti(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Pn(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Ti(i.after.charCodeAt(0), f, r);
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
  const i = (pd(n) + (n.options.ruleSpaces ? " " : "")).repeat(hy(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Jr = {
  blockquote: Fx,
  break: il,
  code: zx,
  definition: Ux,
  emphasis: sd,
  hardBreak: il,
  heading: Yx,
  html: ld,
  image: cd,
  imageReference: ud,
  inlineCode: dd,
  link: hd,
  linkReference: md,
  list: ry,
  listItem: oy,
  paragraph: ay,
  root: cy,
  strong: gd,
  text: fy,
  thematicBreak: my
};
function py() {
  return {
    enter: {
      table: gy,
      tableData: sl,
      tableHeader: sl,
      tableRow: yy
    },
    exit: {
      codeText: by,
      table: xy,
      tableData: mr,
      tableHeader: mr,
      tableRow: mr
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
function mr(e) {
  this.exit(e);
}
function sl(e) {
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
    const b = d(m, x, y), N = b[0];
    if (N) {
      let v = m.align ? m.align.length : 0, S = -1;
      if (!v)
        for (; ++S < b.length; )
          b[S].length > v && (v = b[S].length);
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
    return Lx(m, {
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
    const y = Jr.inlineCode(m, p, x);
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
function ky(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Ny(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Ny(e, t) {
  let n = !1;
  return od(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, vn;
  }), !!((!e.depth || e.depth < 3) && co(e) && (t.options.setext || n));
}
function Ty() {
  return {
    exit: {
      taskListCheckValueChecked: ol,
      taskListCheckValueUnchecked: ol,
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
function ol(e) {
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
  if (!t || t.type !== "listItem" || xd(t) !== e)
    return Jr.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Jr.paragraph(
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
  const i = xd(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function xd(e) {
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
    tx(),
    kx(),
    Cx(),
    py(),
    Ty()
  ];
}
function Ey(e) {
  return {
    extensions: [
      nx(),
      Nx(e),
      Ax(),
      wy(e),
      Sy()
    ]
  };
}
function ui(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const al = {}.hasOwnProperty;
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
    const r = (al.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        al.call(r, s) || (r[s] = []);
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
  ui(e, 0, 0, i);
}
const Vy = {
  tokenize: jy,
  partial: !0
}, yd = {
  tokenize: zy,
  partial: !0
}, bd = {
  tokenize: _y,
  partial: !0
}, vd = {
  tokenize: Uy,
  partial: !0
}, Fy = {
  tokenize: Wy,
  partial: !0
}, wd = {
  name: "wwwAutolink",
  tokenize: $y,
  previous: Nd
}, kd = {
  name: "protocolAutolink",
  tokenize: By,
  previous: Td
}, ft = {
  name: "emailAutolink",
  tokenize: Oy,
  previous: Sd
}, nt = {};
function Iy() {
  return {
    text: nt
  };
}
let kt = 48;
for (; kt < 123; )
  nt[kt] = ft, kt++, kt === 58 ? kt = 65 : kt === 91 && (kt = 97);
nt[43] = ft;
nt[45] = ft;
nt[46] = ft;
nt[95] = ft;
nt[72] = [ft, kd];
nt[104] = [ft, kd];
nt[87] = [ft, wd];
nt[119] = [ft, wd];
function Oy(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !es(f) || !Sd.call(i, i.previous) || fo(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return es(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(Fy, d, c)(f) : f === 45 || f === 95 || oo(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && Mn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function $y(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Nd.call(i, i.previous) || fo(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Vy, e.attempt(yd, e.attempt(bd, o), n), n)(s));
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
    return (f === 72 || f === 104) && Td.call(i, i.previous) && !fo(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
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
    return f === null || U1(f) || Oe(f) || Vt(f) || Fi(f) ? n(f) : e.attempt(yd, e.attempt(bd, d), n)(f);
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
    return c === 46 || c === 95 ? e.check(vd, l, a)(c) : c === null || Oe(c) || Vt(c) || c !== 45 && Fi(c) ? l(c) : (o = !0, e.consume(c), s);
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
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(vd, t, o)(s) : s === null || Oe(s) || Vt(s) ? t(s) : (e.consume(s), r);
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
      a === null || Oe(a) || Vt(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Oe(a) || Vt(a) ? t(a) : i(a);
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
    return oo(o) ? n(o) : t(o);
  }
}
function Nd(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Oe(e);
}
function Td(e) {
  return !Mn(e);
}
function Sd(e) {
  return !(e === 47 || es(e));
}
function es(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || oo(e);
}
function fo(e) {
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
function st(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return rt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return rt(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Gy = {
  partial: !0,
  tokenize: qy
};
function qy(e, t, n) {
  return i;
  function i(o) {
    return rt(o) ? st(e, r, "linePrefix")(o) : r(o);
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
      f === null || f === 91 || Oe(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(jn(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return Oe(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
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
      p === null || p === 91 || Oe(p)
    )
      return n(p);
    if (p === 93) {
      e.exit("chunkString");
      const x = e.exit("gfmFootnoteDefinitionLabelString");
      return o = jn(i.sliceSerialize(x)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Oe(p) || (a = !0), s++, e.consume(p), p === 92 ? f : d;
  }
  function f(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), s++, d) : d(p);
  }
  function h(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(o) || r.push(o), st(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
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
  return st(e, r, "gfmFootnoteDefinitionIndent", 5);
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
            m && ui(h, h.length, 0, Hy(m, s.slice(c + 1, l), a)), ui(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), ui(s, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const x = Ni(c);
      if (p === 126)
        return f > 1 ? l(p) : (s.consume(p), f++, m);
      if (f < 2 && !n) return l(p);
      const y = s.exit("strikethroughSequenceTemporary"), b = Ni(p);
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
    let $ = i.events.length - 1;
    for (; $ > -1; ) {
      const {
        type: te
      } = i.events[$][1];
      if (te === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      te === "linePrefix")
        $--;
      else
        break;
    }
    const _ = $ > -1 ? i.events[$][1].type : null, O = _ === "tableHead" || _ === "tableRow" ? D : l;
    return O === D && i.parser.lazy[i.now().line] ? n(k) : O(k);
  }
  function l(k) {
    return e.enter("tableHead"), e.enter("tableRow"), c(k);
  }
  function c(k) {
    return k === 124 || (s = !0, o += 1), d(k);
  }
  function d(k) {
    return k === null ? n(k) : Xt(k) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(k), e.exit("lineEnding"), m) : n(k) : rt(k) ? st(e, d, "whitespace")(k) : (o += 1, s && (s = !1, r += 1), k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(k)));
  }
  function f(k) {
    return k === null || k === 124 || Oe(k) ? (e.exit("data"), d(k)) : (e.consume(k), k === 92 ? h : f);
  }
  function h(k) {
    return k === 92 || k === 124 ? (e.consume(k), f) : f(k);
  }
  function m(k) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(k) : (e.enter("tableDelimiterRow"), s = !1, rt(k) ? st(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(k) : p(k));
  }
  function p(k) {
    return k === 45 || k === 58 ? y(k) : k === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), x) : E(k);
  }
  function x(k) {
    return rt(k) ? st(e, y, "whitespace")(k) : y(k);
  }
  function y(k) {
    return k === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), b) : k === 45 ? (o += 1, b(k)) : k === null || Xt(k) ? S(k) : E(k);
  }
  function b(k) {
    return k === 45 ? (e.enter("tableDelimiterFiller"), N(k)) : E(k);
  }
  function N(k) {
    return k === 45 ? (e.consume(k), N) : k === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(k));
  }
  function v(k) {
    return rt(k) ? st(e, S, "whitespace")(k) : S(k);
  }
  function S(k) {
    return k === 124 ? p(k) : k === null || Xt(k) ? !s || r !== o ? E(k) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(k)) : E(k);
  }
  function E(k) {
    return n(k);
  }
  function D(k) {
    return e.enter("tableRow"), A(k);
  }
  function A(k) {
    return k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), A) : k === null || Xt(k) ? (e.exit("tableRow"), t(k)) : rt(k) ? st(e, A, "whitespace")(k) : (e.enter("data"), C(k));
  }
  function C(k) {
    return k === null || k === 124 || Oe(k) ? (e.exit("data"), A(k)) : (e.consume(k), k === 92 ? P : C);
  }
  function P(k) {
    return k === 92 || k === 124 ? (e.consume(k), C) : C(k);
  }
}
function cb(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new rb();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (ll(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", d, t]])), r = p.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = Kn(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = Kn(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = Kn(h, t, o, r, n, f)) : s[1] !== 0 && (f = Kn(h, t, s, r, n, f)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && ll(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = ob(t.events, n));
  }
  return e;
}
function Kn(e, t, n, i, r, o) {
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
function ll(e, t, n, i, r) {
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
    return Oe(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Xt(l) ? t(l) : rt(l) ? e.check({
      tokenize: hb
    }, t, n)(l) : n(l);
  }
}
function hb(e, t, n) {
  return st(e, i, "whitespace");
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
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: I("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, bb = [gb];
function I2({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: I(t && "md-streaming"), children: /* @__PURE__ */ u(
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
function cl({ children: e }) {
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
        /* @__PURE__ */ u(cl, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(cl, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: Ve(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function kb(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function $2({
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
}, ke = fs(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: c,
      type: a,
      className: I(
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
function Bi({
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
        /* @__PURE__ */ u(W, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const Sb = ue.out;
function ts({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = ze(), s = fe(), a = V([]), [l, c] = F(null), d = e.findIndex((x) => x.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), m = (x) => {
    const y = (x + e.length) % e.length;
    a.current[y]?.focus();
  }, p = (x) => {
    x !== n && (mt("toggle"), i(x));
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
              q.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : X.settle, ease: Sb },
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
function B2(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function j2({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = F(""), [s, a] = F(null), [l, c] = F(""), [d, f] = F(null), [h, m] = F(null), p = e.filter((D) => D.state !== "open"), x = e.find((D) => D.state === "open"), [y, b] = F(x?.id);
  if (x && y !== x.id && (b(x.id), o(""), f(null)), !x) return null;
  const N = s ?? x.unit, v = h === x.id || !!i, S = async (D) => {
    if (!(!t || v)) {
      m(x.id), f(null);
      try {
        await t(x, D);
      } catch (A) {
        f(A instanceof Error ? A.message : String(A));
      } finally {
        m(null);
      }
    }
  }, E = (D) => {
    D.preventDefault(), r.trim() && S({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${Ve(x.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: p.map((D) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Ve(D.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        D.state === "guessed" ? "~" : "",
        D.value_mm,
        " mm"
      ] })
    ] }, D.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: E, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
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
                  "aria-label": `${Ve(x.name)} in ${N === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${x.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: N === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (D) => {
                    o(D.target.value), f(null);
                  },
                  className: I(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(ts, { label: "Unit", options: Cb, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(ts, { label: "Measured with", options: Ab, value: l, onValueChange: c }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(ke, { type: "submit", variant: "accent", size: "md", disabled: v || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(ke, { className: "grow whitespace-nowrap", disabled: v, onClick: () => {
                S({ guess: !0 });
              }, children: [
                "I don't know, use ",
                x.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(ke, { className: "grow whitespace-nowrap", disabled: v, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
function ul(e, t) {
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
    const [x, y] = p.map(([N, v]) => ({ clientX: N * innerWidth, clientY: v * innerHeight }));
    if (m) {
      if (![x, y].every((N) => document.elementFromPoint(N.clientX, N.clientY) === e)) return;
      s = o = null, t.enabled = !1, t.stopMotion(), n();
    }
    const b = ul(x, y);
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
    const p = ul(m[0], m[1]);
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
const dl = new ne(0, 1, 0);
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
    this._quat.setFromUnitVectors(this.object.up, dl), this._quatInverse.copy(this._quat).invert();
    const n = super.update(t);
    return this.free && this.object.up.copy(dl).applyQuaternion(this.object.quaternion), n;
  }
}
const Eb = ue.out;
function ji({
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
  const [m, p] = F(!1), [x, y] = F(""), [b, N] = F(), v = V(null), S = V(null), E = V(null), D = ze(), A = V(f);
  A.current = f, z(() => {
    A.current?.(m), m || y("");
  }, [m]);
  const C = x.trim().toLowerCase(), P = C ? t.filter((k) => typeof k.label == "string" && k.label.toLowerCase().includes(C)) : t;
  return Je(() => {
    if (!m || !l) return;
    const k = E.current?.getBoundingClientRect();
    k && N({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - k.top + 4 } : { top: k.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - k.right } : { left: k.left }
    });
  }, [m, l, n, i]), z(() => {
    if (!m) return;
    const k = (_) => {
      const O = _.target;
      !v.current?.contains(O) && !S.current?.contains(O) && p(!1);
    }, $ = (_) => {
      _.key === "Escape" && (p(!1), E.current?.focus());
    };
    return document.addEventListener("pointerdown", k), document.addEventListener("keydown", $), () => {
      document.removeEventListener("pointerdown", k), document.removeEventListener("keydown", $);
    };
  }, [m]), /* @__PURE__ */ g("div", { ref: v, className: I("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: E,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": m,
        "aria-controls": D,
        disabled: c,
        onClick: (k) => {
          k.preventDefault(), k.stopPropagation(), p(($) => !$);
        },
        onKeyDown: (k) => {
          k.stopPropagation(), k.key === "Escape" && p(!1);
        },
        className: I(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (m ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(m) : /* @__PURE__ */ u(W, { name: "dots" })
      }
    ),
    Pd(
      l,
      /* @__PURE__ */ u(Me, { children: m ? /* @__PURE__ */ g(
        Md,
        {
          id: D,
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
              /* @__PURE__ */ u(W, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: Db,
                  value: x,
                  onChange: (k) => y(k.target.value),
                  onKeyDown: (k) => {
                    k.key === "Enter" && P[0] && (P[0].onSelect(), p(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && P.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              Ad,
              {
                items: P,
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
function Cd() {
  const [e, t] = F(null), [n, i] = F(), r = V(null), o = ze();
  Je(() => {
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
  }, a = Pd(
    !0,
    /* @__PURE__ */ u(Me, { children: e ? /* @__PURE__ */ u(
      Md,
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
  return /* @__PURE__ */ u(Y, { children: e.map((i, r) => /* @__PURE__ */ g(ds, { children: [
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
        className: I(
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
function Md({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = s0();
  return /* @__PURE__ */ u(
    q.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: X.tick, ease: Eb },
      style: n,
      className: i,
      children: r
    }
  );
}
function Db(e) {
  e?.focus({ preventScroll: !0 });
}
function Pd(e, t) {
  return e && typeof document < "u" ? Xl(t, document.body) : t;
}
const Se = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Ed = Object.keys(Se);
function Bt(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), c = Se[e].map((f, h) => f + a * n[h] + l * i[h]), d = Ed.filter((f) => Se[f].some((h, m) => h && h === c[m])).join(" ");
    return { direction: c, label: d, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const Rb = [
  Bt("Front", "rotateY(0deg)", Se.Right, Se.Top),
  Bt("Right", "rotateY(90deg)", Se.Back, Se.Top),
  Bt("Back", "rotateY(180deg)", Se.Left, Se.Top),
  Bt("Left", "rotateY(-90deg)", Se.Front, Se.Top),
  Bt("Top", "rotateX(90deg)", Se.Right, Se.Back),
  Bt("Bottom", "rotateX(-90deg)", Se.Right, Se.Front)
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
            ji,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(W, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              items: [
                ...Ed.map((o) => ({ label: o, onSelect: () => t(Se[o]) })),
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
const Dd = (e, t) => Math.min(e / 5, t / 110);
function Fb(e, t, n) {
  const i = e.diameter / 2, r = Dd(i, n);
  return [-1, 1].map((o) => {
    const s = new ne().setComponent(e.axis, o), a = new Ge(
      new gf(i - r / 2, i + r / 2, 96),
      new ot({
        color: 1517367,
        side: Ai,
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
    const c = t.clone().sub(new ne(...s)), d = Math.abs(c.getComponent(o)), f = c.setComponent(o, 0), h = l / 2, m = Dd(h, i);
    return Math.abs(f.length() - h) > m ? !1 : Math.abs(n.getComponent(o)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= m && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0].param : null;
}
const De = {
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
}, ns = () => ec() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: De.stage, gridMinor: De.gridMinor, gridMajor: De.gridMajor, gridBorder: De.gridBorder }, Ob = { fail: 0.4, warn: 0.38 }, $b = 0.62, fl = 25, Rd = (e, t) => e === "fail" ? t.fail : t.warn;
function Bb() {
  const e = new xf(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new yf(16777215, De.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const Yn = (e, t) => {
  const n = new En();
  return n.setAttribute("position", new Dn(new Float32Array(e), 3)), new Rt(n, t);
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
  ], f = ns(), h = new Mt();
  return h.add(
    Yn(a, new Ze({ color: f.gridMinor })),
    Yn(l, new Ze({ color: f.gridMajor })),
    Yn(d, new Ze({ color: f.gridBorder })),
    Yn(c, new Ze({ color: De.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
const Xn = 1.2;
function zb(e) {
  const t = new Ge(
    new Af(1, Xn, Xn),
    new ot({ color: De.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + Xn * 2, Xn / 2), t;
}
const Ld = (e) => {
  const t = e.getSize(new ne());
  return Math.max(t.x, t.y, t.z) || 10;
};
function Vd(e, t, n) {
  const i = n.getCenter(new ne()), r = Ld(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Fd(e, t, n) {
  const i = Ld(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Id(e, t) {
  return e.updateMatrixWorld(), new kf().setFromProjectionMatrix(
    new Nf().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const _b = /^color-([0-9a-f]{6})-/, Ub = /^piece-\d+-1$/, Wb = /^hardware-(brass|steel|rubber|bulb)$/, ho = (e) => Wb.test(e), en = (e) => e === "context" || ho(e);
function Hb(e) {
  const t = _b.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Gb = 0.4, hl = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function qb(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new Mt();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new hs({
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
    const l = new Ge(s, a);
    for (const h of [].concat(o.material)) h.dispose();
    const [c, d, f] = (o.name || o.parent?.name || "").split("@");
    if (l.name = c, f !== void 0 && (l.userData.piece = { part: d, index: Number(f) }), ho(l.name)) {
      const h = l.name === "hardware-bulb", m = l.name === "hardware-brass" ? n.brass : l.name === "hardware-rubber" ? n.rubber : h ? n.bulb : n.steel;
      a.color.setHex(m), a.roughness = l.name === "hardware-rubber" ? 0.8 : 0.45, h && (a.transparent = !0, a.opacity = 0.45, a.depthWrite = !1, a.emissive.setHex(n.bulb), a.emissiveIntensity = 0.4), l.add(
        new Rt(
          new wr(s, fl),
          new Ze({ color: hl(m), transparent: !0, opacity: is, clippingPlanes: [t] })
        )
      );
      const p = new Ge(
        s,
        new ot({ color: m, transparent: !0, opacity: 0.35, depthFunc: wf, depthWrite: !1, clippingPlanes: [t] })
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
      const m = new Rt(
        new wr(s, fl),
        new Ze({
          color: h !== null ? hl(h) : l.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: is,
          clippingPlanes: [t]
        })
      );
      l.add(m);
    }
    r.add(l);
  }
  return r;
}
const mo = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function Kb(e) {
  return new Set(mo(e).map((t) => t.userData.piece.index)).size;
}
const Yb = 0.06, Xb = 0.25, Qn = 1e-3;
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
const Zb = (e, t) => e.lo[0] < t.hi[0] - Qn && t.lo[0] < e.hi[0] - Qn && e.lo[1] < t.hi[1] - Qn && t.lo[1] < e.hi[1] - Qn, ml = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Od(e, t, n = [0, 0, 1]) {
  const i = mo(e), r = new ne(...n).normalize(), o = new ne().crossVectors(r, Math.abs(r.z) < 0.9 ? new ne(0, 0, 1) : new ne(1, 0, 0)).normalize(), s = [o, new ne().crossVectors(r, o), r], a = Qb(i, s), l = [...a.values()], c = [0, 1, 2].map((x) => Math.min(...l.map((y) => y.lo[x]))), d = [0, 1, 2].map((x) => Math.max(...l.map((y) => y.hi[x]))), f = Yb * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([x, y], [b, N]) => y.lo[2] - N.lo[2] || ml(N) - ml(y) || x - b
  ), m = /* @__PURE__ */ new Map();
  for (const [x, y] of h) {
    let b = 0;
    for (const [N, v] of m) {
      const S = a.get(N);
      Zb(y, S) && (b = Math.max(b, S.hi[2] + v + f - y.lo[2]));
    }
    m.set(x, b);
  }
  const p = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const x of i) {
    const y = x.userData.piece.index, b = a.get(y), N = [0, 1].map((v) => ((b.lo[v] + b.hi[v]) / 2 - p[v]) * Xb);
    x.position.copy(s[0]).multiplyScalar(N[0]).addScaledVector(s[1], N[1]).addScaledVector(r, m.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function pl(e, t, n, i) {
  return t.intersectObjects(po(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const Jb = 5592405, is = 0.35, ev = 1;
function tv(e, t) {
  for (const n of mo(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Jb : 0);
    for (const r of n.children) r.material.opacity = i ? ev : is;
  }
}
const po = (e) => e.children.filter((t) => t.isMesh && !en(t.name) && t.name !== "target");
function nv(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new tn();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new tn();
  for (const s of po(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new ne()), r = new ne(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new wo()) : new wo();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function $d(e) {
  const t = new tn();
  for (const n of po(e)) t.expandByObject(n);
  return t;
}
const gl = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Sf
};
function iv(e, t) {
  const n = new ot({
    ...gl,
    clippingPlanes: [t],
    side: Tf,
    stencilFail: Ui,
    stencilZFail: Ui,
    stencilZPass: Ui
  }), i = new ot({
    ...gl,
    clippingPlanes: [t],
    side: Cf,
    stencilFail: Wi,
    stencilZFail: Wi,
    stencilZPass: Wi
  });
  return [n, i].map((r) => {
    const o = new Ge(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function rv() {
  const e = new Ge(
    new bf(1, 1),
    new hs({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: De.cap,
      metalness: 0,
      roughness: 0.85,
      side: Ai,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: vf,
      stencilFail: _i,
      stencilZFail: _i,
      stencilZPass: _i
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function sv(e, t, n, i) {
  const r = new En();
  r.setAttribute("position", new Dn(new Float32Array(e), 3));
  const o = new ot({
    color: Rd(t, i),
    transparent: !0,
    opacity: Ob[t],
    side: Ai,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new Ge(r, o);
}
function ov(e, t, n) {
  const i = new En();
  i.setAttribute("position", new Dn(new Float32Array(e), 3));
  const r = new Rt(
    new wr(i, 1),
    new Ze({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function av(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new En();
  s.setAttribute("position", new Dn(new Float32Array(o), 3));
  const a = new Mt(), l = new Rt(s, new Ze({ color: r.sharp, clippingPlanes: [i] })), c = new Rt(
    s,
    new Ze({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const d = new Ge(new ms(1, 12, 8), new ot({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function lv(e, t, n, i) {
  const r = new Mt();
  if (e.length === 0) return r;
  const o = new ms(1, 12, 8), s = new ot({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new Ge(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new En();
    c.setAttribute("position", new Dn(new Float32Array([...a, ...l]), 3));
    const d = new Rt(
      c,
      new Ze({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function cv(e, t, n, i) {
  const r = new ot({ color: Rd(t, i), depthTest: !1, depthWrite: !1 }), o = new Ge(new ms(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const uv = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Ce(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), uv(n.material));
  });
}
const rs = 1e6, dv = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, xl = 10, fv = 42, hv = 4e3, yl = Math.PI / 12, bl = 1.8, mv = 2, vl = 0.9, pv = 320, go = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function ss(e, t) {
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
const wl = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, kl = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function gv(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), o = n.unschedule ?? ((m) => cancelAnimationFrame(m)), s = t ? wl(t) : [], a = e ? wl(e) : [];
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
    f = !1, kl(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), kl(s));
  };
}
const xv = (e, t) => !e || !t ? e === t : e.up?.join() === t.up?.join() && e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), yv = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Bd(e, t, n) {
  if (!e.controls) return !1;
  const i = new ne().fromArray(t.position), r = new ne().fromArray(t.target);
  if (!Fd(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.up.set(0, 0, 1), e.controls.free && t.up && e.camera.up.fromArray(t.up).normalize(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new ne()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Id(e.camera, n);
}
function bv(e, t) {
  return !e.controls || !Fd(e.camera.position, e.controls.target, t) ? !1 : Id(e.camera, t);
}
function jt(e, t) {
  e.plate && (e.scene.remove(e.plate), Ce(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? vv(e) : null;
  e.plateSize = n, n && (e.plate = jb(n, e.pitch), e.scene.add(e.plate));
}
function vv(e) {
  if (!e.part) return null;
  const t = new tn().setFromObject(e.part).getSize(new ne()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function pr(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Od(e.part, e.explode, n), e.marks.visible = e.explode === 0, zd(e), jd(e);
}
const wv = 1.1;
function xo(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new ne(), added: 0 };
}
function jd(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, xo(e), e.explode) {
    const t = $d(e.part), n = t.getCenter(new ne()).sub(e.box.getCenter(new ne())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new Vf()).radius / Math.sin(r) * wv, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function Nl(e, t) {
  if (!e.part) return;
  xo(e), e.explode && Od(e.part, 0), e.box = nv(e.part), e.size = e.box.getSize(new ne()).length(), e.quiet = !0, !(e.framed ? bv(e, e.box) : t && Bd(e, t, e.box)) && e.controls && Vd(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function Tl(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Ce(t.group));
}
function kv(e) {
  const t = e.controls;
  if (!t || go()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone(), o = new ne(0, 0, 1), s = performance.now(), a = X.coast * 1e3;
  e.quiet = !0;
  const l = () => {
    e.nudgeRaf = 0;
    const c = Math.min(1, (performance.now() - s) / a);
    c >= 1 && (e.quiet = !1), e.camera.up.copy(r).applyAxisAngle(o, yl * ss(c, ue.out)), e.camera.position.copy(i).applyAxisAngle(o, yl * ss(c, ue.out)).add(n), t.update(), e.render(), c < 1 && (e.nudgeRaf = requestAnimationFrame(l));
  };
  e.nudgeRaf = requestAnimationFrame(l);
}
function os(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Ce(e.purge), e.purge = null);
}
function Nv(e) {
  if (!e.plate || !e.plateSize || go()) return !1;
  const [t, n] = e.plateSize, i = zb(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * ss(a / bl, ue.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - bl - mv;
    if (r.opacity = c <= 0 ? vl : vl * (1 - Math.min(1, c / X.settle)), e.render(), c < X.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    os(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Sl(e, t, n) {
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
    e.plane.constant = rs, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = rs, e.render();
    return;
  }
  e.writers.length || Tv(e);
  const n = $d(e.part), i = t.axis, r = n.min[i], o = n.max[i];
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
function gr(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Ce(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...Fb(r, e.plane, e.size));
    }
    e.render();
  }
}
function un(e, t, n, i, r) {
  for (const a of e.marks.children) Ce(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = sv(a.face, a.severity, e.plane, De);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = $b, d.add(ov(a.face, e.plane, De))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = cv(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      De
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = av(a.line, a.at, s, e.plane, De);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = lv(r, s, e.plane, De);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function Cl(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function zd(e) {
  const t = e.hardware && e.explode === 0;
  for (const n of e.part?.children ?? []) ho(n.name) && (n.visible = t);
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
function Av(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((S) => S !== s), l = t.min.toArray(), c = t.max.toArray(), d = (S) => {
    const E = e.localToWorld(new ne(S[0], S[1], S[2])).project(i);
    return { x: (E.x + 1) / 2 * r, y: (1 - E.y) / 2 * o, z: E.z, world: e.localToWorld(new ne(S[0], S[1], S[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const S of [l, c])
    for (const E of [l, c]) {
      const D = ($) => {
        const _ = [0, 0, 0];
        return _[s] = $[s], _[a[0]] = S[a[0]], _[a[1]] = E[a[1]], _;
      }, A = d(D(l)), C = d(D(c)), P = d(D(l.map(($, _) => ($ + c[_]) / 2)));
      if (P.z > 1) continue;
      const k = n === "z" ? P.x : E === l ? -P.world.distanceTo(i.position) : -1 / 0;
      (!h || k > h.score) && (h = { a: A, b: C, mid: P, score: k });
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
function z2(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: m, explode: p, className: x } = e, [y, b] = F(!1), N = y || !!e.gridfinity, v = V(null), S = V(null), E = V(null), D = V(!1), A = V(null), C = V(null), P = V(e);
  P.current = e;
  const k = V(!1), $ = V([]), _ = V([]), O = V(null), te = e.anchors ?? [], B = e.sizes ?? [], ae = [...te.map((w) => `${w.key}@${w.point.join(",")}`), ...B.map((w) => `${w.key}@${w.axis}`)].join("|");
  Je(() => {
    e.anchors?.length && E.current?.place();
  }, [e.anchors]), z(() => {
    E.current?.render();
  }, [ae]), z(() => {
    const w = S.current;
    if (!w) return;
    const M = new Mf();
    M.background = new ko(ns().stage);
    const R = new Pf(45, 1, 0.1, 1e4);
    R.up.set(0, 0, 1);
    const U = new Mt(), K = new Mt();
    U.add(K), M.add(U);
    for (const ee of Bb()) M.add(ee);
    const re = rv();
    M.add(re);
    const T = {
      renderer: null,
      scene: M,
      camera: R,
      controls: null,
      plane: new Ef(new ne(0, 0, -1), rs),
      root: U,
      rims: new Mt(),
      marks: K,
      cap: re,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      floorGrid: e.floorGrid ?? !0,
      plateSize: null,
      pitch: xl,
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
    E.current = T, w.__nurbViewer = T;
    const Z = document.createElement("canvas");
    Z.addEventListener("webglcontextrestored", (ee) => {
      T.renderer?.getContext().isContextLost() ? ee.stopImmediatePropagation() : T.render();
    });
    try {
      T.renderer = new Df({ canvas: Z, antialias: !0, stencil: !0 });
    } catch {
      w.setAttribute("data-nogl", "");
    }
    const J = T.renderer?.domElement ?? null;
    let Te;
    T.renderer && J && (T.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), T.renderer.localClippingEnabled = !0, J.className = "block h-full w-full", w.appendChild(J), T.controls = new Pb(R, J), Te = Mb(J, T.controls, () => {
      A.current = null;
    }));
    const ve = () => {
      if (T.raf = 0, !T.renderer || !T.controls) return;
      const ee = T.controls.update();
      ee || T.controls.stopMotion(), T.renderer.render(M, R), v.current && Lb(v.current, R), T.place(), ee && T.render();
    };
    T.place = () => {
      const ee = T.part?.children.find((Ee) => Ee.isMesh && !en(Ee.name));
      for (const [Ee, Ke] of (P.current.anchors ?? []).entries()) {
        const se = $.current[Ee];
        if (!se) continue;
        const _e = ee ? ee.localToWorld(new ne(...Ke.point)).project(R) : null;
        if (!_e || _e.z > 1 || T.explode || T.loaded !== T.generation) {
          se.style.visibility = "hidden";
          continue;
        }
        const yt = (_e.x + 1) / 2 * T.lastW, bt = yt > T.lastW - pv;
        se.toggleAttribute("data-flip", bt), se.style.visibility = "visible";
        const vt = (1 - _e.y) / 2 * T.lastH;
        if (Ke.keepVisible) {
          const Ot = yt - (bt ? se.offsetWidth : 0), $t = Math.max(10, Math.min(Ot, T.lastW - se.offsetWidth - 10)), lf = vt + se.offsetHeight + 24 < T.lastH, cf = Ot === $t ? 0 : lf ? 20 : -se.offsetHeight - 10, vo = Math.max(12, Math.min(vt + cf, T.lastH - se.offsetHeight - 10));
          se.style.setProperty("--pin-x", `${Ot - $t}px`), se.style.setProperty("--pin-y", `${vt - vo}px`), se.style.transform = `translate(${$t}px, ${vo}px)`;
        } else
          se.style.transform = `translate(${yt}px, ${vt}px)${bt ? " translateX(-100%)" : ""}`;
      }
      for (const [Ee, Ke] of (P.current.sizes ?? []).entries()) {
        const se = _.current[Ee];
        if (!se) continue;
        const _e = ee && T.localBox && !T.explode ? Av(ee, T.localBox, Ke.axis, R, T.lastW, T.lastH) : null;
        if (!_e) {
          se.style.visibility = "hidden";
          continue;
        }
        se.style.visibility = "visible", se.dataset.dx = String(_e.dir[0]), se.dataset.dy = String(_e.dir[1]), se.dataset.pxMm = String(_e.pxPerMm);
        const [yt, bt] = _e.out, vt = se.offsetWidth / 2, Ot = se.offsetHeight / 2, $t = Cv + Math.min(yt ? vt / Math.abs(yt) : 1 / 0, bt ? Ot / Math.abs(bt) : 1 / 0);
        se.style.transform = `translate(${_e.edge[0] + yt * $t - vt}px, ${_e.edge[1] + bt * $t - Ot}px)`;
      }
    }, T.render = () => {
      !T.renderer || T.raf || (T.raf = requestAnimationFrame(ve));
    };
    const Pe = (ee, Ee) => {
      const Ke = Math.floor(ee), se = Math.floor(Ee);
      !Ke || !se || Ke === T.lastW && se === T.lastH || (T.lastW = Ke, T.lastH = se, T.renderer?.setSize(Ke, se, !1), R.aspect = Ke / se, R.updateProjectionMatrix(), T.render());
    }, Le = new ResizeObserver((ee) => {
      const Ee = ee[ee.length - 1].contentRect;
      Pe(Ee.width, Ee.height);
    });
    Le.observe(w), Pe(w.clientWidth, w.clientHeight);
    const me = () => {
      T.render(), !T.quiet && (T.camTimer && clearTimeout(T.camTimer), T.camTimer = setTimeout(() => {
        const ee = P.current.onCamera;
        !ee || !T.controls || ee({
          position: T.camera.position.toArray(),
          target: T.controls.target.toArray(),
          up: T.camera.up.toArray()
        });
      }, 250));
    };
    T.controls?.addEventListener("change", me);
    const xt = new MutationObserver(() => {
      M.background = new ko(ns().stage), T.plateSize && jt(T, T.plateSize), T.render();
    });
    return xt.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      xt.disconnect(), Le.disconnect(), T.raf && cancelAnimationFrame(T.raf), T.nudgeRaf && cancelAnimationFrame(T.nudgeRaf), T.camTimer && clearTimeout(T.camTimer), T.generation++, T.targetGeneration++, Ce(T.rims), T.controls?.removeEventListener("change", me), Te?.(), T.controls?.dispose(), pn(T), os(T);
      for (const ee of K.children) Ce(ee);
      Tl(T), T.part && Ce(T.part), T.ghost && (T.ghost.geometry.dispose(), T.ghost.material.dispose()), T.plate && Ce(T.plate), Ce(re), T.renderer?.setAnimationLoop(null), T.renderer?.forceContextLoss(), T.renderer?.dispose(), J?.remove(), delete w.__nurbViewer, E.current = null;
    };
  }, []), z(() => {
    const w = E.current;
    if (!w || !w.controls) return;
    const M = ++w.generation;
    Tl(w);
    const R = () => {
      w.part && (w.root.remove(w.part), w.ghost && w.part.remove(w.ghost), Ce(w.part), w.part = null, w.localBox = null);
    };
    if (!t) {
      R(), Ne(w, null), w.pieces = 0, P.current.onPieces?.(0), jt(w, P.current.bed), pn(w), un(w, [], null, null), cn(w, P.current.section);
      return;
    }
    new No().loadAsync(t).then((U) => {
      if (M !== w.generation) {
        Ce(U.scene);
        return;
      }
      const K = qb(U.scene, w.plane, De);
      if (w.loaded = M, w.loadedUrl = t, !K.children.length) {
        R(), Ce(K), pn(w), un(w, [], null, null), cn(w, P.current.section);
        return;
      }
      const re = w.part;
      re && w.ghost && re.remove(w.ghost), w.ghost && K.add(w.ghost), Cl(K, P.current.scenery ?? !0), w.hardware = P.current.hardware ?? !0, w.root.add(K, w.rims), w.part = K, w.localBox = Sv(K), Ne(w, null), w.pieces = Kb(K), Nl(w, P.current.camera), pr(w, P.current.explode ?? 0, P.current.up), P.current.onPieces?.(w.pieces), jt(w, P.current.bed), Sl(w, P.current.purge, k), C.current = P.current.camera ?? null, pn(w), cn(w, P.current.section), gr(w, P.current), un(w, P.current.findings ?? [], P.current.highlight, P.current.sharpEdges, P.current.measure), re && (P.current.instantSwap || go()) ? (w.root.remove(re), Ce(re)) : re && (w.fading = {
        group: re,
        cancel: gv(re, K, {
          seconds: X.settle,
          render: w.render,
          onDone: () => {
            w.fading = null, w.root.remove(re), Ce(re), w.render();
          }
        })
      }), w.render();
    }).catch((U) => {
      M === w.generation && console.warn(`ViewerIsland: could not load ${t}`, U);
    });
  }, [t]);
  const Q = (i ?? [0, 0, 0]).join(",");
  z(() => {
    const w = E.current;
    if (!w || !w.controls) return;
    const M = ++w.targetGeneration;
    if (w.ghost && (w.ghost.parent?.remove(w.ghost), w.ghost.geometry.dispose(), w.ghost.material.dispose(), w.ghost = null), !n) {
      w.render();
      return;
    }
    new No().loadAsync(n).then((R) => {
      if (M !== w.targetGeneration) {
        Ce(R.scene);
        return;
      }
      const U = yv(R.scene);
      if (!U) return;
      U.attributes.normal || U.computeVertexNormals();
      const K = new Ge(
        U,
        new hs({
          color: De.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Ai,
          clippingPlanes: [w.plane]
        })
      );
      K.name = "target";
      const re = Q.split(",").map(Number);
      K.position.set(re[0], re[1], re[2]), w.ghost = K, w.part?.add(K), w.render();
    }).catch(() => {
    });
  }, [n, Q]), Je(() => {
    const w = E.current;
    w && gr(w, P.current);
  }, [t, e.holes, e.activeSize]), Je(() => {
    A.current = null;
  }, [t]), z(() => {
    const w = E.current;
    !w || w.loaded !== w.generation || un(w, r ?? [], o, s, a);
  }, [r, o, s, a]), z(() => {
    const w = E.current;
    w && (Cl(w.part, e.scenery ?? !0), w.render());
  }, [e.scenery]), z(() => {
    const w = E.current;
    w && (w.hardware = e.hardware ?? !0, zd(w), w.render());
  }, [e.hardware]), z(() => {
    const w = E.current;
    w && (w.floorGrid = e.floorGrid ?? !0, w.floorGrid || os(w), jt(w, l), w.render());
  }, [l?.[0], l?.[1], !l, e.floorGrid]), z(() => {
    const w = E.current;
    w?.controls && (w.controls.setFree(!!e.freeOrbit), w.render());
  }, [e.freeOrbit]);
  const H = V(h);
  z(() => {
    const w = E.current, M = H.current;
    H.current = h, !(!w || h === void 0 || h === M) && kv(w);
  }, [h]), z(() => {
    const w = E.current;
    w && Sl(w, m, k);
  }, [m, l?.[0], l?.[1]]), z(() => {
    let w = null;
    const M = () => {
      b(!0), w && clearTimeout(w), w = setTimeout(() => b(!1), hv);
    };
    return window.addEventListener("nurb:gridfinity", M), () => {
      window.removeEventListener("nurb:gridfinity", M), w && clearTimeout(w);
    };
  }, []), z(() => {
    const w = E.current;
    w && (w.pitch = N ? fv : xl, jt(w, P.current.bed), w.render());
  }, [N]);
  const L = (c ?? [0, 0, 1]).join(",");
  z(() => {
    const w = E.current;
    if (!w) return;
    const M = new ne(...L.split(",").map(Number)).normalize();
    w.root.quaternion.setFromUnitVectors(M, new ne(0, 0, 1)), w.root.updateMatrixWorld(!0), w.part && (Nl(w, P.current.camera), pr(w, w.explode, P.current.up), jt(w, P.current.bed), cn(w, P.current.section), gr(w, P.current), un(w, P.current.findings ?? [], P.current.highlight, P.current.sharpEdges, P.current.measure)), w.render();
  }, [L]), z(() => {
    const w = E.current;
    w && cn(w, d);
  }, [d]), z(() => {
    const w = E.current;
    w && pr(w, p ?? 0, P.current.up);
  }, [p]);
  const G = !!e.onPick;
  z(() => {
    const w = E.current;
    w && G && Ne(w, null);
  }, [G]), z(() => {
    const w = E.current;
    if (!w || !w.part || !f || xv(f, C.current)) return;
    C.current = f, w.quiet = !0;
    const M = Bd(w, f, w.box);
    w.quiet = !1, M && w.render();
  }, [f]);
  function le(w) {
    const M = E.current;
    if (!(!M?.controls || !M.part)) {
      if (M.nudgeRaf && cancelAnimationFrame(M.nudgeRaf), M.nudgeRaf = 0, M.quiet = !1, M.controls.stopMotion(), xo(M), w === "home")
        Vd(M.camera, M.controls, M.box);
      else if (typeof w == "string") {
        const R = M.camera.position.clone().sub(M.controls.target).normalize();
        M.camera.up.applyAxisAngle(R, w === "clockwise" ? Math.PI / 2 : -Math.PI / 2), M.controls.update();
      } else {
        const R = M.camera.position.distanceTo(M.controls.target);
        M.box.getCenter(M.controls.target);
        const U = w[0] === 0 && w[1] === 0 ? w[2] : 0;
        M.camera.position.fromArray(w), U && !M.controls.free && (M.camera.position.y = -U * 1e-6), M.camera.position.setLength(R).add(M.controls.target), U && M.controls.free ? M.camera.up.set(0, U, 0) : M.camera.up.set(0, 0, 1), M.controls.update();
      }
      jd(M);
    }
  }
  const he = (w, M) => {
    const R = S.current?.getBoundingClientRect();
    if (!R?.width || !R.height) return null;
    const U = new Rf();
    return U.setFromCamera(
      new Lf((w.clientX - R.left) / R.width * 2 - 1, -((w.clientY - R.top) / R.height) * 2 + 1),
      M.camera
    ), U;
  }, Ne = (w, M, R) => {
    const U = O.current, K = S.current?.getBoundingClientRect();
    U && K && M && R ? (U.textContent = `Open ${Ve(M)}`, U.style.transform = `translate(${R.clientX - K.left + 14}px, ${R.clientY - K.top + 14}px)`, U.style.visibility = "visible") : U && (U.style.visibility = "hidden"), S.current && (S.current.style.cursor = M ? "pointer" : ""), !(M === w.lit || !w.part) && (w.lit = M, tv(w.part, M), w.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: S,
      className: I("relative block h-full w-full", e.onPick && "cursor-crosshair", x),
      onMouseDown: (w) => {
        D.current && w.preventDefault();
      },
      onPointerDown: (w) => {
        D.current = !1;
        const M = w.isPrimary === !1 || E.current?.controls?.enabled === !1;
        A.current = M ? null : [w.clientX, w.clientY];
      },
      onPointerCancel: () => {
        A.current = null;
      },
      onPointerMove: (w) => {
        const M = E.current, { onPiece: R, onPick: U } = P.current;
        if (!M?.part || !M.pieces || !R || U || w.buttons) return;
        const K = he(w, M);
        Ne(M, K ? pl(M.part, K, M.plane, M.cutting) : null, w);
      },
      onPointerLeave: () => {
        const w = E.current;
        w && Ne(w, null);
      },
      onPointerUp: (w) => {
        const M = A.current;
        A.current = null;
        const R = E.current, { onHighlight: U, onPick: K, onPiece: re, holes: T, onRim: Z } = P.current;
        if (!M || !R || !U && !K && !re && !Z || Math.hypot(w.clientX - M[0], w.clientY - M[1]) > 5) return;
        const J = he(w, R);
        if (!J) return;
        if (K) {
          if (R.loaded !== R.generation) return;
          const Pe = (R.part?.children ?? []).filter((ee) => ee.isMesh), Le = (ee) => !R.cutting || R.plane.distanceToPoint(ee.point) >= 0, me = J.intersectObjects(Pe.filter((ee) => !en(ee.name)), !1).find(Le), xt = me ?? J.intersectObjects(Pe.filter((ee) => ee.name === "context" && ee.visible), !1).find(Le);
          if (xt?.face) {
            const ee = xt.object.worldToLocal(xt.point.clone()), Ee = xt.face.normal;
            K({ point: [ee.x, ee.y, ee.z], normal: [Ee.x, Ee.y, Ee.z], on: me ? "part" : "object" });
          }
          return;
        }
        const Te = R.marks.visible ? J.intersectObjects(R.glows, !1).find((Pe) => !R.cutting || R.plane.distanceToPoint(Pe.point) >= 0) : void 0;
        if (Te) {
          U?.(Te.object.userData.finding);
          return;
        }
        const ve = re && R.part ? pl(R.part, J, R.plane, R.cutting) : null;
        if (ve && re) {
          Ne(R, null), re(ve);
          return;
        }
        if (T?.length && Z && R.part && R.loadedUrl === t && R.loaded === R.generation && !R.explode && w.button === 0) {
          const Pe = R.part.children.filter((me) => me.isMesh && me.visible), Le = J.intersectObjects(Pe, !1).find((me) => !R.cutting || R.plane.distanceToPoint(me.point) >= 0);
          if (Le?.face && !en(Le.object.name)) {
            const me = Ib(T, Le.object.worldToLocal(Le.point.clone()), Le.face.normal, R.size);
            if (me) {
              D.current = w.pointerType === "touch", Z(me);
              return;
            }
          }
        }
        U?.(null);
      },
      children: [
        te.map((w, M) => /* @__PURE__ */ u(
          "div",
          {
            ref: (R) => {
              $.current[M] = R;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (R) => R.stopPropagation(),
            onPointerUp: (R) => R.stopPropagation(),
            children: w.node
          },
          w.key
        )),
        B.map((w, M) => /* @__PURE__ */ u(
          "div",
          {
            ref: (R) => {
              _.current[M] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (R) => R.stopPropagation(),
            onPointerUp: (R) => R.stopPropagation(),
            onWheel: (R) => S.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", R.nativeEvent)),
            children: w.node
          },
          w.key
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
          N && e.floorGrid !== !1 && /* @__PURE__ */ u("div", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: "GRID 42.0 MM" }),
          e.viewCube && /* @__PURE__ */ g("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
            "Two-finger pan",
            /* @__PURE__ */ u("br", {}),
            "Pinch to zoom"
          ] }),
          e.viewCube && /* @__PURE__ */ u(Vb, { cube: v, snap: le, free: !!e.freeOrbit })
        ] })
      ]
    }
  );
}
const Mv = ue.out, Pv = { duration: X.settle, ease: Mv }, Ev = { duration: 0 };
function Dv({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = F("idle"), r = V("idle"), o = V(0), s = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = ce(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = ce(() => {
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
function Rv({ still: e }) {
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
      transition: e ? void 0 : { duration: X.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Al({ d: e, extra: t }) {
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
function Lv({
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
  const c = fe(), { status: d, run: f, pending: h } = Dv({ action: r, resetAfter: o }), m = c ? Ev : Pv, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(Rv, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(Al, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(Al, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], x = p.find((y) => y.key === d) ?? p[0];
  return /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u(
      ke,
      {
        variant: s,
        disabled: a,
        "aria-label": x.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (mt("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((y) => /* @__PURE__ */ g(
          q.span,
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
function Vv({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = ye(() => o.map((y) => typeof y == "number" ? { value: y } : y), [o]), l = s ?? (i - n) * 0.045, c = V(t);
  c.current = t;
  const d = ye(() => a.findIndex((y) => dn(y.value) === dn(e)), [a, e]), f = V(d);
  f.current = d;
  const h = V(!1), m = ce(
    (y) => {
      let b = -1, N = l;
      for (let v = 0; v < a.length; v += 1) {
        const S = Math.abs(y - a[v].value);
        S <= N && (N = S, b = v);
      }
      return b >= 0 ? a[b].value : n + Math.round((y - n) / r) * r;
    },
    [l, a, n, r]
  ), p = ce(
    (y) => {
      const b = Number(y.target.value);
      if (!Number.isFinite(b)) return;
      const N = h.current;
      h.current = !1;
      const v = dn(Math.min(i, Math.max(n, N ? b : m(b)))), S = a.findIndex((E) => dn(E.value) === v);
      S >= 0 && S !== f.current && mt("tick"), v !== dn(e) && c.current(v);
    },
    [a, i, n, m, e]
  ), x = ce((y) => {
    (y.key.startsWith("Arrow") || y.key === "PageUp" || y.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: p, onKeyDown: x, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function Fv({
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
const Iv = 9, xr = /* @__PURE__ */ new Set();
function _d(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function Ud(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: _d(e) };
}
function Ov({ name: e, font: t, className: n, children: i }) {
  const r = V(null), [o, s] = F(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return z(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? Ud(e, t) : void 0, children: i });
}
function $v(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || xr.has(t.name) || (xr.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(_d(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => xr.delete(t.name)));
}
function Bv({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = F(!1), [l, c] = F(null), [d, f] = F(""), h = V(null), m = V(null), p = ye(() => n.filter((C) => t.includes(C.name) || C.kind === "installed"), [n, t]), x = ye(() => [...new Set(p.map((C) => C.kind))], [p]), y = p.length >= Iv && x.length > 1, b = d.trim().toLowerCase(), N = p.filter((C) => (!y || !l || C.kind === l) && (!b || C.name.toLowerCase().includes(b))), v = n.find((C) => C.name === i), S = n.length > 0 && !v;
  z(() => $v(p), [p]), z(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), m.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const C = (P) => {
      h.current?.contains(P.target) || a(!1);
    };
    return document.addEventListener("pointerdown", C), () => document.removeEventListener("pointerdown", C);
  }, [s]);
  const E = (C) => r.trim() || C, D = (C) => {
    C.error || (o(C.name), a(!1), h.current?.querySelector("button")?.focus());
  }, A = (C) => {
    const P = [...m.current?.querySelectorAll('[role="option"]') ?? []], k = P.indexOf(document.activeElement);
    if (C.key === "ArrowDown" || C.key === "ArrowUp") {
      C.preventDefault();
      const $ = C.key === "ArrowDown" ? Math.min(k + 1, P.length - 1) : Math.max(k - 1, 0);
      P[$]?.focus();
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
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: Ud(S ? "Standard" : i, v), children: E(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: S ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(W, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: A, children: [
      y ? /* @__PURE__ */ u(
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
      y ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...x].map((C) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === C,
          onClick: () => c(C),
          className: I(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === C ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: C ? C[0].toUpperCase() + C.slice(1) : "All"
        },
        C ?? "all"
      )) }) : null,
      /* @__PURE__ */ g("div", { ref: m, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((C, P) => {
          const k = C.name === i, $ = C.kind === "installed" && N[P - 1]?.kind !== "installed" && P > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            $ ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ g(
              "div",
              {
                role: "option",
                "aria-selected": k,
                "aria-disabled": C.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => D(C),
                onKeyDown: (_) => {
                  (_.key === "Enter" || _.key === " ") && (_.preventDefault(), D(C));
                },
                className: I(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  C.error ? "cursor-default" : "cursor-pointer",
                  k ? "bg-raised" : !C.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(Ov, { name: C.name, font: C, className: I("truncate text-xl leading-8", C.error ? "text-muted" : "text-ink"), children: E(C.name) }),
                    /* @__PURE__ */ u("span", { className: I("text-xs leading-4", k ? "font-medium text-ink-soft" : "text-muted"), children: C.error ? `${C.name} · can't be used: ${C.error}` : C.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: k ? /* @__PURE__ */ u(W, { name: "check" }) : null })
                ]
              }
            )
          ] }, C.name);
        })
      ] })
    ] }) : null
  ] });
}
const Wd = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", yo = 12;
function jv(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !Wd.includes(i)) ? null : zn(n).every((i) => _v(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const zv = (e) => e.map((t) => t.join("")).join("/");
function zn(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function _v(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function Hd(e, t) {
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
function Uv(e, t) {
  return zn(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function Wv(e, t) {
  const n = Hd(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function bo(e, t) {
  const n = new Set(e.flat()), i = [...Wd].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function Hv(e, t) {
  const n = zn(e).find((o) => o.name === t);
  if (!n) return e;
  const i = bo(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function Gv(e, t) {
  const n = e[0].length;
  if (t < 1 || t > yo) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = bo(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function qv(e, t) {
  const n = e.length;
  if (t < 1 || t > yo) return null;
  if (t <= n) return e.slice(0, t);
  const i = bo(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const Kv = 256, Yv = 220, Ye = 4;
function Xv({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = ye(() => jv(t), [t]), [l, c] = F(null), d = V(null), f = V(null);
  if (z(() => c(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: e.name.replace(/_/g, " ") }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, m = a.length, [p, x] = r && r[0] > 0 && r[1] > 0 ? r : [h, m], y = Math.min(Kv / p, Yv / x), b = Math.round(p * y), N = Math.round(x * y), v = (b - Ye) / h, S = (N - Ye) / m, E = zn(a), D = l ? Hd(a, l) : null, A = D ? Uv(a, D) : [], C = A.length > 1, P = A.length === 1 && A[0].cols * A[0].rows > 1 ? A[0] : null, k = (L) => A.some((G) => G.name === L), $ = (L) => {
    const G = o?.[L];
    return G ? `${Math.round(G[0])} × ${Math.round(G[1])}` : null;
  }, _ = A.length === 1 ? $(A[0].name) : null, O = (L) => {
    if (!L) return;
    c(null);
    const G = zv(L);
    G !== t && s(G);
  }, te = (L) => {
    const G = f.current.getBoundingClientRect(), le = Math.min(h - 1, Math.max(0, Math.floor((L.clientX - G.left - Ye / 2) / v))), he = Math.min(m - 1, Math.max(0, Math.floor((L.clientY - G.top - Ye / 2) / S)));
    return { col: le, row: he };
  }, B = (L) => {
    if (L.button !== 0) return;
    const G = te(L), le = L.shiftKey && l ? { col: l.c0, row: l.r0 } : G;
    d.current = le, c({ c0: le.col, r0: le.row, c1: G.col, r1: G.row }), L.currentTarget.setPointerCapture?.(L.pointerId);
  }, ae = (L) => {
    if (!d.current || !L.buttons) return;
    const G = te(L);
    c({ c0: d.current.col, r0: d.current.row, c1: G.col, r1: G.row });
  }, Q = () => {
    d.current = null;
  }, H = (L, G, le) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${L}`,
        disabled: G <= 1,
        onClick: () => O(le(G - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ g("span", { className: "tabular-nums", children: [
      G,
      " ",
      L
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${L}`,
        disabled: G >= yo,
        onClick: () => O(le(G + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${e.name.replace(/_/g, " ")}: ${E.length} compartments`, children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: I("mono-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: e.name.replace(/_/g, " ") }),
        i
      ] }),
      /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        E.length,
        " ",
        E.length === 1 ? "compartment" : "compartments"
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
          onPointerMove: ae,
          onPointerUp: Q,
          onPointerCancel: Q,
          onKeyDown: (L) => {
            L.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: b + 3, height: N + 3 },
          children: E.map((L) => {
            const G = L.cols * v - Ye, le = L.rows * S - Ye, he = $(L.name), Ne = he && G >= he.length * 6 + 8 && le >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": k(L.name),
                "aria-label": he ? `Compartment ${he} mm` : `Compartment ${L.cols} by ${L.rows} ${L.cols * L.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (w) => {
                  if (w.key !== "Enter" && w.key !== " ") return;
                  w.preventDefault();
                  const M = { c0: L.col, r0: L.row, c1: L.col + L.cols - 1, r1: L.row + L.rows - 1 };
                  c(w.shiftKey && l ? { c0: Math.min(l.c0, M.c0), r0: Math.min(l.r0, M.r0), c1: Math.max(l.c1, M.c1), r1: Math.max(l.r1, M.r1) } : M);
                },
                className: I(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  k(L.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: Ye / 2 + L.col * v + Ye / 2,
                  top: Ye / 2 + L.row * S + Ye / 2,
                  width: G,
                  height: le
                },
                children: Ne ? he : null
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
          disabled: !C,
          onClick: () => D && O(Wv(a, D)),
          className: I(
            "flex-1 rounded-control py-1.5 text-sm font-medium transition-colors",
            C ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: C ? `Join ${A.length}` : "Join"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !P,
          onClick: () => P && O(Hv(a, P.name)),
          className: I(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            P ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      H("across", h, (L) => Gv(a, L)),
      H("deep", m, (L) => qv(a, L))
    ] }),
    _ ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      _,
      " mm inside"
    ] }) : null,
    D ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const Gd = ue.out, qd = 2.5, Zn = 20, Qv = 10;
function Zv({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [o, s] = F("idle"), a = V("idle"), l = V(!1), c = V(0), d = V(0), f = V(0), h = V(null), m = V(e);
  m.current = e;
  const p = ce((v) => {
    a.current = v, s(v);
  }, []), x = ce(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), y = ce(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = v ?? null, l.current = !0, p("holding"), mt("press"), f.current)) return;
      d.current = performance.now();
      const S = (E) => {
        const D = Math.min(64, E - d.current);
        if (d.current = E, c.current += l.current ? D : -D * qd, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(Zn), p("committed"), m.current();
          return;
        }
        if (c.current <= 0) {
          f.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const A = Math.min(Zn, Math.floor(c.current / t * Zn));
        r((C) => C === A ? C : A), f.current = requestAnimationFrame(S);
      };
      f.current = requestAnimationFrame(S);
    },
    [n, t, p]
  ), b = ce(() => {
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
      a.current !== "holding" || !S || Math.hypot(v.clientX - S.x, v.clientY - S.y) > Qv && b();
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
  }, phase: o, progress: i / Zn, reset: x };
}
function Jv({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = Zv({ onConfirm: i, holdMs: n, disabled: o }), d = fe(), f = ze(), h = l === "committed", m = Math.round(n / 100) / 10, p = Hu(0), x = g1(p, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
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
      const N = ur(p, 1, { duration: X.tick, ease: "linear" });
      return () => N.stop();
    }
    const y = p.get();
    if (l === "holding") {
      const N = ur(p, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const b = ur(p, 0, { duration: n * y / qd / 1e3, ease: Gd });
    return () => b.stop();
  }, [l, n, d, p]), /* @__PURE__ */ g(
    ke,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(Ml, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          q.span,
          {
            "aria-hidden": "true",
            style: { clipPath: x },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(Ml, { committed: h, label: e, confirmLabel: t })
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
function Ml({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: X.settle, ease: Gd };
  return /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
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
const ew = ue.out;
function tw({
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
    q.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: X.settle, ease: ew },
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
          /* @__PURE__ */ u(ke, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(Jv, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(ke, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function _2({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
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
      tw,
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
      ji,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ g(Y, { children: [
          /* @__PURE__ */ u("span", { className: I("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(W, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function nw({ variants: e, onSave: t, onDone: n }) {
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
      /* @__PURE__ */ u("p", { role: "status", className: I("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (f ? `${d} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "mono-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function iw(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -Yd(e));
  return { lo: rn(Math.floor(n / r) * r, r), hi: rn(Math.ceil(i / r) * r, r), step: r };
}
function Kd(e, t) {
  const n = iw(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Yd(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function rn(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const rw = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Si(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : rw.has(e.kind);
}
const yr = 200;
function sw(e, t) {
  const n = {};
  for (const i of e) {
    if (!Si(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function U2(e, t, n, i) {
  const r = e.filter(Si), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const ow = /wall|thickness|lip|rim|shell/;
function aw(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = Kd(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (ow.test(e.name.toLowerCase()) && n > 0)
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
const Pl = "More";
function lw(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(Pl, [...t.get(Pl) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const as = ue.out, El = "mm", Dl = 4, cw = 60, Rl = 6;
function zt(e, t, n) {
  return String(t ? Math.round(e) : rn(e, n));
}
function uw(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Fe(e) {
  return e.replace(/_/g, " ");
}
function Jn({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function dw({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = fe(), s = ze();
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
          /* @__PURE__ */ u("span", { className: I("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(W, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Me, { initial: !1, children: t ? /* @__PURE__ */ u(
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
        transition: { duration: o ? 0 : X.settle, ease: as },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function It({ param: e, onReset: t }) {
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
function fw({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  holeCount: a,
  onSizeHighlight: l,
  onValue: c
}) {
  const d = t.kind === "int", f = Kd(t, d), h = Math.min(f.lo, n), m = Math.max(f.hi, n), p = d ? 1 : Math.min(f.step, 10 ** -Yd(n)), [x, y] = F(() => zt(n, d, p)), b = V(!1);
  if (!b.current) {
    const M = zt(n, d, p);
    M !== x && y(M);
  }
  const N = fe(), v = ye(
    () => aw(t, r, o, s),
    [t, r, o, s]
  ), S = Vv({
    value: n,
    onValueChange: c,
    min: h,
    max: m,
    step: p,
    detents: v,
    pull: (m - h) * 0.045
  }), [E, D] = F(null), [A, C] = F(0);
  z(() => {
    if (!E) return;
    C(E.end === "max" ? 3 : -3);
    const M = setTimeout(() => C(0), N ? 0 : X.tick * 1e3), R = setTimeout(() => D(null), 1200);
    return () => {
      clearTimeout(M), clearTimeout(R);
    };
  }, [E, N]);
  const P = (M) => D({ end: M }), k = (M) => {
    if (d) {
      c(Math.round(Number(M.target.value)));
      return;
    }
    S.onChange(M);
  }, $ = V(!1), _ = V(!1), O = (M) => {
    M.button === 0 && ($.current = !0, _.current = !1);
  }, te = (M) => {
    if (!$.current) return;
    const R = M.currentTarget.getBoundingClientRect(), U = M.clientX > R.right + Rl ? "max" : M.clientX < R.left - Rl ? "min" : null;
    if (!U) {
      _.current = !1;
      return;
    }
    _.current || (U === "max" && n >= m ? (_.current = !0, P("max")) : U === "min" && n <= h && (_.current = !0, P("min")));
  }, B = () => {
    $.current = !1, _.current = !1;
  }, ae = (M) => {
    const R = M.key === "ArrowRight" || M.key === "ArrowUp" || M.key === "PageUp", U = M.key === "ArrowLeft" || M.key === "ArrowDown" || M.key === "PageDown";
    R && n >= m ? P("max") : U && n <= h && P("min"), S.onKeyDown(M);
  }, Q = () => {
    b.current = !1;
    const M = Number(x), R = d ? Math.round(M) : M;
    if (x.trim() === "" || !Number.isFinite(M) || R === n) {
      y(zt(n, d, p));
      return;
    }
    c(R);
  }, H = (M, R, U) => {
    const K = d ? Math.round(M + R * U) : rn(M + R * U, U);
    return K !== n && c(K), K;
  }, L = V(null), G = V(0), le = (M) => {
    M.button === 0 && (L.current = { x: M.clientX, from: n, step: p, scrubbing: !1 });
  }, he = (M) => {
    const R = L.current;
    if (!R) return;
    const U = M.clientX - R.x;
    if (!R.scrubbing) {
      if (Math.abs(U) < Dl) return;
      R.scrubbing = !0, M.currentTarget.setPointerCapture?.(M.pointerId);
    }
    const K = n;
    if (H(R.from, Math.round(U / Dl), R.step) === K) return;
    const T = Date.now();
    T - G.current >= cw && (G.current = T, mt("tick"));
  }, Ne = (M) => {
    const R = L.current;
    L.current = null, R?.scrubbing && M.currentTarget.hasPointerCapture?.(M.pointerId) && M.currentTarget.releasePointerCapture(M.pointerId);
  }, w = a ? `${e}-holes` : void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      className: "flex flex-col gap-1 px-4",
      onFocus: () => l?.("focus", t.name),
      onBlur: (M) => {
        M.currentTarget.contains(M.relatedTarget) || l?.("focus");
      },
      onPointerEnter: (M) => {
        M.pointerType !== "touch" && l?.("hover", t.name);
      },
      onPointerLeave: (M) => {
        M.pointerType !== "touch" && l?.("hover");
      },
      children: [
        w && /* @__PURE__ */ g("span", { className: "sr-only", id: w, children: [
          "Sizes ",
          a === 1 ? "one through hole" : `${a} through holes`,
          "."
        ] }),
        /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
          /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
            /* @__PURE__ */ u(
              "label",
              {
                htmlFor: e,
                title: t.description,
                className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
                children: Fe(t.name)
              }
            ),
            i ? /* @__PURE__ */ u(It, { param: t, onReset: () => c(t.default) }) : null
          ] }),
          /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
            S.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: S.activeLabel }) : null,
            /* @__PURE__ */ u(
              "input",
              {
                value: x,
                onChange: (M) => {
                  b.current = !0, y(M.target.value);
                },
                onBlur: Q,
                onPointerDown: le,
                onPointerMove: he,
                onPointerUp: Ne,
                onPointerCancel: Ne,
                onKeyDown: (M) => {
                  if (M.key === "Enter" && Q(), M.key === "Escape") {
                    const R = L.current;
                    L.current = null, b.current = !1, R?.scrubbing ? c(R.from) : y(zt(n, d, p));
                  }
                  (M.key === "ArrowUp" || M.key === "ArrowDown") && (M.preventDefault(), H(n, (M.key === "ArrowUp" ? 1 : -1) * (M.shiftKey ? 10 : 1), p));
                },
                "aria-describedby": w,
                inputMode: d ? "numeric" : "decimal",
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
          q.div,
          {
            className: "relative",
            animate: { x: A },
            transition: { duration: N ? 0 : X.tick, ease: as },
            children: [
              /* @__PURE__ */ u(
                "input",
                {
                  id: e,
                  type: "range",
                  "aria-describedby": w,
                  min: h,
                  max: m,
                  step: p,
                  value: n,
                  onChange: k,
                  onKeyDown: ae,
                  onPointerDown: O,
                  onPointerMove: te,
                  onPointerUp: B,
                  onPointerCancel: B,
                  onLostPointerCapture: B,
                  "aria-label": Fe(t.name),
                  "aria-valuetext": `${n}`,
                  className: "param-slider w-full",
                  style: { "--pct": m === h ? 0 : (n - h) / (m - h) }
                }
              ),
              /* @__PURE__ */ u(Fv, { detents: S.detents, min: h, max: m, activeDetent: S.activeDetent })
            ]
          }
        ),
        /* @__PURE__ */ u(Me, { children: E ? /* @__PURE__ */ u(
          q.p,
          {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: { duration: N ? 0 : X.settle, ease: as },
            className: "mono-caption text-accent-ink",
            children: E.end === "max" ? `${zt(m, d, p)} ${El} · widest this will go` : `${zt(h, d, p)} ${El} · thinnest this will go`
          }
        ) : null })
      ]
    }
  );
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
        children: Fe(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(It, { param: t, onReset: () => r(t.default) }) : null,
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
function Vl({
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
            children: Fe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(It, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > yr * 0.8 ? /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        yr
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: yr,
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
function Fl({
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
          children: Fe(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(It, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(Bv, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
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
const Il = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function Ol({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = Il.some((a) => a.hex === o);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Fe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(It, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: I("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Il.map((a) => /* @__PURE__ */ u(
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
              "aria-label": `${Fe(t.name)}, any other color`,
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
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Fe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(It, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: I("mono-value min-w-0 truncate", i ? "text-accent-ink" : "text-ink"), children: Fe(n) })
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
const hw = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function W2({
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
  onSaveVariant: N,
  fonts: v
}) {
  const S = ye(() => i.filter(Si), [i]), E = ye(() => i.filter((T) => !Si(T)), [i]), { lead: D, folds: A } = ye(() => lw(S), [S]), C = D.filter((T) => T.kind === "bool"), P = D.filter((T) => T.kind === "int" || T.kind === "float"), k = [
    ...D.filter((T) => T.kind === "layout"),
    ...D.filter((T) => T.kind === "artwork"),
    ...D.filter((T) => T.kind === "str"),
    ...D.filter((T) => T.kind === "choice")
  ], $ = D.filter((T) => T.kind === "color"), [_, O] = F({}), te = (T) => _[T] ?? D.length === 0, B = S.find((T) => T.kind === "str" && T.name === "text") ?? S.find((T) => T.kind === "str"), ae = B ? String(s[B.name] ?? B.default) : "", Q = ye(() => sw(i, s), [i, s]), H = Object.keys(Q).length, [L, G] = F(!1), le = L ? null : m, he = V(null), Ne = ce((T) => {
    if (T)
      return () => {
        T.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && he.current?.textContent && he.current.focus();
        });
      };
  }, []);
  L && H === 0 && G(!1);
  const w = ze(), M = V(void 0);
  Je(() => {
    if (!t || M.current === t) return;
    const T = A.find((J) => J.params.some((Te) => Te.name === t.param));
    if (T && !te(T.name)) {
      O((J) => ({ ...J, [T.name]: !0 }));
      return;
    }
    M.current = t;
    const Z = document.getElementById(w + t.param);
    Z?.focus({ preventScroll: !0 }), Z?.scrollIntoView?.({ block: "nearest" });
  }, [t, A, _, w]);
  const R = (T, Z) => {
    a({ ...s, [T]: Z });
  }, U = f?.size_mm ? [f.size_mm[0], f.size_mm[1]] : null, K = (T, Z) => {
    const J = String(s[T.name] ?? T.default);
    return /* @__PURE__ */ u(
      Xv,
      {
        param: T,
        value: J,
        dirty: Z,
        footprint: U,
        sizes: f?.compartments?.find((Te) => Te.layout === J)?.cells ?? null,
        reset: Z ? /* @__PURE__ */ u(It, { param: T, onReset: () => R(T.name, T.default) }) : null,
        onValue: (Te) => R(T.name, Te)
      },
      T.name
    );
  }, re = (T) => {
    const Z = { id: `${w}${T.name}`, param: T, dirty: T.name in Q }, J = s[T.name] ?? T.default;
    if (T.kind === "bool") return /* @__PURE__ */ u(Ll, { ...Z, value: J, onValue: (ve) => R(T.name, ve) }, T.name);
    if (T.kind === "int" || T.kind === "float") {
      const ve = e?.filter((Pe) => Pe.param === T.name).length;
      return /* @__PURE__ */ u(
        fw,
        {
          ...Z,
          holeCount: ve,
          onSizeHighlight: ve ? n : void 0,
          value: J,
          measurements: r,
          nozzle: o,
          onValue: (Pe) => R(T.name, Pe)
        },
        T.name
      );
    }
    if (T.kind === "choice")
      return /* @__PURE__ */ u(Fl, { ...Z, value: String(J), onValue: (ve) => R(T.name, ve), fonts: v, sample: ae }, T.name);
    if (T.kind === "artwork")
      return /* @__PURE__ */ u($l, { ...Z, value: String(J), source: p, onValue: (ve) => R(T.name, ve) }, T.name);
    if (T.kind === "layout") return K(T, Z.dirty);
    const Te = T.kind === "str" ? Vl : Ol;
    return /* @__PURE__ */ u(Te, { ...Z, value: String(J), onValue: (ve) => R(T.name, ve) }, T.name);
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
          E.length > 0 ? /* @__PURE__ */ g(Y, { children: [
            /* @__PURE__ */ u(Jn, { children: "Set by the plan" }),
            /* @__PURE__ */ u("dl", { className: "flex flex-col", children: E.map((T) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: T.description, children: [
              /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(W, { name: "lock" }) }),
              /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Fe(T.name) }),
              /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(s[T.name] ?? T.default) })
            ] }, T.name)) })
          ] }) : null,
          k.length > 0 ? /* @__PURE__ */ g(Y, { children: [
            /* @__PURE__ */ u(Jn, { children: "Yours to set" }),
            /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: k.map((T) => {
              const Z = {
                id: `${w}${T.name}`,
                param: T,
                value: String(s[T.name] ?? T.default),
                dirty: T.name in Q,
                onValue: (J) => R(T.name, J)
              };
              return T.kind === "artwork" ? /* @__PURE__ */ u($l, { ...Z, source: p }, T.name) : T.kind === "layout" ? K(T, Z.dirty) : T.kind === "str" ? /* @__PURE__ */ u(Vl, { ...Z }, T.name) : /* @__PURE__ */ u(Fl, { ...Z, fonts: v, sample: ae }, T.name);
            }) })
          ] }) : null,
          $.length > 0 || x ? /* @__PURE__ */ g(Y, { children: [
            /* @__PURE__ */ u(Jn, { children: "Colors" }),
            /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 pb-2", children: [
              $.map((T) => /* @__PURE__ */ u(
                Ol,
                {
                  id: `${w}${T.name}`,
                  param: T,
                  value: String(s[T.name] ?? T.default),
                  dirty: T.name in Q,
                  onValue: (Z) => R(T.name, Z)
                },
                T.name
              )),
              x ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => x($.length > 0),
                  className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u(W, { name: "chat" }),
                    $.length > 0 ? "Suggest other colors" : "Suggest colors"
                  ]
                }
              ) }) : null
            ] })
          ] }) : null,
          C.length + P.length > 0 ? /* @__PURE__ */ u(Jn, { children: "Yours to drag" }) : null,
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-3", children: [
            C.map((T) => /* @__PURE__ */ u(
              Ll,
              {
                id: `${w}${T.name}`,
                param: T,
                value: s[T.name] ?? T.default,
                dirty: T.name in Q,
                onValue: (Z) => R(T.name, Z)
              },
              T.name
            )),
            P.map(re)
          ] }),
          A.length > 0 ? /* @__PURE__ */ u("div", { className: I(D.length > 0 || E.length > 0 ? "mt-4" : "mt-1"), children: A.map((T) => /* @__PURE__ */ u(
            dw,
            {
              fold: T,
              open: te(T.name),
              changed: T.params.some((Z) => Z.name in Q),
              onToggle: () => O((Z) => ({ ...Z, [T.name]: !te(T.name) })),
              children: T.params.map(re)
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
        f.pieces && f.pieces > 1 && f.joint ? `, ${hw[f.joint]}` : null,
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
          uw(f.meshes)
        ] })
      ) : null
    ] }) : null,
    /* @__PURE__ */ u(
      "p",
      {
        ref: he,
        tabIndex: -1,
        role: "status",
        className: le ? "mx-4 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: le
      }
    ),
    H > 0 && L && N ? /* @__PURE__ */ u("div", { ref: Ne, className: "chrome mx-4 mb-3 rounded-content bg-accent-wash p-2 pl-3", children: /* @__PURE__ */ u(
      nw,
      {
        variants: b,
        onSave: N,
        onDone: () => G(!1)
      }
    ) }) : H > 0 ? /* @__PURE__ */ g("div", { ref: Ne, className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ g("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ g("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          H,
          " ",
          H === 1 ? "change" : "changes"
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
        Lv,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          onAction: () => c(Q)
        }
      ) }),
      N ? /* @__PURE__ */ u(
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
const Xd = fs(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = F(null), f = ce(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const m = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(m, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return Je(f, [f]), z(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : Xl(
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
}), Qd = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function mw(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const Zd = "nurb.exportFormat";
function pw() {
  try {
    const e = localStorage.getItem(Zd);
    if (Qd.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function H2({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = F(pw), [l, c] = F(!1), [d, f] = F(null), [h, m] = F(null), p = V(null), x = V(null), y = V(null), b = V(null), N = V(0), v = V({ partId: e, revision: i, runId: r });
  z(() => {
    const A = v.current;
    A.partId === e && Object.is(A.revision, i) && Object.is(A.runId, r) || (v.current = { partId: e, revision: i, runId: r }, N.current += 1, f(null), m(null));
  }, [e, i, r]), z(() => {
    if (!l) return;
    const A = (P) => {
      const k = P.target;
      p.current?.contains(k) || b.current?.contains(k) || c(!1);
    }, C = (P) => {
      if (P.key === "Escape") {
        c(!1), x.current?.focus();
        return;
      }
      if (P.key !== "ArrowDown" && P.key !== "ArrowUp") return;
      const k = Array.from(y.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (k.length === 0) return;
      P.preventDefault();
      const $ = P.key === "ArrowDown" ? 1 : -1, _ = k.indexOf(document.activeElement), O = _ === -1 ? $ === 1 ? 0 : k.length - 1 : (_ + $ + k.length) % k.length;
      k[O].focus();
    };
    return document.addEventListener("pointerdown", A), document.addEventListener("keydown", C), () => {
      document.removeEventListener("pointerdown", A), document.removeEventListener("keydown", C);
    };
  }, [l]);
  const S = async (A, C) => {
    const P = ++N.current;
    f(A), m(null);
    try {
      await C(), P === N.current && c(!1);
    } catch (k) {
      if (P !== N.current) return;
      m(k instanceof Error ? k.message : "The export did not finish."), c(!0);
    } finally {
      P === N.current && f(null);
    }
  }, E = (A) => S(A, () => t(A)), D = (A) => {
    a(A);
    try {
      localStorage.setItem(Zd, A);
    } catch {
    }
    E(A);
  };
  return /* @__PURE__ */ g("div", { ref: p, className: "relative flex-1", children: [
    /* @__PURE__ */ g("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          disabled: d !== null,
          onClick: () => {
            E(s);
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
          onClick: () => c((A) => !A),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(W, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ g(
      Xd,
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
                Qd.map((A) => {
                  const C = d === A.format, P = s === A.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": P || void 0,
                      onClick: () => D(A.format),
                      className: I(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        P && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: A.format }),
                          P ? /* @__PURE__ */ u(W, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          C ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
                      E("gif");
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
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: mw(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function G2({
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
    Xd,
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
function zi({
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
const ls = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", _t = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", ei = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function q2({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = F("catalog"), [c, d] = F(""), [f, h] = F(null), [m, p] = F(""), [x, y] = F("256"), [b, N] = F("256"), [v, S] = F("256"), [E, D] = F(""), [A, C] = F(""), [P, k] = F(null);
  z(() => {
    const B = (ae) => {
      ae.key === "Escape" && s();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [s]);
  const $ = ye(() => {
    const B = c.trim().toLowerCase(), ae = B ? e.filter(
      (L) => L.label.toLowerCase().includes(B) || L.brand.toLowerCase().includes(B) || ls(L.bed).toLowerCase().includes(B)
    ) : e, Q = [], H = /* @__PURE__ */ new Map();
    for (const L of ae)
      H.has(L.brand) || (H.set(L.brand, []), Q.push(L.brand)), H.get(L.brand).push(L);
    return Q.map((L) => ({ brand: L, rows: H.get(L) }));
  }, [e, c]), _ = (B) => {
    B && !m.trim() && p(B.trim()), k(null), l("custom");
  }, O = () => {
    if (!o) return;
    const B = m.trim();
    if (!B) {
      k("Give this printer a name.");
      return;
    }
    const ae = [Number(x), Number(b), Number(v)];
    if (ae.some((Q) => !Number.isFinite(Q) || Q < 10 || Q > 2e3)) {
      k("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    k(null), o({
      label: B,
      bed: [ae[0], ae[1], ae[2]],
      ...E.trim() ? { slicer: E.trim() } : {},
      ...A ? { slicer_app: A } : {}
    });
  }, te = P || i;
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
              zi,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Bi, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                o ? /* @__PURE__ */ u(
                  ts,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (B) => {
                      k(null), l(B);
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
                    onChange: (B) => d(B.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent font-mono text-[10.5px] tracking-[0.08em] text-ink uppercase placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(Y, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: $.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: () => _(c),
                    className: "chrome mono-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : $.map((B) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: B.brand }),
                B.rows.map((ae) => {
                  const Q = f === ae.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": Q,
                      onClick: () => h(ae.name),
                      className: I(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        Q ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: Q ? /* @__PURE__ */ u(W, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: ae.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: ls(ae.bed) })
                      ]
                    },
                    ae.name
                  );
                })
              ] }, B.brand)) }),
              te ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: te }) : null,
              /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                o ? /* @__PURE__ */ g("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ u(
                    "button",
                    {
                      type: "button",
                      onClick: () => _(c),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ u(ke, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                /* @__PURE__ */ u(
                  ke,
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
                  B.preventDefault(), O();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ei, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: _t,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: m,
                          onChange: (B) => p(B.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ei, children: "Build volume (mm)" }),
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
                              className: `${_t} font-mono tabular-nums`,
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
                              className: `${_t} font-mono tabular-nums`,
                              value: v,
                              onChange: (B) => S(B.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ei, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "slicer-app",
                          className: _t,
                          value: A,
                          onChange: (B) => C(B.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((B) => /* @__PURE__ */ u("option", { value: B.name, children: B.label }, B.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ei, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: _t,
                          placeholder: "e.g. Voron 2.4 300",
                          value: E,
                          onChange: (B) => D(B.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  te ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: te }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(ke, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                    /* @__PURE__ */ u(ke, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const Nt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", fn = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function K2({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = F(l), [f, h] = F(e.nozzle), [m, p] = F(String(e.bed[0] ?? 256)), [x, y] = F(String(e.bed[1] ?? 256)), [b, N] = F(String(e.bed[2] ?? 256)), [v, S] = F(e.slicer ?? ""), [E, D] = F(e.slicer_app ?? ""), [A, C] = F(null), [P, k] = F(l);
  z(() => {
    const O = (te) => {
      te.key === "Escape" && a();
    };
    return window.addEventListener("keydown", O), () => window.removeEventListener("keydown", O);
  }, [a]);
  const $ = () => {
    const O = c.trim();
    if (!O) {
      C("Give this printer a name.");
      return;
    }
    const te = [Number(m), Number(x), Number(b)];
    if (te.some((B) => !Number.isFinite(B) || B < 10 || B > 2e3)) {
      C("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    C(null), k(c), o({
      ...e.id ? { name: O, nozzle: f } : { label: O },
      bed: [te[0], te[1], te[2]],
      slicer: v.trim(),
      slicer_app: E
    });
  }, _ = A || (P === c ? r : null);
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
              zi,
              {
                label: "Edit printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Bi, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: (O) => {
                  O.preventDefault(), $();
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
                            className: Nt,
                            value: c,
                            maxLength: 80,
                            onChange: (O) => {
                              d(O.target.value), C(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: fn, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: Nt, value: f, onChange: (O) => h(O.target.value), children: e.nozzles.map((O) => /* @__PURE__ */ g("option", { value: O, children: [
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
                          ls(e.default_bed),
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
                              className: `${Nt} font-mono tabular-nums`,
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
                              className: `${Nt} font-mono tabular-nums`,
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
                              className: `${Nt} font-mono tabular-nums`,
                              value: b,
                              onChange: (O) => N(O.target.value)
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
                          className: Nt,
                          value: E,
                          onChange: (O) => D(O.target.value),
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
                          className: Nt,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: v,
                          onChange: (O) => S(O.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  _ ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: _ }) : null,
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
                    /* @__PURE__ */ u(ke, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(ke, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const gw = "" + new URL("nurb-lockup.svg", import.meta.url).href, xw = "" + new URL("nurb-mark-16.svg", import.meta.url).href, yw = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, bw = "" + new URL("nurb-mark-small.svg", import.meta.url).href, vw = "" + new URL("favicon.svg", import.meta.url).href, ww = "" + new URL("auth-plane.svg", import.meta.url).href, kw = "" + new URL("ghost-bracket.svg", import.meta.url).href, Nw = "" + new URL("404-squiggle.svg", import.meta.url).href, Jd = { lockup: gw, mark: xw, markOutline: yw, markSmall: bw, favicon: vw, authPlane: ww, ghostBracket: kw, squiggle: Nw }, ef = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), hn = 240, ti = 148;
function ht(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function tf({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((k) => k > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((k) => k / o), c = [
    ht(0, 0, 0),
    ht(s, 0, 0),
    ht(s, a, 0),
    ht(0, a, 0),
    ht(0, 0, l),
    ht(s, 0, l),
    ht(s, a, l),
    ht(0, a, l)
  ], d = c.map((k) => k[0]), f = c.map((k) => k[1]), h = Math.min(...d), m = Math.max(...d), p = Math.min(...f), x = Math.max(...f), y = Math.min((hn - 60) / (m - h), (ti - 40) / (x - p)), b = hn / 2 - (h + m) / 2 * y, N = ti / 2 - (p + x) / 2 * y, v = (k) => `${(c[k][0] * y + b).toFixed(1)},${(c[k][1] * y + N).toFixed(1)}`, S = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, E = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, D = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, A = hn / 2, C = Math.max(...c.map((k) => k[1])) * y + N + 6, P = (m - h) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${hn} ${ti}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: S }),
    /* @__PURE__ */ u("polygon", { points: E }),
    /* @__PURE__ */ u("polygon", { points: D })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${hn} ${ti}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: A, cy: C, rx: P, ry: P * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: S, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: E, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: D, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Tw = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Sw = Tw.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function Y2({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: Sw }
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
const Cw = ue.out, Aw = { duration: 0 }, Mw = typeof window > "u" ? z : Je;
function Pw({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, o] = F({ status: "loading", instant: !1 }), s = V(t);
  s.current = t;
  const a = V(n);
  return a.current = n, Mw(() => {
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
function Ew({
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
  const f = fe() === !0, { ref: h, status: m, instant: p } = Pw({ src: e, onReady: l, onError: c }), x = m === "ready", y = f || p, b = y ? Aw : { duration: X.arrive, ease: Cw };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: I("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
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
const Bl = 3e4;
function Dw(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return z(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + Bl - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Bl : !1;
}
function X2({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = R1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Xu(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = Dw(c, e.buildingSince), h = Cd(), m = tc(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                Ew,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(tf, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          ji,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(Rw, { name: e.name, onDone: (x) => r?.(x) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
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
function Rw({ name: e, onDone: t }) {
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
function Q2({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Cd(), r = tc(), o = Xu(e.builtAt), s = e.pictures.slice(0, 4);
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
            ) : /* @__PURE__ */ u(tf, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        ji,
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
function Z2({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: ef(Jd.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(ke, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(ke, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function J2({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ g("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: ef(Jd.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function ek({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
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
function Lw({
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
function tk({ children: e, className: t }) {
  return /* @__PURE__ */ u(Lw, { className: I("items-center justify-center", t), children: e });
}
const jl = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, Vw = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function Fw(e, t) {
  return Vw.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function nk({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !Fw(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${jl.oring}` } : { backgroundColor: jl[i.kind] ?? "#5A5E66" }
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
function ik(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function rk({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
function sk() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function Iw({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: I("flex h-full items-center px-4", t), children: e });
}
function ok({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(Iw, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function ak({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: I("flex h-full items-center gap-1 px-3", t), children: e });
}
function lk({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ g("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      zi,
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
function br({ value: e, unit: t }) {
  return /* @__PURE__ */ g("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function $w({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function ck({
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
    /* @__PURE__ */ u(zi, { label: "Parameters", inset: 16, trailing: t ?? e }),
    /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      n && n.length > 0 ? /* @__PURE__ */ g(Y, { children: [
        /* @__PURE__ */ u($w, { children: "Set by the plan" }),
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
        /* @__PURE__ */ u(br, { value: r.grams == null ? "-" : String(Math.round(r.grams)), unit: "g" }),
        /* @__PURE__ */ u(br, { value: r.seconds == null ? "-" : Ow(r.seconds), unit: "hr" }),
        /* @__PURE__ */ u(br, { value: r.heightMm == null ? "-" : String(Math.round(r.heightMm)), unit: "mm" })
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
const Bw = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, jw = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function uk({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = Bw[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: I("shrink-0", jw[n]), children: /* @__PURE__ */ u(W, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: I("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(W, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const zl = ue.out;
function nf(e, t = 900) {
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
function dk({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = nf(e, i), l = fe(), c = t ? t(e) : String(e), [d, f] = F(c);
  z(() => {
    const p = setTimeout(() => f(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : X.settle, ease: zl }, m = { duration: l ? 0 : X.tick * 2, ease: zl };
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(Me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          q.span,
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(Me, { initial: !1, children: s && o ? /* @__PURE__ */ u(
          q.svg,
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
const zw = ue.out;
function fk({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = fe(), o = e.length, { direction: s, flashing: a } = nf(o), l = a && !r, c = s === "up", d = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", f = /* @__PURE__ */ u(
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
  return o === 0 ? f : /* @__PURE__ */ g(Y, { children: [
    f,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, m) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        q.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : X.settle, ease: zw, delay: r ? 0 : m * 0.06 },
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
                /* @__PURE__ */ u("span", { className: I("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(W, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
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
function hk({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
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
        /* @__PURE__ */ u("span", { className: I("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u(W, { name: "eye" }) }),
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
const _w = ue.out;
function mk({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = fe();
  return /* @__PURE__ */ u(Me, { children: e ? /* @__PURE__ */ g(
    q.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : X.settle, ease: _w },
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
function pk({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const Uw = ue.out;
function gk({ open: e, expected: t }) {
  return /* @__PURE__ */ u(Me, { children: e ? /* @__PURE__ */ u(Ww, { expected: t ?? null }, "building") : null });
}
function Ww({ expected: e }) {
  const t = fe(), [n] = F(() => performance.now()), [i, r] = F(0), [o, s] = F(!1);
  return z(() => {
    const a = setInterval(() => r((performance.now() - n) / 1e3), 100), l = requestAnimationFrame(() => s(!0));
    return () => {
      clearInterval(a), cancelAnimationFrame(l);
    };
  }, [n]), /* @__PURE__ */ g(
    q.div,
    {
      role: "status",
      initial: { opacity: 0, y: t ? 0 : -6 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: t ? 0 : -6 },
      transition: { duration: X.settle, ease: Uw },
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
const Hw = ue.out;
function xk({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = fe() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ g(
    q.div,
    {
      ...s,
      transition: { duration: o ? 0 : X.settle, ease: Hw },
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
          t || !n ? null : /* @__PURE__ */ u(ke, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(ke, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const Gw = ue.out, _l = [100, 93, 97, 88, 95, 91];
function qw(e, t) {
  return t > 1 && e === t - 1 ? 62 : _l[(e * 7 + 3) % _l.length];
}
function Kw({ loading: e, delay: t = 120, minVisible: n = 380 }) {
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
function yk({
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
  const { showSkeleton: c } = Kw({ loading: e, delay: o, minVisible: s }), d = fe(), f = V(null), h = V(null), [m, p] = F(!1), x = r ?? n * i, y = { duration: d ? 0 : X.settle, ease: Gw };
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
          q.div,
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
        /* @__PURE__ */ u(Me, { initial: !1, children: c ? /* @__PURE__ */ u(
          q.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: y,
            children: Array.from({ length: n }, (b, N) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${qw(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Ul = ue.out, Wl = 0.35, Yw = 2200;
function bk({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = fe(), l = ze(), [c, d] = F(0), f = e === null;
  z(() => {
    if (!f || a) return;
    const v = performance.now();
    let S = requestAnimationFrame(function E() {
      const D = Wl * (1 - Math.exp(-(performance.now() - v) / Yw));
      d((A) => Math.max(A, D)), Wl - D > 2e-3 && (S = requestAnimationFrame(E));
    });
    return () => cancelAnimationFrame(S);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(f ? c : 0, h), p = n ? Math.round(m * n) / n : m, x = Math.round(p * 100), y = !f && p >= 1, b = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${x}%` }, N = { duration: a ? 0 : X.settle, ease: Ul };
  return /* @__PURE__ */ g("div", { className: I("w-full", s), children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ g("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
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
          q.span,
          {
            "data-lit": S < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: S < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : X.tick, ease: Ul }
          },
          S
        )) }) : /* @__PURE__ */ u(
          q.span,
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
const vr = ue.out, Hl = { duration: 0 }, Gl = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function Xw({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = F(t), s = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = ce((p) => {
    o(p), a.current?.(p);
  }, []), d = ce(() => c("folded"), [c]), f = ce(() => c("open"), [c]), h = ce(() => c(s === "open" ? "folded" : "open"), [c, s]), m = ce(() => {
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
function vk({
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
  const h = fe() === !0, m = ze(), p = `${m}-body`, x = `${m}-title`, { state: y, open: b, dismissed: N, toggle: v, fold: S, dismiss: E } = Xw({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), D = !!(t || n || i), A = { duration: h ? 0 : X.settle, ease: vr };
  return /* @__PURE__ */ g(Y, { children: [
    /* @__PURE__ */ u(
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
            className: I("rounded-[12px] border", Gl[r].surface, f),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex shrink-0", Gl[r].mark), children: /* @__PURE__ */ u(W, { name: r === "neutral" ? "box" : "warning" }) }),
                D ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (C) => {
                      C.key !== "Escape" || !b || (C.stopPropagation(), S());
                    },
                    "aria-expanded": b,
                    "aria-controls": p,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        q.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: b ? 180 : 0 },
                          transition: h ? Hl : { duration: X.tick, ease: vr },
                          children: /* @__PURE__ */ u(W, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(Bi, { icon: "xmark", label: d, onClick: E }) : null
              ] }),
              D ? /* @__PURE__ */ u(
                q.div,
                {
                  id: p,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: h ? Hl : { height: A, opacity: { duration: X.tick, ease: vr, delay: b ? 0.05 : 0 } },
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
const Qw = ue.out, cs = { duration: 0 }, Zw = { duration: X.coast, ease: "linear", repeat: 1 / 0 };
function wk({ linger: e = 2e3 } = {}) {
  const [t, n] = F(null), i = V(0), r = V(null), o = ce(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = ce(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = ce((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = ce(() => {
    o(), n(null);
  }, [o]), c = ce(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = ce(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return z(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function kk({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = fe() === !0, [o, s] = F(""), a = V(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return z(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, l]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: I("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(Me, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ g(
      q.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: cs } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? cs : { duration: X.settle, ease: Qw },
        style: { transformOrigin: "50% 0%" },
        className: I(
          "pointer-events-auto flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          l === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(Jw, { tone: l, reduced: r }),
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
          t && l !== "working" ? /* @__PURE__ */ u(Bi, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function Jw({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(W, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(W, { name: "warning" }) }) : /* @__PURE__ */ u(
    q.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? cs : Zw,
      children: /* @__PURE__ */ u(W, { name: "loader" })
    }
  );
}
const e2 = ue.out, ql = { duration: 0 }, t2 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function Nk({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = t2,
  className: r
}) {
  const o = fe() === !0, [s, a] = F(0);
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
        /* @__PURE__ */ u(Me, { initial: !1, children: e > 0 ? /* @__PURE__ */ g(
          q.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: ql } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? ql : { duration: X.settle, ease: e2 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(W, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const rf = ue.out, Ht = { duration: 0 };
function n2({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function i2({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    q.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : X.settle, ease: rf }
    }
  ) });
}
function r2() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function s2({ reduced: e }) {
  return /* @__PURE__ */ g(
    q.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Ht : { duration: X.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const o2 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function Tk({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = n2({ steps: e, current: t, failed: n }), l = fe() === !0, [c, d] = F("");
  z(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : X.settle, ease: rf };
  return /* @__PURE__ */ g("div", { className: I("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(Me, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ht },
              transition: f,
              children: /* @__PURE__ */ u(i2, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ht },
              transition: f,
              children: /* @__PURE__ */ u(r2, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            q.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ht },
              transition: f,
              children: /* @__PURE__ */ u(s2, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            q.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ht },
              transition: Ht
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: I("mono-id min-w-0 flex-1 truncate transition-colors", o2[h.status]), children: h.label }),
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
const a2 = ue.out, sf = /-?\d*\.?\d+/g, l2 = "12", c2 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function u2(e) {
  const t = e.match(sf);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function d2(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(sf, l2);
    return { key: o, d: l, visible: !u2(l) };
  });
}
function Sk({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = c2[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = ye(() => d2(s, a), [s, a]), d = fe() ? { duration: 0 } : { duration: X.settle, ease: a2 };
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
const of = ue.out;
function f2({ value: e }) {
  const t = fe() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(Me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    q.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : X.tick, ease: of },
      children: e
    },
    e
  ) }) });
}
function Ck({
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
    o.current || (o.current = !0, mt("scan"));
  }, [s]);
  const a = so(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: I("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(f2, { value: d }),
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
    /* @__PURE__ */ u(q.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(Me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      q.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: X.settle, ease: of },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(ke, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const h2 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function m2(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Kl(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(h2);
  if (!n) return t;
  for (const i of m2(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function p2(e, t) {
  const n = Kl(e), i = Kl(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function g2(e, t) {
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
function x2(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Yl = 12;
function Ak({ input: e, className: t }) {
  const [n, i] = F(null), [r, o] = F(!1), s = so(n !== null), a = x2(e), l = a?.before !== void 0 ? p2(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = g2(a.before ?? "", a.after), f = r ? d : d.slice(0, Yl);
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
    /* @__PURE__ */ u(q.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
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
      !r && d.length > Yl ? /* @__PURE__ */ u(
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
const af = ue.out;
function Mk({ active: e, label: t = "Drop the photo here" }) {
  const n = fe() === !0;
  return /* @__PURE__ */ u(Me, { initial: !1, children: e ? /* @__PURE__ */ u(
    q.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : X.tick, ease: af },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function Pk({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = F(0), s = fe() === !0;
  return z(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(Me, { initial: !1, children: /* @__PURE__ */ u(
    q.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : X.settle, ease: af },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function Ek(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  xb as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  q2 as AddPrinterDialog,
  Ck as ApprovalCard,
  I2 as AssistantMarkdown,
  Ew as BlurUpImage,
  F2 as BuildCard,
  mk as BuildFailedBanner,
  ke as Button,
  lk as ChatPanel,
  vk as CollapsibleBanner,
  tw as ConfirmDialog,
  Pk as CyclingPlaceholder,
  Fv as DetentMarks,
  Mk as DropHint,
  Ak as EditChips,
  K2 as EditPrinterDialog,
  J2 as EmptyProject,
  Z2 as EmptyShelf,
  H2 as ExportMenu,
  fk as FindingsList,
  Xd as Floating,
  rk as FloatingHeader,
  nk as HardwareList,
  Iw as HeaderCell,
  sk as HeaderDivider,
  ak as HeaderIcons,
  ok as HeaderStack,
  Jv as HoldToConfirm,
  W as Icon,
  Bi as IconButton,
  Sk as IconMorph,
  tf as IsoBox,
  kk as LiveActivity,
  Lv as LoadingButton,
  Y2 as Lockup,
  $2 as MeasurementCard,
  ji as Menu,
  Nk as NewItemsPill,
  zi as PanelStrip,
  ck as ParamRail,
  fw as ParamSlider,
  W2 as ParamsPanel,
  X2 as PartCard,
  G2 as PrinterMenu,
  bk as ProgressBar,
  Q2 as ProjectCard,
  uk as RailDisclosure,
  ts as SegmentedControl,
  hk as SharpEdges,
  j2 as SizeCard,
  yk as SkeletonSwap,
  O2 as SpecCard,
  ek as Stage,
  gk as StageBuilding,
  Lw as StageColumn,
  tk as StageEmpty,
  pk as StageNotice,
  Tk as TaskSteps,
  Ju as ToolStepCard,
  j1 as ToolStepGroup,
  xk as UpdateCard,
  dk as ValueFlash,
  _2 as VariantPicker,
  z2 as ViewerIsland,
  Si as adjustable,
  B2 as askedSizes,
  ls as bedLine,
  Jd as brand,
  g2 as changedLines,
  kb as changedSize,
  Yu as clock,
  mt as cue,
  U2 as currentVariant,
  Yd as decimals,
  p2 as diffDefaults,
  wb as dimensionSource,
  sw as dirtyValues,
  X as duration,
  ue as ease,
  Bn as elapsedLabel,
  R1 as formatBbox,
  V2 as initials,
  ec as isDark,
  Kl as keywordDefaults,
  Ek as photoDescription,
  Kd as rangeFor,
  C2 as readSoundPrefs,
  Qf as readThemeChoice,
  Xu as relativeTime,
  An as rev,
  A2 as setSoundEnabled,
  M2 as setSoundVolume,
  P2 as setThemeChoice,
  iw as sliderRange,
  x2 as sourceEdit,
  L2 as stackLabel,
  E2 as startTheme,
  rn as tidy,
  ik as totalHardware,
  Dv as useAsyncAction,
  so as useAutoHeight,
  Pw as useBlurUpImage,
  Xw as useCollapsibleBanner,
  Cd as useContextMenu,
  D2 as useCopyToClipboard,
  Zv as useHoldToConfirm,
  tc as useIsDark,
  wk as useLiveActivity,
  Kw as useSkeletonSwap,
  Vv as useSliderDetents,
  n2 as useTaskSteps,
  nf as useValueFlash,
  Ve as words
};
