import * as Gi from "react";
import { useSyncExternalStore as Hf, useState as V, useRef as R, useEffect as z, useCallback as ue, createContext as mn, useLayoutEffect as rt, useId as Qe, useContext as Ae, useInsertionEffect as Os, useMemo as ve, Children as Gf, isValidElement as qf, Fragment as Bs, createElement as Kf, forwardRef as zs, Component as Yf, useImperativeHandle as Xf } from "react";
import { jsx as u, jsxs as g, Fragment as Q } from "react/jsx-runtime";
import I from "clsx";
import Qf from "react-markdown";
import { Vector3 as q, Vector2 as cn, Matrix4 as Mi, Mesh as Ue, RingGeometry as Zf, MeshBasicMaterial as Ze, DoubleSide as Gn, Group as je, Quaternion as qr, Euler as Yo, EdgesGeometry as In, Box3 as At, SphereGeometry as qi, CylinderGeometry as Jf, LatheGeometry as eh, BoxGeometry as Mc, DirectionalLight as th, HemisphereLight as nh, PlaneGeometry as Pc, MeshStandardMaterial as js, ReplaceStencilOp as ur, NotEqualStencilFunc as ih, LineSegments as Gt, LineBasicMaterial as dt, GreaterDepth as rh, BufferGeometry as gn, BufferAttribute as xn, Frustum as sh, IncrementWrapStencilOp as dr, BackSide as oh, AlwaysStencilFunc as ah, DecrementWrapStencilOp as fr, FrontSide as lh, Triangle as ch, Scene as uh, Color as Xo, PerspectiveCamera as dh, Plane as fh, WebGLRenderer as hh, Raycaster as ph, Sphere as mh } from "three";
import { OrbitControls as gh } from "three/addons/controls/OrbitControls.js";
import { createPortal as Ec } from "react-dom";
import { GLTFLoader as Qo } from "three/addons/loaders/GLTFLoader.js";
import { LineMaterial as Kr } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as Pi } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as Dc } from "three/addons/lines/LineSegmentsGeometry.js";
const Lc = {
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
function xh(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Lc, e);
}
const _s = 0.05, yh = 0.05, bh = 1e-3, vh = 4;
function wh(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + _s);
}
function kh(e, t, n, i) {
  const r = n.attack + n.decay + _s, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let d = 0; d < o; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const f = e.createGain();
  f.gain.setValueAtTime(1e-4, i), f.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), f.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(f).connect(t), l.start(i), l.stop(i + r);
}
function Nh(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function Th(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + _s));
}
function Sh(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(bh) / Math.log(e.feedback)));
}
let hr = null;
function Ch(e) {
  if (hr)
    return hr;
  const t = e.createGain();
  t.gain.value = vh;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), hr = t, t;
}
function Zo(e, t, n) {
  const i = e.currentTime, r = Ch(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? Nh(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? wh(e, o, l, c) : kh(e, o, l, c);
  }
  const a = (Th(t) + Sh(t.shimmer) + yh) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let si = null, Yr = !0, Xr = 1;
function Rc(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Ah(e) {
  typeof e == "boolean" && (Yr = e);
}
function Mh(e) {
  Xr = Rc(e, Xr);
}
function Ph() {
  if (si)
    return si;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    si = new e();
  } catch {
    return null;
  }
  return si;
}
function Eh(e = "chime", t) {
  if (!Yr || !xh(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Xr * Rc(t?.volume, 1);
  if (n === 0)
    return;
  const i = Ph();
  if (!i)
    return;
  const r = Lc[e];
  if (i.state === "running")
    Zo(i, r, n);
  else
    try {
      i.resume().then(() => {
        Yr && i.state === "running" && Zo(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const un = "nurb-sound-enabled", Us = "nurb-sound-volume", Jo = "nurb-completion-sound", Ws = 0.6;
function Bt(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Ei(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Hs(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Ws;
}
function Mk() {
  const e = Bt(Jo);
  e !== null && (e === "off" && Bt(un) === null && Ei(un, "off"), Ei(Jo, null));
  const t = Bt(un) !== "off", n = Bt(Us), i = n === null ? Ws : Hs(Number(n));
  return Gs(t, i), { enabled: t, volume: i };
}
function Pk(e) {
  Ei(un, e ? null : "off"), Gs(e, Dh());
}
function Ek(e) {
  const t = Hs(e);
  Ei(Us, String(t)), Gs(Bt(un) !== "off", t);
}
function Dh() {
  const e = Bt(Us);
  return e === null ? Ws : Hs(Number(e));
}
function Gs(e, t) {
  try {
    Ah(e), Mh(t);
  } catch {
  }
}
function Mt(e, t) {
  if (!(typeof window > "u") && Bt(un) !== "off")
    try {
      Eh(e, t);
    } catch {
    }
}
const Qr = "nurb-theme", Vc = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Lh() {
  let e = null;
  try {
    e = localStorage.getItem(Qr);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Zr() {
  const e = Lh(), t = e === "dark" || e === "system" && !!Vc?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function Dk(e) {
  try {
    e === "system" ? localStorage.removeItem(Qr) : localStorage.setItem(Qr, e);
  } catch {
  }
  Zr();
}
function Lk() {
  Zr(), Vc?.addEventListener("change", Zr);
}
const qs = () => document.documentElement.dataset.theme === "dark", Rh = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Fc = () => Hf(Rh, qs, () => !1), Z = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, de = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function Rk({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = V("idle"), o = R(null);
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
        else if (!Vh(l)) throw new Error("clipboard unavailable");
        Mt("success"), t?.(l), s("copied");
      } catch (c) {
        Mt("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function Vh(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Fh = {
  grid: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ g(Q, { children: [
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
  loader: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ g(Q, { children: [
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
  user: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ g(Q, { children: [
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
      children: Fh[e]
    }
  );
}
const Ks = mn({});
function qn(e) {
  const t = R(null);
  return t.current === null && (t.current = e()), t.current;
}
const Ih = typeof window < "u", $n = Ih ? rt : z, Kn = /* @__PURE__ */ mn(null);
function Ys(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function qt(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const ot = (e, t, n) => n > t ? t : n < e ? e : n;
function Jr(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Yt = () => {
}, Xe = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Yt = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Jr(t, n));
}, Xe = (e, t, n) => {
  if (!e)
    throw new Error(Jr(t, n));
});
const vt = {}, Xs = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Qs = (e) => typeof e == "object" && e !== null, Zs = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Ic(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const st = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Yn = (...e) => e.reduce((t, n) => (i) => n(t(i))), hn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Di {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Ys(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    qt(this.subscriptions, t);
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
const _e = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Ke = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, $c = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, ea = /* @__PURE__ */ new Set();
function Ki(e, t, n) {
  e || ea.has(t) || (console.warn(Jr(t, n)), ea.add(t));
}
const $h = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Oc = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, Oh = 1e-7, Bh = 12;
function zh(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = Oc(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > Oh && ++a < Bh);
  return s;
}
// @__NO_SIDE_EFFECTS__
function Xn(e, t, n, i) {
  if (e === t && n === i)
    return st;
  const r = (o) => zh(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : Oc(r(o), t, i);
}
const Bc = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Js = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), zc = /* @__PURE__ */ Xn(0.33, 1.53, 0.69, 0.99), eo = /* @__PURE__ */ Js(zc), jc = /* @__PURE__ */ Bc(eo), _c = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * eo(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), to = (e) => 1 - Math.sin(Math.acos(e)), Uc = /* @__PURE__ */ Js(to), Wc = /* @__PURE__ */ Bc(to), jh = /* @__PURE__ */ Xn(0.42, 0, 1, 1), _h = /* @__PURE__ */ Xn(0, 0, 0.58, 1), Hc = /* @__PURE__ */ Xn(0.42, 0, 0.58, 1), Gc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function qc(e, t) {
  return /* @__PURE__ */ Gc(e) ? e[$h(0, e.length, t)] : e;
}
const Kc = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", ta = {
  linear: st,
  easeIn: jh,
  easeInOut: Hc,
  easeOut: _h,
  circIn: to,
  circInOut: Wc,
  circOut: Uc,
  backIn: eo,
  backInOut: jc,
  backOut: zc,
  anticipate: _c
}, Uh = (e) => typeof e == "string", na = (e) => {
  if (/* @__PURE__ */ Kc(e)) {
    Xe(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Xn(t, n, i, r);
  } else if (Uh(e))
    return Xe(ta[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), ta[e];
  return e;
}, oi = [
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
function Wh(e) {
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
    schedule: (c, f = !1, d = !1) => {
      const p = d && i ? t : n;
      return f && o.add(c), p.add(c), c;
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
      const f = t;
      t = n, n = f, t.forEach(a), t.clear(), i = !1, r && (r = !1, l.process(c));
    }
  };
  return l;
}
const Hh = 40;
function Yc(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = oi.reduce((k, S) => (k[S] = Wh(o), k), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: f, update: d, preRender: h, render: p, postRender: m } = s, x = () => {
    const k = vt.useManualTiming, S = k ? r.timestamp : performance.now();
    n = !1, k || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(S - r.timestamp, Hh), 1)), r.timestamp = S, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), f.process(r), d.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(x));
  }, v = () => {
    n = !0, i = !0, r.isProcessing || e(x);
  };
  return { schedule: oi.reduce((k, S) => {
    const M = s[S];
    return k[S] = (D, A = !1, C = !1) => (n || v(), M.schedule(D, A, C)), k;
  }, {}), cancel: (k) => {
    for (let S = 0; S < oi.length; S++)
      s[oi[S]].cancel(k);
  }, state: r, steps: s };
}
const { schedule: oe, cancel: wt, state: Ne, steps: pr } = /* @__PURE__ */ Yc(typeof requestAnimationFrame < "u" ? requestAnimationFrame : st, !0);
let bi;
function Gh() {
  bi = void 0;
}
const Re = {
  now: () => (bi === void 0 && Re.set(Ne.isProcessing || vt.useManualTiming ? Ne.timestamp : performance.now()), bi),
  set: (e) => {
    bi = e, queueMicrotask(Gh);
  }
}, dn = (e) => Math.round(e * 1e5) / 1e5, Xc = (e) => (t) => typeof t == "string" && t.startsWith(e), Qc = /* @__PURE__ */ Xc("--"), qh = /* @__PURE__ */ Xc("var(--"), no = (e) => qh(e) ? Kh.test(e.split("/*")[0].trim()) : !1, Kh = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function ia(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const yn = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, On = {
  ...yn,
  transform: (e) => ot(0, 1, e)
}, ai = {
  ...yn,
  default: 1
}, io = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Yh(e) {
  return e == null;
}
const Xh = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, ro = (e, t) => (n) => !!(typeof n == "string" && Xh.test(n) && n.startsWith(e) || t && !Yh(n) && Object.prototype.hasOwnProperty.call(n, t)), Zc = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(io);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Qh = (e) => ot(0, 255, e), mr = {
  ...yn,
  transform: (e) => Math.round(Qh(e))
}, zt = {
  test: /* @__PURE__ */ ro("rgb", "red"),
  parse: /* @__PURE__ */ Zc("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + mr.transform(e) + ", " + mr.transform(t) + ", " + mr.transform(n) + ", " + dn(On.transform(i)) + ")"
};
function Zh(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const es = {
  test: /* @__PURE__ */ ro("#"),
  parse: Zh,
  transform: zt.transform
}, Qn = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), xt = /* @__PURE__ */ Qn("deg"), ft = /* @__PURE__ */ Qn("%"), U = /* @__PURE__ */ Qn("px"), Jh = /* @__PURE__ */ Qn("vh"), ep = /* @__PURE__ */ Qn("vw"), ra = {
  ...ft,
  parse: (e) => ft.parse(e) / 100,
  transform: (e) => ft.transform(e * 100)
}, rn = {
  test: /* @__PURE__ */ ro("hsl", "hue"),
  parse: /* @__PURE__ */ Zc("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + ft.transform(dn(t)) + ", " + ft.transform(dn(n)) + ", " + dn(On.transform(i)) + ")"
}, Se = {
  test: (e) => zt.test(e) || es.test(e) || rn.test(e),
  parse: (e) => zt.test(e) ? zt.parse(e) : rn.test(e) ? rn.parse(e) : es.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? zt.transform(e) : rn.transform(e),
  getAnimatableNone: (e) => {
    const t = Se.parse(e);
    return t.alpha = 0, Se.transform(t);
  }
}, tp = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Jc = /* @__PURE__ */ new RegExp(io.source), eu = /* @__PURE__ */ new RegExp(tp.source, "i");
function np(e) {
  return isNaN(e) && typeof e == "string" && (Jc.test(e) || eu.test(e));
}
const tu = "number", nu = "color", ip = "var", rp = "var(", sa = "${}", sp = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function op(e) {
  const t = e.toString();
  return Jc.test(t) || eu.test(t);
}
function Bn(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(sp, (l) => (Se.test(l) ? (i.color.push(o), r.push(nu), n.push(Se.parse(l))) : l.startsWith(rp) ? (i.var.push(o), r.push(ip), n.push(l)) : (i.number.push(o), r.push(tu), n.push(parseFloat(l))), ++o, sa)).split(sa);
  return { values: n, split: a, indexes: i, types: r };
}
function ap(e) {
  return Bn(e).values;
}
function iu({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === tu ? r += dn(i[o]) : s === nu ? r += Se.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function lp(e) {
  return iu(Bn(e));
}
const cp = (e) => typeof e == "number" ? 0 : Se.test(e) ? Se.getAnimatableNone(e) : e, up = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : cp(e);
function dp(e) {
  const t = Bn(e);
  return iu(t)(t.values.map((i, r) => up(i, t.split[r])));
}
const Ye = {
  test: np,
  parse: ap,
  createTransformer: lp,
  getAnimatableNone: dp
};
function gr(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function fp({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = gr(l, a, e + 1 / 3), o = gr(l, a, e), s = gr(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function Li(e, t) {
  return (n) => n > 0 ? t : e;
}
const le = (e, t, n) => e + (t - e) * n, xr = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, hp = [es, zt, rn], pp = (e) => hp.find((t) => t.test(e));
function oa(e) {
  const t = pp(e);
  if (!t)
    return Yt(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === rn && (n = fp(n)), n;
}
const aa = (e, t) => {
  const n = oa(e), i = oa(t);
  if (!n || !i)
    return Li(e, t);
  const r = { ...n };
  return (o) => (r.red = xr(n.red, i.red, o), r.green = xr(n.green, i.green, o), r.blue = xr(n.blue, i.blue, o), r.alpha = le(n.alpha, i.alpha, o), zt.transform(r));
}, ts = /* @__PURE__ */ new Set(["none", "hidden"]);
function mp(e, t) {
  return ts.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function gp(e, t) {
  return (n) => le(e, t, n);
}
function so(e) {
  return typeof e == "number" ? gp : typeof e == "string" ? no(e) ? Li : Se.test(e) ? aa : bp : Array.isArray(e) ? ru : typeof e == "object" ? Se.test(e) ? aa : xp : Li;
}
function ru(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => so(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function xp(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = so(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function yp(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const bp = (e, t) => {
  const n = Ye.createTransformer(t), i = Bn(e), r = Bn(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? ts.has(e) && !r.values.length || ts.has(t) && !i.values.length ? mp(e, t) : Yn(ru(yp(i, r), r.values), n) : (Yt(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Li(e, t));
}, la = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function vp(e, t) {
  const n = la.exec(e);
  if (!n)
    return;
  const i = la.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => dn(le(o, s, a)) + r;
}
function oo(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return le(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = vp(e, t);
    if (r)
      return r;
  }
  return so(e)(e, t);
}
const wp = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => oe.update(t, n),
    stop: () => wt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Ne.isProcessing ? Ne.timestamp : Re.now()
  };
}, su = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, ao = 2e4;
function lo(e, t = 50, n = ao, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function ou(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(lo(i), ao);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Ke(r)
  };
}
const me = {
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
function ns(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const kp = 12;
function Np(e, t, n) {
  let i = n;
  for (let r = 1; r < kp; r++)
    i = i - e(i) / t(i);
  return i;
}
const yr = 1e-3;
function Tp({ duration: e = me.duration, bounce: t = me.bounce, velocity: n = me.velocity, mass: i = me.mass }) {
  let r, o;
  Yt(e <= /* @__PURE__ */ _e(me.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = ot(me.minDamping, me.maxDamping, s), e = ot(me.minDuration, me.maxDuration, /* @__PURE__ */ Ke(e)), s < 1 ? (r = (c) => {
    const f = c * s, d = f * e, h = f - n, p = ns(c, s), m = Math.exp(-d);
    return yr - h / p * m;
  }, o = (c) => {
    const d = c * s * e, h = d * n + n, p = s * s * c * c * e, m = Math.exp(-d), x = ns(c * c, s);
    return (-r(c) + yr > 0 ? -1 : 1) * ((h - p) * m) / x;
  }) : (r = (c) => {
    const f = Math.exp(-c * e), d = (c - n) * e + 1;
    return -yr + f * d;
  }, o = (c) => {
    const f = Math.exp(-c * e), d = (n - c) * (e * e);
    return f * d;
  });
  const a = 5 / e, l = Np(r, o, a);
  if (e = /* @__PURE__ */ _e(e), isNaN(l))
    return {
      stiffness: me.stiffness,
      damping: me.damping,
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
const au = ["duration", "bounce"], lu = ["stiffness", "damping", "mass"];
function Ri(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Sp(e) {
  let t = {
    velocity: me.velocity,
    stiffness: me.stiffness,
    damping: me.damping,
    mass: me.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Ri(e, lu) && Ri(e, au))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * ot(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: me.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = Tp({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: me.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function zn(e = me.visualDuration, t = me.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: f, isResolvedFromDuration: d } = Sp({
    ...n,
    velocity: -/* @__PURE__ */ Ke(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ Ke(Math.sqrt(s / l)), m = h * p, x = {
    target: r,
    delta: r - i,
    velocity: f || 0,
    restSpeed: 0,
    restDelta: 0
  }, v = () => {
    const A = Math.abs(x.delta) < 5;
    x.restSpeed = n.restSpeed || (A ? me.restSpeed.granular : me.restSpeed.default), x.restDelta = n.restDelta || (A ? me.restDelta.granular : me.restDelta.default);
  };
  v();
  let w, N, k;
  if (h < 1) {
    const A = ns(p, h), C = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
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
      const y = Math.exp(-m * L), B = Math.min(A * L, 300);
      return x.target - y * ((x.velocity + m * x.delta) * Math.sinh(B) + A * x.delta * Math.cosh(B)) / A;
    };
    const C = { P: 0, sinh: 0, cosh: 0 };
    k = () => {
      C.P = (x.velocity + m * x.delta) / A, C.sinh = m * C.P - x.delta * A, C.cosh = m * x.delta - C.P * A;
    }, N = (L) => {
      const y = Math.exp(-m * L), B = Math.min(A * L, 300);
      return y * (C.sinh * Math.sinh(B) + C.cosh * Math.cosh(B));
    };
  }
  k();
  const S = !Ri(n, lu) && Ri(n, au), M = d && c || null, D = {
    calculatedDuration: M,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (A, C) => {
      x.target = A[A.length - 1], x.delta = x.target - A[0], x.velocity = S ? 0 : -/* @__PURE__ */ Ke(C), n.restSpeed && n.restDelta || v(), D.calculatedDuration = M, o.done = !1, k();
    },
    velocity: (A) => /* @__PURE__ */ _e(N(A)),
    next: (A) => {
      const C = w(A);
      if (d)
        o.done = A >= c;
      else {
        const L = /* @__PURE__ */ _e(N(A));
        o.done = Math.abs(L) <= x.restSpeed && Math.abs(x.target - C) <= x.restDelta;
      }
      return o.value = o.done ? x.target : C, o;
    },
    toString: () => {
      const A = Math.min(lo(D), ao), C = su((L) => D.next(A * L).value, A, 30);
      return A + "ms " + C;
    },
    toTransition: () => {
    }
  };
  return D;
}
zn.applyToOptions = (e) => {
  const t = ou(e, 100, zn);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ _e(t.duration), e.type = "keyframes", e;
};
function is({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: f }) {
  const d = e[0], h = {
    done: !1,
    value: d
  }, p = (A) => A < a || A > l, m = (A) => a === void 0 ? l : l === void 0 || Math.abs(a - A) < Math.abs(l - A) ? a : l;
  let x = n * t;
  const v = d + x, w = s === void 0 ? v : s(v);
  w !== v && (x = w - d);
  const N = (A) => -x * Math.exp(-A / i), k = (A) => {
    const C = N(A);
    h.done = Math.abs(C) <= c, h.value = h.done ? w : w + C;
  };
  let S, M;
  const D = (A) => {
    p(h.value) && (S = A, M = zn({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -N(A) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: f
    }));
  };
  return D(0), {
    calculatedDuration: null,
    next: (A) => {
      let C = !1;
      return !M && S === void 0 && (C = !0, k(A), D(A)), S !== void 0 && A >= S ? M.next(A - S) : (!C && k(A), h);
    }
  };
}
function Cp(e, t, n) {
  const i = [], r = n || vt.mix || oo, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || st : t;
      a = Yn(l, a);
    }
    i.push(a);
  }
  return i;
}
function cu(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (Xe(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Cp(t, i, r), l = a.length, c = (f) => {
    if (s && f < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(f < e[d + 1]); d++)
        ;
    const h = /* @__PURE__ */ hn(e[d], e[d + 1], f);
    return a[d](h);
  };
  return n ? (f) => c(ot(e[0], e[o - 1], f)) : c;
}
function uu(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ hn(0, t, i);
    e.push(le(n, 1, r));
  }
}
function du(e) {
  const t = [0];
  return uu(t, e.length - 1), t;
}
function Ap(e, t) {
  return e.map((n) => n * t);
}
function Mp(e, t) {
  return e.map(() => t || Hc).splice(0, e.length - 1);
}
function sn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Gc(i) ? i.map(na) : na(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, f = l === c ? void 0 : (vt.mix || oo)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (o.value = f ? f(r(e > 0 ? ot(0, 1, d / e) : 1)) : c, o.done = d >= e, o)
    };
  }
  const s = Ap(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : du(t),
    e
  ), a = cu(s, t, {
    ease: Array.isArray(r) ? r : Mp(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const Pp = 5;
function Ep(e, t, n) {
  const i = Math.max(t - Pp, 0);
  return /* @__PURE__ */ $c(n - e(i), t - i);
}
function Dp(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Ep((i) => e.next(i).value, t, e.next(t).value);
}
const Lp = (e) => e !== null;
function Yi(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(Lp), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Rp = {
  decay: is,
  inertia: is,
  tween: sn,
  keyframes: sn,
  spring: zn
};
function fu(e) {
  typeof e.type == "string" && (e.type = Rp[e.type]);
}
function hu(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Re.now(),
    frameTimestamp: Ne.timestamp,
    frameIsProcessing: Ne.isProcessing
  };
}
function pu(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...hu("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Vp(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...hu("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class co {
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
const Fp = (e) => e / 100;
class Vi extends co {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Re.now() && this.tick(Re.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), pu(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    fu(t);
    const { type: n = sn, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || sn;
    process.env.NODE_ENV !== "production" && l !== sn && Xe(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== sn && typeof a[0] != "number" && (this.mixKeyframes = Yn(Fp, oo(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = lo(c));
    const { calculatedDuration: f } = c;
    this.calculatedDuration = f, this.resolvedDuration = f + r, this.totalDuration = this.resolvedDuration * (i + 1) - r, this.generator = c;
  }
  updateTime(t) {
    const n = Math.round(t - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = n;
  }
  tick(t, n = !1) {
    const { generator: i, totalDuration: r, mixKeyframes: o, mirroredGenerator: s, resolvedDuration: a, calculatedDuration: l } = this;
    if (this.startTime === null)
      return i.next(0);
    const { delay: c = 0, keyframes: f, repeat: d, repeatType: h, repeatDelay: p, type: m, onUpdate: x, finalKeyframe: v } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const w = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), N = this.playbackSpeed >= 0 ? w < 0 : w > r;
    this.currentTime = Math.max(w, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let k = this.currentTime, S = i;
    if (d) {
      const C = Math.min(this.currentTime, r) / a;
      let L = Math.floor(C), y = C % 1;
      !y && C >= 1 && (y = 1), y === 1 && L--, L = Math.min(L, d + 1), L % 2 && (h === "reverse" ? (y = 1 - y, p && (y -= p / a)) : h === "mirror" && (S = s)), k = ot(0, 1, y) * a;
    }
    let M;
    N ? (this.delayState.value = f[0], M = this.delayState) : M = S.next(k), o && !N && (M.value = o(M.value));
    let { done: D } = M;
    !N && l !== null && (D = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const A = this.holdTime === null && (this.state === "finished" || this.state === "running" && D);
    return A && m !== is && (M.value = Yi(f, this.options, v, this.speed)), x && x(M.value), A && this.finish(), M;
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
    return /* @__PURE__ */ Ke(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Ke(t);
  }
  get time() {
    return /* @__PURE__ */ Ke(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ _e(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Dp(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(Re.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Ke(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = wp, startTime: n } = this.options;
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
const Ip = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function $p(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(io) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = Ip.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const Op = /\b([a-z-]*)\(.*?\)/gu, rs = {
  ...Ye,
  getAnimatableNone: (e) => {
    const t = e.match(Op);
    return t ? t.map($p).join(" ") : e;
  }
}, ss = {
  ...Ye,
  getAnimatableNone: (e) => {
    const t = Ye.parse(e);
    return Ye.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, ca = {
  ...yn,
  transform: Math.round
}, os = {
  rotate: xt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: xt,
  rotateX: xt,
  rotateY: xt,
  rotateZ: xt,
  scale: ai,
  scaleX: ai,
  scaleY: ai,
  scaleZ: ai,
  skew: xt,
  skewX: xt,
  skewY: xt,
  distance: U,
  translateX: U,
  translateY: U,
  translateZ: U,
  x: U,
  y: U,
  z: U,
  perspective: U,
  transformPerspective: U,
  opacity: On,
  originX: ra,
  originY: ra,
  originZ: U
}, ht = {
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
  ...os,
  zIndex: ca,
  // SVG
  fillOpacity: On,
  strokeOpacity: On,
  numOctaves: ca
}, Bp = {
  ...ht,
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
  filter: rs,
  WebkitFilter: rs,
  mask: ss,
  WebkitMask: ss
}, mu = (e) => Bp[e], zp = /* @__PURE__ */ new Set([rs, ss]);
function uo(e, t) {
  let n = mu(e);
  return zp.has(n) || (n = Ye), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function jp(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const jt = (e) => e * 180 / Math.PI, as = (e) => {
  const t = jt(Math.atan2(e[1], e[0]));
  return ls(t);
}, _p = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: as,
  rotateZ: as,
  skewX: (e) => jt(Math.atan(e[1])),
  skewY: (e) => jt(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, ls = (e) => (e = e % 360, e < 0 && (e += 360), e), ua = as, da = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), fa = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), Up = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: da,
  scaleY: fa,
  scale: (e) => (da(e) + fa(e)) / 2,
  rotateX: (e) => ls(jt(Math.atan2(e[6], e[5]))),
  rotateY: (e) => ls(jt(Math.atan2(-e[2], e[0]))),
  rotateZ: ua,
  rotate: ua,
  skewX: (e) => jt(Math.atan(e[4])),
  skewY: (e) => jt(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function cs(e) {
  return e.includes("scale") ? 1 : 0;
}
function us(e, t) {
  if (!e || e === "none")
    return cs(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = Up, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = _p, r = a;
  }
  if (!r)
    return cs(t);
  const o = i[t], s = r[1].split(",").map(Wp);
  return typeof o == "function" ? o(s) : s[o];
}
const gu = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return us(n, t);
};
function Wp(e) {
  return parseFloat(e.trim());
}
const Pt = [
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
], Tt = /* @__PURE__ */ new Set([...Pt, "pathRotation"]), ha = (e) => e === yn || e === U, Hp = /* @__PURE__ */ new Set(["x", "y", "z"]), Gp = Pt.filter((e) => !Hp.has(e));
function qp(e) {
  const t = [];
  return Gp.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const Kp = /* @__PURE__ */ new Set(["bottom", "right"]);
function pa(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const _t = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => pa(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => pa(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => us(e, "x"),
  y: ({ transform: e }) => us(e, "y")
};
_t.translateX = _t.x;
_t.translateY = _t.y;
const Ut = /* @__PURE__ */ new Set();
let ds = !1, fs = !1, hs = !1;
function xu() {
  if (fs) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    Ut.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), Kp.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = qp(r);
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
  fs = !1, ds = !1, Ut.forEach((e) => e.complete(hs)), Ut.clear();
}
function yu() {
  Ut.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (fs = !0);
  });
}
function Yp() {
  hs = !0, yu(), xu(), hs = !1;
}
function Xp(e, t, n) {
  if (typeof e == "string") {
    if (Xs(e) || Zs(e))
      return parseFloat(e);
    if (!Ye.test(e) && Ye.test(n))
      return uo(t, n);
  }
  return e ?? void 0;
}
class fo {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Ut.add(this), ds || (ds = !0, oe.read(yu), oe.resolveKeyframes(xu))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = Xp(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    jp(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), Ut.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Ut.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const ho = (e) => e.startsWith("--");
function bu(e, t, n) {
  ho(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Qp = {};
function vu(e, t) {
  const n = /* @__PURE__ */ Ic(e);
  return () => Qp[t] ?? n();
}
const Zp = /* @__PURE__ */ vu(() => window.ScrollTimeline !== void 0, "scrollTimeline"), wu = /* @__PURE__ */ vu(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Pn = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, ma = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Pn([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Pn([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Pn([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Pn([0.33, 1.53, 0.69, 0.99])
};
function ku(e, t) {
  if (e)
    return typeof e == "function" ? wu() ? su(e, t) : "ease-out" : /* @__PURE__ */ Kc(e) ? Pn(e) : Array.isArray(e) ? e.map((n) => ku(n, t) || ma.easeOut) : ma[e];
}
function Jp(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const f = {
    [t]: n
  };
  l && (f.offset = l);
  const d = ku(a, r);
  Array.isArray(d) && (f.easing = d);
  const h = {
    delay: i,
    duration: r,
    easing: Array.isArray(d) ? "linear" : d,
    fill: "both",
    iterations: o + 1,
    direction: s === "reverse" ? "alternate" : "normal"
  };
  return c && (h.pseudoElement = c), e.animate(f, h);
}
function po(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function em({ type: e, ...t }) {
  return po(e) && wu() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Nu extends co {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, Xe(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = em(t);
    this.animation = Jp(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const f = Yi(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(f), bu(n, i, f), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, pu(this, t, c);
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
    return /* @__PURE__ */ Ke(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Ke(t);
  }
  get time() {
    return /* @__PURE__ */ Ke(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ _e(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Zp() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), st) : r(this);
  }
}
const Tu = {
  anticipate: _c,
  backInOut: jc,
  circInOut: Wc
};
function tm(e) {
  return e in Tu;
}
function nm(e) {
  typeof e.ease == "string" && tm(e.ease) && (e.ease = Tu[e.ease]);
}
const br = 10;
class im extends Nu {
  constructor(t) {
    nm(t), fu(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Vi({
      ...s,
      autoplay: !1
    }), l = Math.max(br, Re.now() - this.startTime), c = ot(0, br, l - br), f = a.sample(l).value, { name: d } = this.options;
    o && d && bu(o, d, f), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, f, c), a.stop();
  }
}
const ga = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(Ye.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function rm(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function sm(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = ga(r, t), a = ga(o, t);
  return !s || !a ? (s !== a && Yt(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : rm(e) || (n === "spring" || po(n)) && i;
}
function ps(e) {
  e.duration = 0, e.type = "keyframes";
}
const ms = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), om = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function am(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && om.test(e[t]))
      return !0;
  return !1;
}
const xa = /* @__PURE__ */ new Set([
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
]), lm = /* @__PURE__ */ Ic(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function cm(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(ms.has(n) || xa.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: f } = t.owner.getProps();
  return lm() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (ms.has(n) || xa.has(n) && am(a)) && (n !== "transform" || !f) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const um = 40;
class dm extends co {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Re.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || fo;
    this.keyframeResolver = new a(n, (l, c, f) => this.onKeyframesResolved(l, c, s, !f), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: f } = i;
    this.resolvedAt = Re.now();
    let d = !0;
    sm(t, o, s, a) || (d = !1, (vt.instantAnimations || !l) && f?.(Yi(t, i, n)), t[0] = t[t.length - 1], ps(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > um ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = d && !c && cm(i);
    let x;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        x = new im(i);
      } catch {
        x = new Vi(i);
      }
    } else
      x = new Vi(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Yp()), this._animation;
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
class fm {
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
    return ya(this.animations, "duration");
  }
  get iterationDuration() {
    return ya(this.animations, "iterationDuration");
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
function ya(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class hm extends fm {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Su(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, f) => c.sortNodePosition(f)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const ba = 30, pm = (e) => !isNaN(parseFloat(e)), Dn = {
  current: void 0
};
class Ln {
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
    this.current = t, this.updatedAt = Re.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = pm(this.current));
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
    return process.env.NODE_ENV !== "production" && Ki(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Di())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Di(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return Dn.current && Dn.current.push(this), this.current;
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
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > ba)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, ba);
    return /* @__PURE__ */ $c(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function kt(e, t) {
  return new Ln(e, t);
}
function Cu(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function mo(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Cu(n, e) : n;
}
const mm = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, gm = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), xm = {
  type: "keyframes",
  duration: 0.8
}, ym = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, bm = (e, { keyframes: t }) => t.length > 2 ? xm : Tt.has(e) ? e.startsWith("scale") ? gm(t[1]) : mm : ym, vm = /* @__PURE__ */ new Set([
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
function wm(e) {
  for (const t in e)
    if (!vm.has(t))
      return !0;
  return !1;
}
const Xi = (e, t, n, i = {}, r, o) => (s) => {
  const a = mo(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ _e(l);
  const f = {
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
  wm(a) || Object.assign(f, bm(e, f)), f.duration && (f.duration = /* @__PURE__ */ _e(f.duration)), f.repeatDelay && (f.repeatDelay = /* @__PURE__ */ _e(f.repeatDelay)), f.from !== void 0 && (f.keyframes[0] = f.from);
  let d = !1;
  if ((f.type === !1 || f.duration === 0 && !f.repeatDelay) && (ps(f), f.delay === 0 && (d = !0)), (vt.instantAnimations || vt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, ps(f), f.delay = 0), f.allowFlatten = !a.type && !a.ease, d && !o && t.get() !== void 0) {
    const h = Yi(f.keyframes, a);
    if (h !== void 0) {
      oe.update(() => {
        f.onUpdate(h), f.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Vi(f) : new dm(f);
}, km = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Nm(e) {
  const t = km.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Tm = 4;
function Au(e, t, n = 1) {
  Xe(n <= Tm, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Nm(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return Xs(s) ? parseFloat(s) : s;
  }
  return no(r) ? Au(r, t, n + 1) : r;
}
function va(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function go(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = va(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = va(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function Wt(e, t, n) {
  const i = e.getProps();
  return go(i, t, n !== void 0 ? n : i.custom, e);
}
const xo = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Pt
]), gs = (e) => Array.isArray(e);
function Sm(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, kt(n));
}
function Cm(e) {
  return gs(e) ? e[e.length - 1] || 0 : e;
}
function Am(e, t) {
  const n = Wt(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = Cm(o[s]);
    Sm(e, s, a);
  }
}
const Ce = (e) => !!(e && e.getVelocity);
function Mm(e) {
  return !!(Ce(e) && e.add);
}
function xs(e, t) {
  const n = e.getValue("willChange");
  if (Mm(n))
    return n.add(t);
  if (!n && vt.WillChange) {
    const i = new vt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Zn(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Pm = "framerAppearId", Mu = "data-" + Zn(Pm);
function Pu(e) {
  return e.props[Mu];
}
const Em = typeof window < "u";
function Dm({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Eu(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Cu(o, l) : l;
  const c = o?.reduceMotion, f = o?.skipAnimations;
  i && (o = i);
  const d = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, d);
  for (const m in a) {
    const x = e.getValue(m, e.latestValues[m] ?? null), v = a[m];
    if (v === void 0 || h && Dm(h, m))
      continue;
    const w = {
      delay: n,
      ...mo(o || {}, m)
    };
    f && (w.skipAnimations = !0);
    const N = x.get();
    if (N !== void 0 && !x.isAnimating() && !Array.isArray(v) && v === N && !w.velocity) {
      oe.update(() => x.set(v));
      continue;
    }
    let k = !1;
    if (Em && window.MotionHandoffAnimation) {
      const D = Pu(e);
      if (D) {
        const A = window.MotionHandoffAnimation(D, m, oe);
        A !== null && (w.startTime = A, k = !0);
      }
    }
    xs(e, m);
    const S = c ?? e.shouldReduceMotion;
    x.start(Xi(m, x, v, S && xo.has(m) ? { type: !1 } : w, e, k));
    const M = x.animation;
    M && d.push(M);
  }
  if (s) {
    const m = () => oe.update(() => {
      s && Am(e, s);
    });
    d.length ? Promise.all(d).then(m) : m();
  }
  return d;
}
function ys(e, t, n = {}) {
  const i = Wt(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Eu(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: f, staggerDirection: d } = r;
    return Lm(e, t, l, c, f, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function Lm(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(ys(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + Su(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Rm(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => ys(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = ys(e, t, n);
  else {
    const r = typeof t == "function" ? Wt(e, t, n.custom) : t;
    i = Promise.all(Eu(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Vm = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Fm = (e) => (t) => t.test(e), Im = [yn, U, ft, xt, ep, Jh, Vm], wa = (e) => Im.find(Fm(e));
function $m(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Zs(e) : !0;
}
const Om = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Bm(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !Om.has(o) && op(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = uo(n, r));
}
class Du extends fo {
  constructor(t, n, i, r, o) {
    super(t, n, i, r, o, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, element: n, name: i } = this;
    if (!n || !n.current)
      return;
    super.readKeyframes();
    for (let f = 0; f < t.length; f++) {
      let d = t[f];
      if (typeof d == "string" && (d = d.trim(), no(d))) {
        const h = Au(d, n.current);
        h !== void 0 && (t[f] = h), f === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !xo.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = wa(r), a = wa(o), l = ia(r), c = ia(o);
    if (l !== c && _t[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (ha(s) && ha(a))
        for (let f = 0; f < t.length; f++) {
          const d = t[f];
          typeof d == "string" && (t[f] = parseFloat(d));
        }
      else _t[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || $m(t[r])) && i.push(r);
    i.length && Bm(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return _t[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const yo = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], bo = [];
function zm(e) {
  Xe(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Lu(e), bo.unshift(e);
}
function Lu(e) {
  qt(bo, e);
}
function jm(e) {
  return bo.find((t) => t.test(e));
}
function Ru(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const f = e(l), d = f.get();
    if (d !== void 0 && !f.isAnimating() && !Array.isArray(c) && c === d && !o) {
      oe.update(() => f.set(c));
      continue;
    }
    f.start(Xi(l, f, c, s && xo.has(l) ? { type: !1 } : n, i)), f.animation && r.push(f.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => oe.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function Vu(e, t, n, i, r) {
  return Ru((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = _m(l) ?? e.read(t, o, l), Xe(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = kt(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function _m(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function fn(e) {
  return Qs(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function bn(e) {
  return Qs(e) && "ownerSVGElement" in e;
}
const Nt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function vo(e, t, n) {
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
class Um {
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
function wo(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new Um(t);
    i.set(o, a);
    const l = [];
    for (const c in s) {
      const f = s[c], d = e(o, a, c, f);
      l.push(d);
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
const Wm = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, ka = {};
function Hm(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (ka[s] || (ka[s] = (Wm[s] || s) + "(")) + Nt(a, os[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Nt(r, os.pathRotation) + ")"), t || "none";
}
const Gm = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), vr = (e, t) => Nt(e.get(t)?.get(), ht[t]), ko = (e, t, n, i) => {
  let r, o;
  if (Tt.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => Pt.indexOf(a) - Pt.indexOf(l)));
    }
    t.get("transform") || (!fn(e) && !t.get("transformBox") && ko(e, t, "transformBox", new Ln("fill-box")), t.set("transform", new Ln("none"), () => {
      e.style.transform = Hm(t);
    })), o = t.get("transform");
  } else Gm.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Ln(""), () => {
    const s = vr(t, "originX") ?? "50%", a = vr(t, "originY") ?? "50%", l = vr(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : ho(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Nt(i.get(), ht[n]);
  };
  return t.set(n, i, r, o);
}, qm = (e) => fn(e) || bn(e), Fu = (e, t) => {
  if (Tt.has(t))
    return gu(e, t);
  const n = getComputedStyle(e), i = ho(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Km = /* @__PURE__ */ wo(ko, {
  test: qm,
  read: Fu
}), Ym = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Xm = Pt.length;
function Qm(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < Xm; s++) {
    const a = Pt[s], l = e[a];
    if (l === void 0)
      continue;
    let c = !0;
    if (typeof l == "number")
      c = l === (a.startsWith("scale") ? 1 : 0);
    else {
      const f = parseFloat(l);
      c = a.startsWith("scale") ? f === 1 : f === 0;
    }
    if (!c || n) {
      const f = Nt(l, ht[a]);
      if (!c) {
        r = !1;
        const d = Ym[a] || a;
        i += `${d}(${f}) `;
      }
      n && (t[a] = f);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${Nt(o, ht.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function No(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Tt.has(l)) {
      s = !0;
      continue;
    } else if (Qc(l)) {
      r[l] = c;
      continue;
    } else {
      const f = Nt(c, ht[l]);
      l.startsWith("origin") ? (a = !0, o[l] = f) : i[l] = f;
    }
  }
  if (t.transform || (s || n ? i.transform = Qm(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: f = 0 } = o;
    i.transformOrigin = `${l} ${c} ${f}`;
  }
}
const Zm = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Jm = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function eg(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? Zm : Jm;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const To = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Iu(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, f) {
  if (No(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: h } = e;
  for (const p of To)
    d[p] !== void 0 && (h[p] = d[p], delete d[p]);
  (h.transform || d.transformOrigin) && (h.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), h.transform && (h.transformBox = f?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && eg(d, r, o, s, !1);
}
function tg(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Na = (e, t, n, i, r = n) => {
  const o = tg(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = Zn(r));
  const s = ht[n] || ht[r], a = o ? () => {
    e[r] = Nt(i.get(), ht[n]);
  } : () => {
    const l = Nt(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function ng(e, t, n, i) {
  return oe.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Ln("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const ig = (e, t, n, i) => n.startsWith("path") ? ng(e, t, n, i) : n.startsWith("attr") ? Na(e, t, n, i, $u(n)) : (n in e.style ? ko : Na)(e, t, n, i), rg = (e, t) => Tt.has(t) ? ht[t]?.default || 0 : To.includes(t) ? Fu(e, t) : (t = $u(t), e.getAttribute(Zn(t)) ?? e.getAttribute(t) ?? void 0), sg = /* @__PURE__ */ wo(ig, {
  test: bn,
  read: rg
});
function $u(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Ou({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function og({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function ag(e, t) {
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
function wr(e) {
  return e === void 0 || e === 1;
}
function bs({ scale: e, scaleX: t, scaleY: n }) {
  return !wr(e) || !wr(t) || !wr(n);
}
function Ot(e) {
  return bs(e) || Bu(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Bu(e) {
  return Ta(e.x) || Ta(e.y);
}
function Ta(e) {
  return e && e !== "0%";
}
function Fi(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Sa(e, t, n, i, r) {
  return r !== void 0 && (e = Fi(e, r, i)), Fi(e, n, i) + t;
}
function vs(e, t = 0, n = 1, i, r) {
  e.min = Sa(e.min, t, n, i, r), e.max = Sa(e.max, t, n, i, r);
}
function zu(e, { x: t, y: n }) {
  vs(e.x, t.translate, t.scale, t.originPoint), vs(e.y, n.translate, n.scale, n.originPoint);
}
const Ca = 0.999999999999, Aa = 1.0000000000001;
function lg(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (ut(e.x, -o.scroll.offset.x), ut(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, zu(e, s)), i && Ot(o.latestValues) && vi(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < Aa && t.x > Ca && (t.x = 1), t.y < Aa && t.y > Ca && (t.y = 1);
}
function ut(e, t) {
  e.min += t, e.max += t;
}
function Ma(e, t, n, i, r = 0.5) {
  const o = le(e.min, e.max, r);
  vs(e, t, n, o, i);
}
function Pa(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function vi(e, t, n) {
  const i = n ?? e;
  Ma(e.x, Pa(t.x, i.x), t.scaleX, t.scale, t.originX), Ma(e.y, Pa(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function So(e, t) {
  return Ou(ag(e.getBoundingClientRect(), t));
}
function cg(e, t, n) {
  const i = So(e, n), { scroll: r } = t;
  return r && (ut(i.x, r.offset.x), ut(i.y, r.offset.y)), i;
}
const ug = {}, dg = (e) => bn(e) ? sg : Km;
class fg {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Du;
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
    return So(this.current);
  }
  getProps() {
    return ug;
  }
}
function hg(e, t, n, i) {
  if (i)
    return Ru((o) => i.getValue(o, null), t, n, i);
  const r = dg(e);
  return Vu(r, e, t, n, new fg(r, e));
}
const pg = /* @__PURE__ */ wo((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Qs(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Co } = /* @__PURE__ */ Yc(queueMicrotask, !1), it = {
  x: !1,
  y: !1
};
function ju() {
  return it.x || it.y;
}
function mg(e) {
  return e === "x" || e === "y" ? it[e] ? null : (it[e] = !0, () => {
    it[e] = !1;
  }) : it.x || it.y ? null : (it.x = it.y = !0, () => {
    it.x = it.y = !1;
  });
}
function _u(e, t) {
  const n = vo(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function gg(e) {
  return !(e.pointerType === "touch" || ju());
}
function xg(e, t, n = {}) {
  const [i, r, o] = _u(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const f = () => {
      s.removeEventListener("pointerleave", m);
    }, d = (v) => {
      c && (c(v), c = void 0), f();
    }, h = (v) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, d(v));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, m = (v) => {
      if (v.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        d(v);
      }
    }, x = (v) => {
      if (!gg(v))
        return;
      l = !1;
      const w = t(s, v);
      typeof w == "function" && (c = w, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", x, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const Uu = (e, t) => t ? e === t ? !0 : Uu(e, t.parentElement) : !1, Ao = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, yg = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function bg(e) {
  return yg.has(e.tagName) || e.isContentEditable === !0;
}
const vg = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function wg(e) {
  return vg.has(e.tagName) || e.isContentEditable === !0;
}
const wi = /* @__PURE__ */ new WeakSet();
function Ea(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function kr(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const kg = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Ea(() => {
    if (wi.has(n))
      return;
    kr(n, "down");
    const r = Ea(() => {
      kr(n, "up");
    }), o = () => kr(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Da(e) {
  return Ao(e) && !ju();
}
const La = /* @__PURE__ */ new WeakSet();
function Ng(e, t, n = {}) {
  const [i, r, o] = _u(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!Da(a) || La.has(a))
      return;
    wi.add(l), n.stopPropagation && La.add(a);
    const c = t(l, a), f = { ...r, capture: !0 }, d = (m, x) => {
      window.removeEventListener("pointerup", h, f), window.removeEventListener("pointercancel", p, f), wi.has(l) && wi.delete(l), Da(m) && typeof c == "function" && c(m, { success: x });
    }, h = (m) => {
      d(m, l === window || l === document || n.useGlobalTarget || Uu(l, m.target));
    }, p = (m) => {
      d(m, !1);
    };
    window.addEventListener("pointerup", h, f), window.addEventListener("pointercancel", p, f);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), fn(a) && (a.addEventListener("focus", (c) => kg(c, r)), !bg(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const ki = /* @__PURE__ */ new WeakMap();
let Ni;
const Wu = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : bn(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Tg = /* @__PURE__ */ Wu("inline", "width", "offsetWidth"), Sg = /* @__PURE__ */ Wu("block", "height", "offsetHeight");
function Cg({ target: e, borderBoxSize: t }) {
  ki.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Tg(e, t);
      },
      get height() {
        return Sg(e, t);
      }
    });
  });
}
function Ag(e) {
  e.forEach(Cg);
}
function Mg() {
  typeof ResizeObserver > "u" || (Ni = new ResizeObserver(Ag));
}
function Pg(e, t) {
  Ni || Mg();
  const n = vo(e);
  return n.forEach((i) => {
    let r = ki.get(i);
    r || (r = /* @__PURE__ */ new Set(), ki.set(i, r)), r.add(t), Ni?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = ki.get(i);
      r?.delete(t), r?.size || Ni?.unobserve(i);
    });
  };
}
const Ti = /* @__PURE__ */ new Set();
let on;
function Eg() {
  on = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Ti.forEach((t) => t(e));
  }, window.addEventListener("resize", on);
}
function Dg(e) {
  return Ti.add(e), on || Eg(), () => {
    Ti.delete(e), !Ti.size && typeof on == "function" && (window.removeEventListener("resize", on), on = void 0);
  };
}
function Ra(e, t) {
  return typeof e == "function" ? Dg(e) : Pg(e, t);
}
function Lg(e) {
  return bn(e) && e.tagName === "svg";
}
function Rg(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = cu(r, o, s);
  return t ? a(i) : a;
}
const Va = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), an = () => ({
  x: Va(),
  y: Va()
}), Fa = () => ({ min: 0, max: 0 }), ke = () => ({
  x: Fa(),
  y: Fa()
}), Hu = /* @__PURE__ */ new WeakMap();
function Qi(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function jn(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Mo = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Ii = ["initial", ...Mo];
function Zi(e) {
  if (Qi(e.animate))
    return !0;
  for (let t = 0; t < Ii.length; t++)
    if (jn(e[Ii[t]]))
      return !0;
  return !1;
}
function Gu(e) {
  return !!(Zi(e) || e.variants);
}
function Vg(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (Ce(r))
      e.addValue(i, r);
    else if (Ce(o))
      e.addValue(i, kt(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, kt(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const $i = { current: null }, Po = { current: !1 }, Fg = typeof window < "u";
function qu() {
  if (Po.current = !0, !!Fg)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => $i.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      $i.current = !1;
}
const Ia = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Oi = {};
function Ku(e) {
  Oi = e;
}
function Ig() {
  return Oi;
}
class $g {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = fo, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = Re.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, oe.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: f } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = f, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = Zi(n), this.isVariantNode = Gu(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && Ce(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Hu.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Po.current || qu(), this.shouldReduceMotion = $i.current), process.env.NODE_ENV !== "production" && Ki(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), wt(this.notifyUpdate), wt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && ms.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: f } = n.accelerate, d = new Nu({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ _e(f)
      }), h = s(d);
      this.valueSubscriptions.set(t, () => {
        h(), d.cancel();
      });
      return;
    }
    const i = Tt.has(t);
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
    for (t in Oi) {
      const n = Oi[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : ke();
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
    for (let i = 0; i < Ia.length; i++) {
      const r = Ia[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = Vg(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = kt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (Xs(i) || Zs(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !Ye.test(i) && Ye.test(n) && (i = uo(t, n))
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
      const o = go(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Ce(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Di()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Co.render(this.render);
  }
}
class Yu extends $g {
  constructor() {
    super(...arguments), this.KeyframeResolver = Du;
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
class Et {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Xu(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function $a(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const kn = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (U.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = $a(e, t.target.x), i = $a(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, Og = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = Ye.parse(e);
    if (r.length > 5)
      return i;
    const o = Ye.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = le(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, ws = {
  borderRadius: {
    ...kn,
    applyTo: [...yo]
  },
  borderTopLeftRadius: kn,
  borderTopRightRadius: kn,
  borderBottomLeftRadius: kn,
  borderBottomRightRadius: kn,
  boxShadow: Og
};
function Qu(e, { layout: t, layoutId: n }) {
  return Tt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!ws[e] || e === "opacity");
}
function Eo(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (Ce(i[s]) || r && Ce(r[s]) || Qu(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function Bg(e) {
  return window.getComputedStyle(e);
}
class zg extends Yu {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Xu;
  }
  mount(t) {
    Xe(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Tt.has(n))
      return this.projection?.isProjecting ? cs(n) : gu(t, n);
    {
      const i = Bg(t), r = (Qc(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return So(t, n);
  }
  build(t, n, i) {
    No(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Eo(t, n, i);
  }
}
const Zu = /* @__PURE__ */ new Set([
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
]), Ju = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function jg(e, t, n, i) {
  Xu(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Zu.has(r) ? r : Zn(r), t.attrs[r]);
}
function ed(e, t, n) {
  const i = Eo(e, t, n);
  for (const r in e)
    if (Ce(e[r]) || Ce(t[r])) {
      const o = Pt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class _g extends Yu {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ke;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Tt.has(n)) {
      const i = mu(n);
      return i && i.default || 0;
    }
    if (To.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Zu.has(n) ? n : Zn(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return ed(t, n, i);
  }
  build(t, n, i) {
    Iu(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    jg(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Ju(t.tagName), super.mount(t);
  }
}
const Ug = Ii.length;
function td(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? td(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Ug; n++) {
    const i = Ii[n], r = e.props[i];
    (jn(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function nd(e, t) {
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
const Wg = [...Mo].reverse(), Hg = Mo.length;
function Gg(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Rm(e, n, i)));
}
function qg(e) {
  let t = Gg(e), n = Oa(), i = !0, r = !1;
  const o = (c) => (f, d) => {
    const h = Wt(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: p, transitionEnd: m, ...x } = h;
      f = { ...f, ...x, ...m };
    }
    return f;
  };
  function s(c) {
    t = c(e);
  }
  function a(c) {
    const { props: f } = e, d = td(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, x = 1 / 0;
    for (let w = 0; w < Hg; w++) {
      const N = Wg[w], k = n[N], S = f[N] !== void 0 ? f[N] : d[N], M = jn(S), D = N === c ? k.isActive : null;
      D === !1 && (x = w);
      let A = S === d[N] && S !== f[N] && M;
      if (A && (i || r) && e.manuallyAnimateOnMount && (A = !1), k.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !k.isActive && D === null || // If we didn't and don't have any defined prop for this animation type
      !S && !k.prevProp || // Or if the prop doesn't define an animation
      Qi(S) || typeof S == "boolean")
        continue;
      if (N === "exit" && k.isActive && D !== !0) {
        k.prevResolvedValues && (m = {
          ...m,
          ...k.prevResolvedValues
        });
        continue;
      }
      const C = Kg(k.prevProp, S);
      let L = C || // If we're making this variant active, we want to always make it active
      N === c && k.isActive && !A && M || // If we removed a higher-priority variant (i is in reverse order)
      w > x && M, y = !1;
      const B = Array.isArray(S) ? S : [S];
      let _ = B.reduce(o(N), {});
      D === !1 && (_ = {});
      const { prevResolvedValues: $ = {} } = k, ee = {
        ...$,
        ..._
      }, j = (G) => {
        L = !0, p.has(G) && (y = !0, p.delete(G)), k.needsAnimating[G] = !0;
        const F = e.getValue(G);
        F && (F.liveStyle = !1);
      };
      for (const G in ee) {
        const F = _[G], Y = $[G];
        if (m.hasOwnProperty(G))
          continue;
        let ie = !1;
        gs(F) && gs(Y) ? ie = !nd(F, Y) || C : ie = F !== Y, ie ? F != null ? j(G) : p.add(G) : F !== void 0 && p.has(G) ? j(G) : k.protectedKeys[G] = !0;
      }
      k.prevProp = S, k.prevResolvedValues = _, k.isActive && (m = { ...m, ..._ }), (i || r) && e.blockInitialAnimation && (L = !1);
      const se = A && C;
      L && (!se || y) && h.push(...B.map((G) => {
        const F = { type: N };
        if (typeof G == "string" && (i || r) && !se && e.manuallyAnimateOnMount && e.parent) {
          const { parent: Y } = e, ie = Wt(Y, G);
          if (Y.enteringChildren && ie) {
            const { delayChildren: xe } = ie.transition || {};
            F.delay = Su(Y.enteringChildren, e, xe);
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
      if (typeof f.initial != "boolean") {
        const N = Wt(e, Array.isArray(f.initial) ? f.initial[0] : f.initial);
        N && N.transition && (w.transition = N.transition);
      }
      p.forEach((N) => {
        const k = e.getBaseTarget(N), S = e.getValue(N);
        S && (S.liveStyle = !0), w[N] = k ?? null;
      }), h.push({ animation: w });
    }
    let v = !!h.length;
    return i && (f.initial === !1 || f.initial === f.animate) && !e.manuallyAnimateOnMount && (v = !1), i = !1, r = !1, v ? t(h) : Promise.resolve();
  }
  function l(c, f) {
    if (n[c].isActive === f)
      return Promise.resolve();
    e.variantChildren?.forEach((h) => h.animationState?.setActive(c, f)), n[c].isActive = f;
    const d = a(c);
    for (const h in n)
      n[h].protectedKeys = {};
    return d;
  }
  return {
    animateChanges: a,
    setActive: l,
    setAnimateFunction: s,
    getState: () => n,
    reset: () => {
      n = Oa(), r = !0;
    }
  };
}
function Kg(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !nd(t, e) : !1;
}
function Rt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Oa() {
  return {
    animate: Rt(!0),
    whileInView: Rt(),
    whileHover: Rt(),
    whileTap: Rt(),
    whileDrag: Rt(),
    whileFocus: Rt(),
    exit: Rt()
  };
}
function ks(e, t) {
  e.min = t.min, e.max = t.max;
}
function nt(e, t) {
  ks(e.x, t.x), ks(e.y, t.y);
}
function Ba(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const id = 1e-4, Yg = 1 - id, Xg = 1 + id, rd = 0.01, Qg = 0 - rd, Zg = 0 + rd;
function $e(e) {
  return e.max - e.min;
}
function Jg(e, t, n) {
  return Math.abs(e - t) <= n;
}
function za(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = le(t.min, t.max, e.origin), e.scale = $e(n) / $e(t), e.translate = le(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Yg && e.scale <= Xg || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Qg && e.translate <= Zg || isNaN(e.translate)) && (e.translate = 0);
}
function Rn(e, t, n, i) {
  za(e.x, t.x, n.x, i ? i.originX : void 0), za(e.y, t.y, n.y, i ? i.originY : void 0);
}
function ja(e, t, n, i = 0) {
  const r = i ? le(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + $e(t);
}
function e0(e, t, n, i) {
  ja(e.x, t.x, n.x, i?.x), ja(e.y, t.y, n.y, i?.y);
}
function _a(e, t, n, i = 0) {
  const r = i ? le(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + $e(t);
}
function Bi(e, t, n, i) {
  _a(e.x, t.x, n.x, i?.x), _a(e.y, t.y, n.y, i?.y);
}
function Ua(e, t, n, i, r) {
  return e -= t, e = Fi(e, 1 / n, i), r !== void 0 && (e = Fi(e, 1 / r, i)), e;
}
function t0(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (ft.test(t) && (t = parseFloat(t), t = le(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = le(o.min, o.max, i);
  e === o && (a -= t), e.min = Ua(e.min, t, n, a, r), e.max = Ua(e.max, t, n, a, r);
}
function Wa(e, t, [n, i, r], o, s) {
  t0(e, t[n], t[i], t[r], t.scale, o, s);
}
const n0 = ["x", "scaleX", "originX"], i0 = ["y", "scaleY", "originY"];
function Ha(e, t, n, i) {
  Wa(e.x, t, n0, n ? n.x : void 0, i ? i.x : void 0), Wa(e.y, t, i0, n ? n.y : void 0, i ? i.y : void 0);
}
function Ga(e) {
  return e.translate === 0 && e.scale === 1;
}
function sd(e) {
  return Ga(e.x) && Ga(e.y);
}
function qa(e, t) {
  return e.min === t.min && e.max === t.max;
}
function r0(e, t) {
  return qa(e.x, t.x) && qa(e.y, t.y);
}
function Ka(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function od(e, t) {
  return Ka(e.x, t.x) && Ka(e.y, t.y);
}
function Ya(e) {
  return $e(e.x) / $e(e.y);
}
function Xa(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function ct(e) {
  return [e("x"), e("y")];
}
function s0(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: f, pathRotation: d, rotateX: h, rotateY: p, skewX: m, skewY: x } = n;
    c && (i = `perspective(${c}px) ${i}`), f && (i += `rotate(${f}deg) `), d && (i += `rotate(${d}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), x && (i += `skewY(${x}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const o0 = yo.length, Qa = (e) => typeof e == "string" ? parseFloat(e) : e, Za = (e) => typeof e == "number" || U.test(e);
function a0(e, t, n, i, r, o) {
  r ? (e.opacity = le(0, n.opacity ?? 1, l0(i)), e.opacityExit = le(t.opacity ?? 1, 0, c0(i))) : o && (e.opacity = le(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < o0; s++) {
    const a = yo[s];
    let l = Ja(t, a), c = Ja(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Za(l) === Za(c) ? (e[a] = Math.max(le(Qa(l), Qa(c), i), 0), (ft.test(c) || ft.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = le(t.rotate || 0, n.rotate || 0, i));
}
function Ja(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const l0 = /* @__PURE__ */ ad(0, 0.5, Uc), c0 = /* @__PURE__ */ ad(0.5, 0.95, st);
function ad(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ hn(e, t, i));
}
function ld(e, t, n) {
  const i = Ce(e) ? e : kt(e);
  return i.start(Xi("", i, t, n)), i.animation;
}
function _n(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const u0 = (e, t) => e.depth - t.depth;
class d0 {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Ys(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    qt(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(u0), this.isDirty = !1, this.children.forEach(t);
  }
}
function f0(e, t) {
  const n = Re.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (wt(i), e(o - t));
  };
  return oe.setup(i, !0), () => wt(i);
}
function Si(e) {
  return Ce(e) ? e.get() : e;
}
class h0 {
  constructor() {
    this.members = [];
  }
  add(t) {
    Ys(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (qt(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (qt(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const Ci = {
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
}, Nr = ["", "X", "Y", "Z"], p0 = 1e3;
let m0 = 0;
function Tr(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function cd(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Pu(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", oe, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && cd(i);
}
function ud({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = m0++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(y0), this.nodes.forEach(T0), this.nodes.forEach(S0), this.nodes.forEach(b0);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new d0());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new Di()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = bn(s) && !Lg(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let f, d = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        oe.read(() => {
          d = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== d && (d = p, this.root.updateBlockedByResize = !0, f && f(), f = f0(h, 250), Ci.hasAnimatedSinceResize && (Ci.hasAnimatedSinceResize = !1, this.nodes.forEach(nl)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: f, hasLayoutChanged: d, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || E0, { onLayoutAnimationStart: x, onLayoutAnimationComplete: v } = c.getProps(), w = !this.targetLayout || !od(this.targetLayout, p), N = !d && h;
        if (this.options.layoutRoot || this.resumeFrom || N || d && (w || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const k = {
            ...mo(m, "layout"),
            onPlay: x,
            onComplete: v
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (k.delay = 0, k.type = !1), this.startAnimation(k), this.setAnimationOrigin(f, N, k.path);
        } else
          d || nl(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), wt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(C0), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && cd(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
        return;
      this.isLayoutDirty = !0;
      for (let f = 0; f < this.path.length; f++) {
        const d = this.path[f];
        d.shouldResetTransform = !0, (typeof d.latestValues.x == "string" || typeof d.latestValues.y == "string") && (d.isLayoutDirty = !0), d.updateScroll("snapshot"), d.options.layoutRoot && d.willUpdate(!1);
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(w0), this.nodes.forEach(el);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(tl);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(k0), this.nodes.forEach(N0), this.nodes.forEach(g0), this.nodes.forEach(x0)) : this.nodes.forEach(tl), this.clearAllSnapshots();
      const a = Re.now();
      Ne.delta = ot(0, 1e3 / 60, a - Ne.timestamp), Ne.timestamp = a, Ne.isProcessing = !0, pr.update.process(Ne), pr.preRender.process(Ne), pr.render.process(Ne), Ne.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Co.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(v0), this.sharedNodes.forEach(A0);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !$e(this.snapshot.measuredBox.x) && !$e(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = ke()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !sd(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, f = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || Ot(this.latestValues) || f) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), D0(l), {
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
        return ke();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(L0))) {
        const { scroll: c } = this.root;
        c && (ut(a.x, c.offset.x), ut(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = ke();
      if (nt(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: f, options: d } = c;
        c !== this.root && f && d.layoutScroll && (f.wasRoot && nt(a, s), ut(a.x, f.offset.x), ut(a.y, f.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || ke();
      nt(c, s);
      for (let f = 0; f < this.path.length; f++) {
        const d = this.path[f];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (ut(c.x, -d.scroll.offset.x), ut(c.y, -d.scroll.offset.y)), Ot(d.latestValues) && vi(c, d.latestValues, d.layout?.layoutBox);
      }
      return Ot(this.latestValues) && vi(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = ke();
      nt(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!Ot(c.latestValues))
          continue;
        let f;
        c.instance && (bs(c.latestValues) && c.updateSnapshot(), f = ke(), nt(f, c.measurePageBox())), Ha(a, c.latestValues, c.snapshot?.layoutBox, f);
      }
      return Ot(this.latestValues) && Ha(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Ne.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(s = !1) {
      const a = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = a.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = a.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = a.isSharedProjectionDirty);
      const l = !!this.resumingFrom || this !== a;
      if (!(s || l && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
        return;
      const { layout: f, layoutId: d } = this.options;
      if (!this.layout || !(f || d))
        return;
      this.resolvedRelativeTargetAt = Ne.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ke(), this.targetWithTransforms = ke()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), e0(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : nt(this.target, this.layout.layoutBox), zu(this.target, this.targetDelta)) : nt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || bs(this.parent.latestValues) || Bu(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ke(), this.relativeTargetOrigin = ke(), Bi(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), nt(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Ne.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: f } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || f))
        return;
      nt(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, h = this.treeScale.y;
      lg(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = ke());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Ba(this.prevProjectionDelta.x, this.projectionDelta.x), Ba(this.prevProjectionDelta.y, this.projectionDelta.y)), Rn(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== h || !Xa(this.projectionDelta.x, this.prevProjectionDelta.x) || !Xa(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      const c = this.snapshot, f = c ? c.latestValues : {}, d = { ...this.latestValues }, h = an();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = ke(), m = c ? c.source : void 0, x = this.layout ? this.layout.source : void 0, v = m !== x, w = this.getStack(), N = !w || w.members.length <= 1, k = !!(v && !N && this.options.crossfade === !0 && !this.path.some(P0));
      this.animationProgress = 0;
      let S;
      const M = l?.interpolateProjection(s);
      this.mixTargetDelta = (D) => {
        const A = D / 1e3, C = M?.(A);
        C ? (h.x.translate = C.x, h.x.scale = le(s.x.scale, 1, A), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = C.y, h.y.scale = le(s.y.scale, 1, A), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (il(h.x, s.x, A), il(h.y, s.y, A)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Bi(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), M0(this.relativeTarget, this.relativeTargetOrigin, p, A), S && r0(this.relativeTarget, S) && (this.isProjectionDirty = !1), S || (S = ke()), nt(S, this.relativeTarget)), v && (this.animationValues = d, a0(d, f, this.latestValues, A, k, N)), C && C.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = C.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = A;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (wt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = oe.update(() => {
        Ci.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = kt(0)), this.motionValue.jump(0, !1), this.currentAnimation = ld(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), Vp(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(p0), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: f } = s;
      if (!(!a || !f || !l)) {
        if (this !== s && this.layout && l && dd(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          f = this.target || ke();
          const d = $e(this.layout.layoutBox.x);
          f.x.min = s.target.x.min, f.x.max = f.x.min + d;
          const h = $e(this.layout.layoutBox.y);
          f.y.min = s.target.y.min, f.y.max = f.y.min + h;
        }
        nt(a, f), vi(a, c), Rn(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new h0()), this.sharedNodes.get(s).add(a);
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
      l.z && Tr("z", s, c, this.animationValues);
      for (let f = 0; f < Nr.length; f++)
        Tr(`rotate${Nr[f]}`, s, c, this.animationValues), Tr(`skew${Nr[f]}`, s, c, this.animationValues);
      s.render();
      for (const f in c)
        s.setStaticValue(f, c[f]), this.animationValues && (this.animationValues[f] = c[f]);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = Si(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = Si(a?.pointerEvents) || ""), this.hasProjected && !Ot(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const f = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = s0(this.projectionDeltaWithTransform, this.treeScale, f);
      l && (d = l(f, d)), s.transform = d;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? f.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : f.opacityExit : s.opacity = c === this ? f.opacity !== void 0 ? f.opacity : "" : f.opacityExit !== void 0 ? f.opacityExit : 0;
      for (const m in ws) {
        if (f[m] === void 0)
          continue;
        const { correct: x, applyTo: v, isCSSVariable: w } = ws[m], N = d === "none" ? f[m] : x(f[m], c);
        if (v) {
          const k = v.length;
          for (let S = 0; S < k; S++)
            s[v[S]] = N;
        } else
          w ? this.options.visualElement.renderState.vars[m] = N : s[m] = N;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? Si(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(el), this.root.sharedNodes.clear();
    }
  };
}
function g0(e) {
  e.updateLayout();
}
function x0(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      ct((f) => {
        const d = o ? t.measuredBox[f] : t.layoutBox[f], h = $e(d);
        d.min = n[f].min, d.max = d.min + h;
      });
    else if (r === "x" || r === "y") {
      const f = r === "x" ? "y" : "x";
      ks(o ? t.measuredBox[f] : t.layoutBox[f], n[f]);
    } else dd(r, t.layoutBox, n) && ct((f) => {
      const d = o ? t.measuredBox[f] : t.layoutBox[f], h = $e(n[f]);
      d.max = d.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[f].max = e.relativeTarget[f].min + h);
    });
    const s = an();
    Rn(s, n, t.layoutBox);
    const a = an();
    o ? Rn(a, e.applyTransform(i, !0), t.measuredBox) : Rn(a, n, t.layoutBox);
    const l = !sd(s);
    let c = !1;
    if (!e.resumeFrom) {
      const f = e.getClosestProjectingParent();
      if (f && !f.resumeFrom) {
        const { snapshot: d, layout: h } = f;
        if (d && h) {
          const p = e.options.layoutAnchor || void 0, m = ke();
          Bi(m, t.layoutBox, d.layoutBox, p);
          const x = ke();
          Bi(x, n, h.layoutBox, p), od(m, x) || (c = !0), f.options.layoutRoot && (e.relativeTarget = x, e.relativeTargetOrigin = m, e.relativeParent = f);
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
function y0(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function b0(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function v0(e) {
  e.clearSnapshot();
}
function el(e) {
  e.clearMeasurements();
}
function w0(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function tl(e) {
  e.isLayoutDirty = !1;
}
function k0(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function N0(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function nl(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function T0(e) {
  e.resolveTargetDelta();
}
function S0(e) {
  e.calcProjection();
}
function C0(e) {
  e.resetSkewAndRotation();
}
function A0(e) {
  e.removeLeadSnapshot();
}
function il(e, t, n) {
  e.translate = le(t.translate, 0, n), e.scale = le(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function rl(e, t, n, i) {
  e.min = le(t.min, n.min, i), e.max = le(t.max, n.max, i);
}
function M0(e, t, n, i) {
  rl(e.x, t.x, n.x, i), rl(e.y, t.y, n.y, i);
}
function P0(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const E0 = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, sl = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), ol = sl("applewebkit/") && !sl("chrome/") ? Math.round : st;
function al(e) {
  e.min = ol(e.min), e.max = ol(e.max);
}
function D0(e) {
  al(e.x), al(e.y);
}
function dd(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Jg(Ya(t), Ya(n), 0.2);
}
function L0(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const R0 = ud({
  attachResizeListener: (e, t) => _n(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Sr = {
  current: void 0
}, fd = ud({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Sr.current) {
      const e = new R0({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Sr.current = e;
    }
    return Sr.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Ji = mn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function ll(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function V0(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = ll(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : ll(e[r], null);
        }
      };
  };
}
function F0(...e) {
  return Gi.useCallback(V0(...e), e);
}
class I0 extends Gi.Component {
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
function $0({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Qe(), a = R(null), l = R({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Ae(Ji), f = o !== !1 ? e.props?.ref ?? e?.ref : void 0, d = F0(a, f);
  return Os(() => {
    const { width: h, height: p, top: m, left: x, right: v, bottom: w, direction: N } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const k = N === "rtl", S = n === "left" ? k ? `right: ${v}` : `left: ${x}` : k ? `left: ${x}` : `right: ${v}`, M = i === "bottom" ? `bottom: ${w}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const D = document.createElement("style");
    c && (D.nonce = c);
    const A = r ?? document.head;
    return A.appendChild(D), D.sheet && D.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${S}px !important;
            ${M}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), A.contains(D) && A.removeChild(D);
    };
  }, [t]), u(I0, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : Gi.cloneElement(e, { ref: d }) });
}
const O0 = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const f = qn(B0), d = Qe(), h = R(n), p = R(i);
  $n(() => {
    h.current = n, p.current = i;
  });
  let m = !0, x = ve(() => (m = !1, {
    id: d,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (v) => {
      f.set(v, !0);
      for (const w of f.values())
        if (!w)
          return;
      i && i();
    },
    register: (v) => (f.set(v, !1), () => {
      f.delete(v), !h.current && !f.size && p.current?.();
    })
  }), [n, f, i]);
  return o && m && (x = { ...x }), ve(() => {
    f.forEach((v, w) => f.set(w, !1));
  }, [n]), Gi.useEffect(() => {
    !n && !f.size && i && i();
  }, [n]), e = u($0, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(Kn.Provider, { value: x, children: e });
};
function B0() {
  return /* @__PURE__ */ new Map();
}
function hd(e = !0) {
  const t = Ae(Kn);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Qe();
  z(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = ue(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function z0() {
  return j0(Ae(Kn));
}
function j0(e) {
  return e === null ? !0 : e.isPresent;
}
const li = (e) => e.key || "";
function cl(e) {
  const t = [];
  return Gf.forEach(e, (n) => {
    qf(n) && t.push(n);
  }), t;
}
const Me = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [f, d] = hd(s), h = ve(() => cl(e), [e]), p = s && !f ? [] : h.map(li), m = R(!0), x = R(h), v = qn(() => /* @__PURE__ */ new Map()), w = R(/* @__PURE__ */ new Set()), [N, k] = V(h), [S, M] = V(h);
  $n(() => {
    s && !f && !S.length && d?.();
  }, [f, s, S.length, d]), $n(() => {
    m.current = !1, x.current = h;
    for (let C = 0; C < S.length; C++) {
      const L = li(S[C]);
      p.includes(L) ? (v.delete(L), w.current.delete(L)) : v.get(L) !== !0 && v.set(L, !1);
    }
  }, [S, p.length, p.join("-")]);
  const D = [];
  if (h !== N) {
    let C = [...h], L = 0;
    for (const y of S) {
      const B = p.indexOf(li(y));
      B === -1 ? (C.splice(L++, 0, y), D.push(y)) : L = B + D.length + 1;
    }
    return o === "wait" && D.length && (C = D), M(cl(C)), k(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && S.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: A } = Ae(Ks);
  return u(Q, { children: S.map((C) => {
    const L = li(C), y = s && !f ? !1 : h === S || p.includes(L), B = () => {
      if (w.current.has(L))
        return;
      if (v.has(L))
        w.current.add(L), v.set(L, !0);
      else
        return;
      let _ = !0;
      v.forEach(($) => {
        $ || (_ = !1);
      }), _ && (A?.(), M(x.current), s && d?.(), i && i());
    };
    return u(O0, { isPresent: y, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: y ? void 0 : B, anchorX: a, anchorY: l, children: C }, L);
  }) });
}, pd = mn({ strict: !1 }), ul = {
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
let dl = !1;
function _0() {
  if (dl)
    return;
  const e = {};
  for (const t in ul)
    e[t] = {
      isEnabled: (n) => ul[t].some((i) => !!n[i])
    };
  Ku(e), dl = !0;
}
function md() {
  return _0(), Ig();
}
function U0(e) {
  const t = md();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Ku(t);
}
const er = /* @__PURE__ */ mn({});
function W0(e, t) {
  if (Zi(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || jn(n) ? n : void 0,
      animate: jn(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function H0(e) {
  const { initial: t, animate: n } = W0(e, Ae(er));
  return ve(() => ({ initial: t, animate: n }), [fl(t), fl(n)]);
}
function fl(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Do = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function gd(e, t, n) {
  for (const i in t)
    !Ce(t[i]) && !Qu(i, n) && (e[i] = t[i]);
}
function G0({ transformTemplate: e }, t) {
  return ve(() => {
    const n = Do();
    return No(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function q0(e, t) {
  const n = e.style || {}, i = {};
  return gd(i, n, e), Object.assign(i, G0(e, t)), i;
}
function K0(e, t) {
  const n = {}, i = q0(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const xd = () => ({
  ...Do(),
  attrs: {}
});
function Y0(e, t, n, i) {
  const r = ve(() => {
    const o = xd();
    return Iu(o, t, Ju(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    gd(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const X0 = /* @__PURE__ */ new Set([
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
function zi(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || X0.has(e);
}
function Q0(e, t) {
  return e.startsWith("on") ? !zi(e) : t?.(e) ?? !zi(e);
}
function Z0(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || Ce(e[o]) || (Q0(o, i) || n === !0 && zi(o) || !t && !zi(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const J0 = [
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
function Lo(e) {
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
      !!(J0.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function ex(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? Lo(e) ? Y0 : K0)(t, i, r, e), f = Z0(t, typeof e == "string", o, a), d = e !== Bs ? { ...f, ...c, ref: n } : {}, { children: h } = t, p = ve(() => Ce(h) ? h.get() : h, [h]);
  return Kf(e, {
    ...d,
    children: p
  });
}
function tx({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: nx(n, i, r, e),
    renderState: t()
  };
}
function nx(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = Si(o[h]);
  let { initial: s, animate: a } = e;
  const l = Zi(e), c = Gu(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let f = n ? n.initial === !1 : !1;
  f = f || s === !1;
  const d = f ? a : s;
  if (d && typeof d != "boolean" && !Qi(d)) {
    const h = Array.isArray(d) ? d : [d];
    for (let p = 0; p < h.length; p++) {
      const m = go(e, h[p]);
      if (m) {
        const { transitionEnd: x, transition: v, ...w } = m;
        for (const N in w) {
          let k = w[N];
          if (Array.isArray(k)) {
            const S = f ? k.length - 1 : 0;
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
const yd = (e) => (t, n) => {
  const i = Ae(er), r = Ae(Kn), o = () => tx(e, t, i, r);
  return n ? o() : qn(o);
}, ix = /* @__PURE__ */ yd({
  scrapeMotionValuesFromProps: Eo,
  createRenderState: Do
}), rx = /* @__PURE__ */ yd({
  scrapeMotionValuesFromProps: ed,
  createRenderState: xd
}), sx = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function ox(e, t, n) {
  const i = R(n);
  Os(() => {
    i.current = n;
  });
  const r = R(null);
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
const bd = mn({});
function en(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function ax(e, t, n, i, r, o) {
  const { visualElement: s } = Ae(er), a = Ae(pd), l = Ae(Kn), c = Ae(Ji), f = c.reducedMotion, d = c.skipAnimations, h = R(null), p = R(!1);
  i = i || a.renderer, !h.current && i && (h.current = i(e, {
    visualState: t,
    parent: s,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: f,
    skipAnimations: d,
    isSVG: o
  }), p.current && h.current && (h.current.manuallyAnimateOnMount = !0));
  const m = h.current, x = Ae(bd);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && lx(h.current, n, r, x);
  const v = R(!1);
  Os(() => {
    m && v.current && m.update(n, l);
  });
  const w = n[Mu], N = R(!!w && typeof window < "u" && !window.MotionHandoffIsComplete?.(w) && window.MotionHasOptimisedAnimation?.(w));
  return $n(() => {
    p.current = !0, m && (v.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), N.current && m.animationState && m.animationState.animateChanges());
  }), z(() => {
    m && (!N.current && m.animationState && m.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(w);
    }), N.current = !1), m.enteringChildren = void 0);
  }), m;
}
function lx(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: f, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : vd(e.parent)), e.projection.setOptions({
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
    crossfade: d,
    layoutScroll: l,
    layoutRoot: c,
    layoutAnchor: f
  });
}
function vd(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : vd(e.parent);
}
function Cr(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && U0(i);
  const o = n ? n === "svg" : Lo(e), s = o ? rx : ix;
  function a(c, f) {
    let d;
    const h = {
      ...Ae(Ji),
      ...c,
      layoutId: cx(c)
    }, { isStatic: p, isValidProp: m } = h, x = H0(c), v = s(c, p);
    if (!p && typeof window < "u") {
      ux(h, i);
      const w = dx(h);
      d = w.MeasureLayout, x.visualElement = ax(e, v, h, r, w.ProjectionNode, o);
    }
    return g(er.Provider, { value: x, children: [d && x.visualElement ? u(d, { visualElement: x.visualElement, ...h }) : null, ex(e, c, ox(v, x.visualElement, f), v, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = zs(a);
  return l[sx] = e, l;
}
function cx({ layoutId: e }) {
  const t = Ae(Ks).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function ux(e, t) {
  const n = Ae(pd).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Yt(!1, i, "lazy-strict-mode") : Xe(!1, i, "lazy-strict-mode");
  }
}
function dx(e) {
  const t = md(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function fx(e, t) {
  if (typeof Proxy > "u")
    return Cr;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => Cr(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && Ki(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, Cr(s, void 0, e, t)), n.get(s))
  });
}
const hx = (e, t) => t.isSVG ?? Lo(e) ? new _g(t) : new zg(t, {
  allowProjection: e !== Bs
});
class px extends Et {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = qg(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Qi(t) && (this.unmountControls = t.subscribe(this.node));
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
let mx = 0;
class gx extends Et {
  constructor() {
    super(...arguments), this.id = mx++, this.isExitComplete = !1;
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
          const a = Wt(this.node, o, s);
          if (a) {
            const { transition: l, transitionEnd: c, ...f } = a;
            for (const d in f)
              this.node.getValue(d)?.jump(f[d]);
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
const xx = {
  animation: {
    Feature: px
  },
  exit: {
    Feature: gx
  }
};
function Jn(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const yx = (e) => (t) => Ao(t) && e(t, Jn(t));
function Vn(e, t, n, i) {
  return _n(e, t, yx(n), i);
}
const wd = ({ current: e }) => e ? e.ownerDocument.defaultView : null, hl = (e, t) => Math.abs(e - t);
function bx(e, t) {
  const n = hl(e.x, t.x), i = hl(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const pl = /* @__PURE__ */ new Set(["auto", "scroll"]);
class kd {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = ci(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = Ar(this.lastMoveEventInfo, this.history), x = this.startEvent !== null, v = bx(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!x && !v)
        return;
      const { point: w } = m, { timestamp: N } = Ne;
      this.history.push({ ...w, timestamp: N });
      const { onStart: k, onMove: S } = this.handlers;
      x || (k && k(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), S && S(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, x) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = x, this.lastMoveEventInfo = ci(x, this.transformPagePoint), oe.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, x) => {
      this.end();
      const { onEnd: v, onSessionEnd: w, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const k = Ar(m.type === "pointercancel" ? this.lastMoveEventInfo : ci(x, this.transformPagePoint), this.history);
      this.startEvent && v && v(m, k), w && w(m, k);
    }, !Ao(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = Jn(t), c = ci(l, this.transformPagePoint), { point: f } = c, { timestamp: d } = Ne;
    this.history = [{ ...f, timestamp: d }];
    const { onSessionStart: h } = n;
    h && h(t, Ar(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = Yn(Vn(this.contextWindow, "pointermove", this.handlePointerMove, p), Vn(this.contextWindow, "pointerup", this.handlePointerUp, p), Vn(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (pl.has(i.overflowX) || pl.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), wt(this.updatePoint);
  }
}
function ci(e, t) {
  return t ? { point: t(e.point) } : e;
}
function ml(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Ar({ point: e }, t) {
  return {
    point: e,
    delta: ml(e, Nd(t)),
    offset: ml(e, vx(t)),
    velocity: wx(t, 0.1)
  };
}
function vx(e) {
  return e[0];
}
function Nd(e) {
  return e[e.length - 1];
}
function wx(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Nd(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ _e(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ _e(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Ke(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function kx(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? le(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? le(n, e, i.max) : Math.min(e, n)), e;
}
function gl(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Nx(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: gl(e.x, n, r),
    y: gl(e.y, t, i)
  };
}
function xl(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Tx(e, t) {
  return {
    x: xl(e.x, t.x),
    y: xl(e.y, t.y)
  };
}
function Sx(e, t) {
  let n = 0.5;
  const i = $e(e), r = $e(t);
  return r > i ? n = /* @__PURE__ */ hn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ hn(e.min, e.max - r, t.min)), ot(0, 1, n);
}
function Cx(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Ns = 0.35;
function Ax(e = Ns) {
  return e === !1 ? e = 0 : e === !0 && (e = Ns), {
    x: yl(e, "left", "right"),
    y: yl(e, "top", "bottom")
  };
}
function yl(e, t, n) {
  return {
    min: bl(e, t),
    max: bl(e, n)
  };
}
function bl(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const Mx = /* @__PURE__ */ new WeakMap();
class Px {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ke(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (d) => {
      n && this.snapToCursor(Jn(d).point), this.stopAnimation();
    }, s = (d, h) => {
      const { drag: p, dragPropagation: m, onDragStart: x } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = mg(p), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), ct((w) => {
        let N = this.getAxisMotionValue(w).get() || 0;
        if (ft.test(N)) {
          const { projection: k } = this.visualElement;
          if (k && k.layout) {
            const S = k.layout.layoutBox[w];
            S && (N = $e(S) * (parseFloat(N) / 100));
          }
        }
        this.originPoint[w] = N;
      }), x && oe.update(() => x(d, h), !1, !0), xs(this.visualElement, "transform");
      const { animationState: v } = this.visualElement;
      v && v.setActive("whileDrag", !0);
    }, a = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: x, onDrag: v } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: w } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = Dx(w), this.currentDirection !== null && x && x(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, w), this.updateAxis("y", h.point, w), this.visualElement.render(), v && oe.update(() => v(d, h), !1, !0);
    }, l = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h, this.stop(d, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: f } = this.getProps();
    this.panSession = new kd(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: f,
      distanceThreshold: i,
      contextWindow: wd(this.visualElement),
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
    if (!i || !ui(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = kx(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && en(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Nx(i.layoutBox, t) : this.constraints = !1, this.elastic = Ax(n), r !== this.constraints && !en(t) && i && this.constraints && !this.hasMutatedConstraints && ct((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = Cx(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !en(t))
      return !1;
    const i = t.current;
    Xe(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = cg(i, r.root, this.visualElement.getTransformPagePoint());
    let s = Tx(r.layout.layoutBox, o);
    if (n) {
      const a = n(og(s));
      this.hasMutatedConstraints = !!a, a && (s = Ou(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = ct((f) => {
      if (!ui(f, n, this.currentDirection))
        return;
      let d = l && l[f] || {};
      (s === !0 || s === f) && (d = { min: 0, max: 0 });
      const h = r ? 200 : 1e6, p = r ? 40 : 1e7, m = {
        type: "inertia",
        velocity: i ? t[f] : 0,
        bounceStiffness: h,
        bounceDamping: p,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...o,
        ...d
      };
      return this.startAxisValueAnimation(f, m);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return xs(this.visualElement, t), i.start(Xi(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    ct((t) => this.getAxisMotionValue(t).stop());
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
    ct((n) => {
      const { drag: i } = this.getProps();
      if (!ui(n, i, this.currentDirection))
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
    ct((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = Sx({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), ct((s) => {
      if (!ui(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(le(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Mx.set(this.visualElement, this);
    const t = this.visualElement.current, n = Vn(t, "pointerdown", (c) => {
      const { drag: f, dragListener: d = !0 } = this.getProps(), h = c.target, p = h !== t && wg(h);
      f && d && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      en(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Ex(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), oe.read(r);
    const a = _n(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: f }) => {
      this.isDragging && f && (ct((d) => {
        const h = this.getAxisMotionValue(d);
        h && (this.originPoint[d] += c[d].translate, h.set(h.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Ns, dragMomentum: a = !0 } = t;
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
function vl(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Ex(e, t, n) {
  const i = Ra(e, vl(n)), r = Ra(t, vl(n));
  return () => {
    i(), r();
  };
}
function ui(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function Dx(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Lx extends Et {
  constructor(t) {
    super(t), this.removeGroupControls = st, this.removeListeners = st, this.controls = new Px(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || st;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Mr = (e) => (t, n) => {
  e && oe.update(() => e(t, n), !1, !0);
};
class Rx extends Et {
  constructor() {
    super(...arguments), this.removePointerDownListener = st;
  }
  onPointerDown(t) {
    this.session = new kd(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: wd(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Mr(t),
      onStart: Mr(n),
      onMove: Mr(i),
      onEnd: (o, s) => {
        delete this.session, r && oe.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Vn(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Pr = !1;
class Vx extends Yf {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), Pr && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Ci.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), Pr = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || oe.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Co.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Pr = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Td(e) {
  const [t, n] = hd(), i = Ae(Ks);
  return u(Vx, { ...e, layoutGroup: i, switchLayoutGroup: Ae(bd), isPresent: t, safeToRemove: n });
}
const Fx = {
  pan: {
    Feature: Rx
  },
  drag: {
    Feature: Lx,
    ProjectionNode: fd,
    MeasureLayout: Td
  }
};
function wl(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && oe.postRender(() => o(t, Jn(t)));
}
class Ix extends Et {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = xg(t, (n, i) => (wl(this.node, i, "Start"), (r) => wl(this.node, r, "End"))));
  }
  unmount() {
  }
}
class $x extends Et {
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
    this.unmount = Yn(_n(this.node.current, "focus", () => this.onFocus()), _n(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function kl(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && oe.postRender(() => o(t, Jn(t)));
}
class Ox extends Et {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Ng(t, (r, o) => (kl(this.node, o, "Start"), (s, { success: a }) => kl(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Ts = /* @__PURE__ */ new WeakMap(), Er = /* @__PURE__ */ new WeakMap(), Bx = (e) => {
  const t = Ts.get(e.target);
  t && t(e);
}, zx = (e) => {
  e.forEach(Bx);
};
function jx({ root: e, ...t }) {
  const n = e || document;
  Er.has(n) || Er.set(n, {});
  const i = Er.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(zx, { root: e, ...t })), i[r];
}
function _x(e, t, n) {
  const i = jx(t);
  return Ts.set(e, n), i.observe(e), () => {
    Ts.delete(e), i.unobserve(e);
  };
}
const Ux = {
  some: 0,
  all: 1
};
class Wx extends Et {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : Ux[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: f, onViewportLeave: d } = this.node.getProps(), h = c ? f : d;
      h && h(l);
    };
    this.stopObserver = _x(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(Hx(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function Hx({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const Gx = {
  inView: {
    Feature: Wx
  },
  tap: {
    Feature: Ox
  },
  focus: {
    Feature: $x
  },
  hover: {
    Feature: Ix
  }
}, qx = {
  layout: {
    ProjectionNode: fd,
    MeasureLayout: Td
  }
}, Kx = {
  ...xx,
  ...Gx,
  ...Fx,
  ...qx
}, Yx = /* @__PURE__ */ fx(Kx, hx);
function Sd(e) {
  const t = qn(() => kt(e)), { isStatic: n } = Ae(Ji);
  if (n) {
    const [, i] = V(e);
    z(() => t.on("change", i), []);
  }
  return t;
}
function Cd(e, t) {
  const n = Sd(t()), i = () => n.set(t());
  return i(), $n(() => {
    const r = () => oe.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), wt(i);
    };
  }), n;
}
function Xx(e) {
  Dn.current = [], e();
  const t = Cd(Dn.current, e);
  return Dn.current = void 0, t;
}
function Qx(e, t, n, i) {
  if (typeof e == "function")
    return Xx(e);
  const o = typeof t == "function" ? t : Rg(t, n, i), s = Array.isArray(e) ? Nl(e, o) : Nl([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function Nl(e, t) {
  const n = qn(() => []);
  return Cd(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function pe() {
  !Po.current && qu();
  const [e] = V($i.current);
  return process.env.NODE_ENV !== "production" && Ki(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Ro(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Ad(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Ro(t) ? vo(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function Zx(e, t, n) {
  return e * (t + 1) + n * t;
}
function Tl(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function Jx(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (qt(e, r), i--);
  }
}
function e1(e, t, n, i, r, o) {
  Jx(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: le(r, o, i[s]),
      easing: /* @__PURE__ */ qc(n, s)
    });
}
function t1(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function n1(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const i1 = "easeInOut", Dr = 20;
function r1(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let f = 0, d = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, d);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, Tl(d, m.at, f, c));
      continue;
    }
    let [x, v, w = {}] = m;
    w.at !== void 0 && (d = Tl(d, w.at, f, c));
    let N = 0;
    const k = (S, M, D, A = 0, C = 0) => {
      const L = s1(S), { delay: y = 0, times: B = du(L), type: _ = t.type || "keyframes", repeat: $, repeatType: ee, repeatDelay: j = 0, ...se } = M;
      let { ease: ne = t.ease || "easeOut", duration: G } = M;
      const F = typeof y == "function" ? y(A, C) : y, Y = L.length, ie = po(_) ? _ : r?.[_ || "keyframes"];
      if (Y <= 2 && ie) {
        let fe = 100;
        if (Y === 2 && l1(L)) {
          const te = L[1] - L[0];
          fe = Math.abs(te);
        }
        const Ee = {
          ...t,
          ...se
        };
        G !== void 0 && (Ee.duration = /* @__PURE__ */ _e(G));
        const O = ou(Ee, fe, ie);
        ne = O.ease, G = O.duration;
      }
      G ?? (G = o);
      const xe = d + F;
      B.length === 1 && B[0] === 0 && (B[1] = 1);
      const He = B.length - L.length;
      if (He > 0 && uu(B, He), L.length === 1 && L.unshift(null), $ && Yt($ < Dr, `Sequence segments can't repeat ${$} times — ignoring repeat option. Use a value below ${Dr} or apply repeat at the sequence level instead.`), $ && $ < Dr) {
        const fe = G > 0 ? j / G : 0;
        G = Zx(G, $, j);
        const Ee = [...L], O = [...B];
        ne = Array.isArray(ne) ? [...ne] : [ne];
        const te = [...ne], ce = ee === "reverse" || ee === "mirror";
        let b = Ee, T = te;
        ce && (b = [...Ee].reverse(), ee === "reverse" && (T = [...te].reverse().map((P) => typeof P == "function" ? /* @__PURE__ */ Js(P) : P)));
        for (let P = 0; P < $; P++) {
          const W = ce && P % 2 === 0, J = W ? b : Ee, X = W ? T : te, E = (P + 1) * (1 + fe);
          fe > 0 && (L.push(L[L.length - 1]), B.push(E), ne.push("linear")), L.push(...J);
          for (let ge = 0; ge < J.length; ge++)
            B.push(O[ge] + E), ne.push(ge === 0 ? "linear" : /* @__PURE__ */ qc(X, ge - 1));
        }
        t1(B, $, fe);
      }
      const Ve = xe + G;
      e1(D, L, ne, B, xe, Ve), N = Math.max(F + G, N), h = Math.max(Ve, h);
    };
    if (Ce(x)) {
      const S = Sl(x, a);
      k(v, w, Cl("default", S));
    } else {
      const S = Ad(x, v, i, l), M = S.length;
      for (let D = 0; D < M; D++) {
        v = v, w = w;
        const A = S[D], C = Sl(A, a);
        for (const L in v)
          k(v[L], o1(w, L), Cl(L, C), D, M);
      }
    }
    f = d, d += N;
  }
  return a.forEach((p, m) => {
    for (const x in p) {
      const v = p[x];
      v.sort(n1);
      const w = [], N = [], k = [];
      for (let A = 0; A < v.length; A++) {
        const { at: C, value: L, easing: y } = v[A];
        w.push(L), N.push(/* @__PURE__ */ hn(0, h, C)), k.push(y || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), w.unshift(w[0]), k.unshift(i1)), N[N.length - 1] !== 1 && (N.push(1), w.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const S = s.get(m);
      S.keyframes[x] = w;
      const { type: M, ...D } = t;
      S.transition[x] = {
        ...D,
        duration: h,
        ease: k,
        times: N,
        ...n
      };
    }
  }), s;
}
function Sl(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Cl(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function s1(e) {
  return Array.isArray(e) ? e : [e];
}
function o1(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const a1 = (e) => typeof e == "number", l1 = (e) => e.every(a1);
function c1(e, t) {
  return Ce(e) || typeof e == "number" || typeof e == "string" && !Ro(t);
}
function Md(e, t, n, i) {
  const r = [];
  if (c1(e, t))
    r.push(ld(e, Ro(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = Ad(e, t, i), s = o.length;
    Xe(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...hg(l, t, c, Hu.get(l))) : r.push(...Vu(jm(l) ?? pg, l, t, c));
    }
  }
  return r;
}
function u1(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = kt(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return r1(r, t, n, { spring: zn }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...Md(l, s, a));
  }), i;
}
function d1(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function f1(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const f = {};
    if (n !== void 0 && (f.reduceMotion = n), i !== void 0 && (f.skipAnimations = i), d1(o)) {
      const { onComplete: h, ...p } = s || {};
      typeof h == "function" && (c = h), l = u1(o, { ...f, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = Md(o, s, { ...f, ...p }, t);
    }
    const d = new hm(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      qt(t.animations, d);
    })), d;
  }
  return r;
}
const Lr = Object.assign(f1(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: zm,
  removeEffect: Lu
}), K = Yx;
function Un(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function Fk(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Pd(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function ei(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Pd(t);
}
function Ed(e, t = Date.now()) {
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
function h1(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function Ik(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Fe(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const p1 = typeof window > "u" ? z : rt, m1 = de.out;
function Vo(e) {
  const t = R(null), [n, i] = V(0), [r, o] = V(!1), [s, a] = V(e), l = R(e);
  l.current !== e && (l.current = e, s && a(!1)), p1(() => {
    const f = t.current;
    if (!f) return;
    const d = () => {
      const p = f.getBoundingClientRect().height;
      i((m) => Math.abs(m - p) < 0.5 ? m : p);
    };
    if (d(), o(!0), typeof ResizeObserver > "u") return;
    const h = new ResizeObserver(d);
    return h.observe(f), () => h.disconnect();
  }, []);
  const c = pe();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Z.settle, ease: m1 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const g1 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function ji(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function x1({ startedAt: e, className: t }) {
  const [n, i] = V(() => Date.now());
  z(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: ei(r) });
}
function Dd({ open: e }) {
  const t = pe() === !0;
  return /* @__PURE__ */ u(
    K.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Z.tick, ease: de.out },
      children: /* @__PURE__ */ u(H, { name: "chevron-down" })
    }
  );
}
function Ld({ open: e, id: t, className: n, children: i }) {
  const r = Vo(e);
  return /* @__PURE__ */ u(K.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function y1(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(ji(e, Date.now()))} seconds`;
  const n = ji(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Rd({ step: e, defaultOpen: t }) {
  const [n, i] = V(t ?? e.status === "failed");
  z(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Qe(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: c ? () => i((f) => !f) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: I(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(H, { name: g1[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(x1, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: ei(ji(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Dd, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: y1(e) })
        ]
      }
    ),
    /* @__PURE__ */ g(Ld, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function b1(e) {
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
function v1({ steps: e, defaultCollapsed: t }) {
  const [n, i] = V(!t), r = Qe();
  z(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + ji(a, Date.now()), 0);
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
            ei(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Dd, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Ld, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(Rd, { step: s }, s.id)) })
  ] });
}
function w1({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: b1(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(v1, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(Rd, { step: n.step }, n.step.id)
  ) });
}
function k1({ findings: e, passed: t }) {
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
function N1({ startedAt: e }) {
  const [t, n] = V(() => Date.now());
  return z(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(Q, { children: ei(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function $k({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error || "Something broke on my end." : null, s = [
    e.revision != null ? Un(e.revision) : null,
    n ? /* @__PURE__ */ u(N1, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Pd(e.elapsed_s) : null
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
      e.steps.length > 0 ? /* @__PURE__ */ u(w1, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(k1, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function Al(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Wn = nr(/[A-Za-z]/), Fo = nr(/[\dA-Za-z]/);
function T1(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function ln(e) {
  return e !== null && e < -2;
}
function We(e) {
  return e !== null && (e < 0 || e === 32);
}
function yt(e) {
  return e === -2 || e === -1 || e === 32;
}
const tr = nr(new RegExp("\\p{P}|\\p{S}", "u")), Kt = nr(/\s/);
function nr(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function S1(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const ir = (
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
      return P1;
    if (typeof e == "function")
      return rr(e);
    if (typeof e == "object")
      return Array.isArray(e) ? C1(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        A1(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return M1(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function C1(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = ir(e[n]);
  return rr(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function A1(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return rr(n);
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
function M1(e) {
  return rr(t);
  function t(n) {
    return n && n.type === e;
  }
}
function rr(e) {
  return t;
  function t(n, i, r) {
    return !!(E1(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function P1() {
  return !0;
}
function E1(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Vd = [], D1 = !0, Fn = !1, Ss = "skip";
function Fd(e, t, n, i) {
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
  const c = ir(o), f = r ? 1 : -1;
  d(e, void 0, [])();
  function d(h, p, m) {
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
      const w = !o || c(h, p, m[m.length - 1] || void 0);
      let N = Vd;
      if (a && w && (N = Ml(a(h, m, p)), N[0] === Fn))
        return N;
      if ("children" in h && h.children) {
        const k = (
          /** @type {UnistParent} */
          h
        );
        if (k.children && N[0] !== Ss) {
          let S = (r ? -1 : k.children.length) + f;
          const M = [...m, k];
          for (; S > -1 && S < k.children.length; ) {
            const D = k.children[S], A = d(D, S, M)();
            if (A[0] === Fn)
              return A;
            S = typeof A[1] == "number" ? A[1] : S + f;
          }
        }
      }
      if (l && w) {
        const k = Ml(l(h, m, p));
        if (k[0] === Ss)
          throw new Error(
            "Unexpected value `" + k[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (k[0] === Fn || typeof k[1] == "number")
          return k;
      }
      return N;
    }
  }
}
function Ml(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [D1, e] : e == null ? Vd : [e];
}
function L1(e, t, n) {
  const r = ir((n || {}).ignore || []), o = R1(t);
  let s = -1;
  for (; ++s < o.length; )
    Fd(e, a);
  function a(c, f, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, f, d);
    if (r(c, d, f[f.length - 1])) return Ss;
  }
  function l(c, f, d) {
    const h = f[f.length - 1], p = o[s][0], m = o[s][1];
    let x = 0, v = !1, w = [];
    p.lastIndex = 0;
    let N = p.exec(c.value);
    for (; N; ) {
      const S = N.index, M = {
        index: N.index,
        input: N.input,
        stack: [...f, c]
      };
      let D = m(...N, M);
      if (typeof D == "string" && (D = D.length > 0 ? { type: "text", value: D } : void 0), D === !1)
        p.lastIndex = S + 1;
      else {
        if (x !== S && k({ type: "text", value: c.value.slice(x, S) }), Array.isArray(D))
          for (const A of D) k(A);
        else D && k(D);
        x = S + N[0].length, v = !0;
      }
      if (!p.global)
        break;
      N = p.exec(c.value);
    }
    return v ? (x < c.value.length && k({ type: "text", value: c.value.slice(x) }), h.children.splice(d, 1, ...w)) : w = [c], d + w.length;
    function k(S) {
      const M = w[w.length - 1];
      M && M.type === "text" && S.type === "text" ? M.value += S.value : w.push(S);
    }
  }
}
function R1(e) {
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
    t.push([V1(r[0]), F1(r[1])]);
  }
  return t;
}
function V1(e) {
  return typeof e == "string" ? new RegExp(S1(e), "g") : e;
}
function F1(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Rr = "phrasing", Vr = ["autolink", "link", "image", "label"];
function I1() {
  return {
    transforms: [U1],
    enter: {
      literalAutolink: O1,
      literalAutolinkEmail: Fr,
      literalAutolinkHttp: Fr,
      literalAutolinkWww: Fr
    },
    exit: {
      literalAutolink: _1,
      literalAutolinkEmail: j1,
      literalAutolinkHttp: B1,
      literalAutolinkWww: z1
    }
  };
}
function $1() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Rr,
        notInConstruct: Vr
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Rr,
        notInConstruct: Vr
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Rr,
        notInConstruct: Vr
      }
    ]
  };
}
function O1(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Fr(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function B1(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function z1(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function j1(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function _1(e) {
  this.exit(e);
}
function U1(e) {
  L1(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, W1],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, H1]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function W1(e, t, n, i, r) {
  let o = "";
  if (!Id(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !G1(n)))
    return !1;
  const s = q1(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function H1(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Id(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function G1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function q1(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Al(e, "(");
  let o = Al(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function Id(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Kt(n) || tr(n)) && (!t || n !== 47);
}
function ti(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
$d.peek = ny;
function K1() {
  this.buffer();
}
function Y1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function X1() {
  this.buffer();
}
function Q1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function Z1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = ti(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function J1(e) {
  this.exit(e);
}
function ey(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = ti(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function ty(e) {
  this.exit(e);
}
function ny() {
  return "[";
}
function $d(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function iy() {
  return {
    enter: {
      gfmFootnoteCallString: K1,
      gfmFootnoteCall: Y1,
      gfmFootnoteDefinitionLabelString: X1,
      gfmFootnoteDefinition: Q1
    },
    exit: {
      gfmFootnoteCallString: Z1,
      gfmFootnoteCall: J1,
      gfmFootnoteDefinitionLabelString: ey,
      gfmFootnoteDefinition: ty
    }
  };
}
function ry(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: $d },
    // This is on by default already.
    unsafe: [{ character: "[", inConstruct: ["label", "phrasing", "reference"] }]
  };
  function n(i, r, o, s) {
    const a = o.createTracker(s);
    let l = a.move("[^");
    const c = o.enter("footnoteDefinition"), f = o.enter("label");
    return l += a.move(
      o.safe(o.associationId(i), { before: l, after: "]" })
    ), f(), l += a.move("]:"), i.children && i.children.length > 0 && (a.shift(4), l += a.move(
      (t ? `
` : " ") + o.indentLines(
        o.containerFlow(i, a.current()),
        t ? Od : sy
      )
    )), c(), l;
  }
}
function sy(e, t, n) {
  return t === 0 ? e : Od(e, t, n);
}
function Od(e, t, n) {
  return (n ? "" : "    ") + e;
}
const oy = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Io.attention = dy;
Io.peek = fy;
function ay() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: cy },
    exit: { strikethrough: uy }
  };
}
function ly() {
  return {
    handlers: { delete: Io },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: oy
      }
    ]
  };
}
function cy(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function uy(e) {
  this.exit(e);
}
function Io(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function dy() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function fy() {
  return "~";
}
function hy(e) {
  return e.length;
}
function py(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || hy, o = [], s = [], a = [], l = [];
  let c = 0, f = -1;
  for (; ++f < e.length; ) {
    const x = [], v = [];
    let w = -1;
    for (e[f].length > c && (c = e[f].length); ++w < e[f].length; ) {
      const N = my(e[f][w]);
      if (n.alignDelimiters !== !1) {
        const k = r(N);
        v[w] = k, (l[w] === void 0 || k > l[w]) && (l[w] = k);
      }
      x.push(N);
    }
    s[f] = x, a[f] = v;
  }
  let d = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++d < c; )
      o[d] = Pl(i[d]);
  else {
    const x = Pl(i);
    for (; ++d < c; )
      o[d] = x;
  }
  d = -1;
  const h = [], p = [];
  for (; ++d < c; ) {
    const x = o[d];
    let v = "", w = "";
    x === 99 ? (v = ":", w = ":") : x === 108 ? v = ":" : x === 114 && (w = ":");
    let N = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - v.length - w.length
    );
    const k = v + "-".repeat(N) + w;
    n.alignDelimiters !== !1 && (N = v.length + N + w.length, N > l[d] && (l[d] = N), p[d] = N), h[d] = k;
  }
  s.splice(1, 0, h), a.splice(1, 0, p), f = -1;
  const m = [];
  for (; ++f < s.length; ) {
    const x = s[f], v = a[f], w = n.fillRows === !1 ? Math.max(1, s[f === 1 ? 0 : f].length) : c;
    d = -1;
    const N = [];
    for (; ++d < w; ) {
      const k = x[d] || "";
      let S = "", M = "";
      if (n.alignDelimiters !== !1) {
        const D = l[d] - (v[d] || 0), A = o[d];
        if (A === 114)
          S = " ".repeat(D);
        else if (A === 99) {
          const C = D / 2;
          D % 2 ? (S = " ".repeat(C + 0.5), M = " ".repeat(C - 0.5)) : (S = " ".repeat(C), M = S);
        } else
          M = " ".repeat(D);
      }
      n.delimiterStart !== !1 && !d && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && k === "") && (n.delimiterStart !== !1 || d) && N.push(" "), n.alignDelimiters !== !1 && N.push(S), N.push(k), n.alignDelimiters !== !1 && N.push(M), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || d !== w - 1) && N.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? N.join("").replace(/ +$/, "") : N.join("")
    );
  }
  return m.join(`
`);
}
function my(e) {
  return e == null ? "" : String(e);
}
function Pl(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function gy(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    xy
  );
  return r(), s;
}
function xy(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function yy(e, t) {
  return El(e, t.inConstruct, !0) && !El(e, t.notInConstruct, !1);
}
function El(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Dl(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && yy(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function by(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function vy(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function wy(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function ky(e, t, n, i) {
  const r = wy(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (vy(e, n)) {
    const d = n.enter("codeIndented"), h = n.indentLines(o, Ny);
    return d(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(by(o, r) + 1, 3)), c = n.enter("codeFenced");
  let f = a.move(l);
  if (e.lang) {
    const d = n.enter(`codeFencedLang${s}`);
    f += a.move(
      n.safe(e.lang, {
        before: f,
        after: " ",
        encode: ["`"],
        ...a.current()
      })
    ), d();
  }
  if (e.lang && e.meta) {
    const d = n.enter(`codeFencedMeta${s}`);
    f += a.move(" "), f += a.move(
      n.safe(e.meta, {
        before: f,
        after: `
`,
        encode: ["`"],
        ...a.current()
      })
    ), d();
  }
  return f += a.move(`
`), o && (f += a.move(o + `
`)), f += a.move(l), c(), f;
}
function Ny(e, t, n) {
  return (n ? "" : "    ") + e;
}
function $o(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Ty(e, t, n, i) {
  const r = $o(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function Sy(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function Hn(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function _i(e) {
  if (e === null || We(e) || Kt(e))
    return 1;
  if (tr(e))
    return 2;
}
function Ui(e, t, n) {
  const i = _i(e), r = _i(t);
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
Bd.peek = Cy;
function Bd(e, t, n, i) {
  const r = Sy(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), f = Ui(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  f.inside && (l = Hn(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), h = Ui(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + Hn(d));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: f.outside
  }, a + l + p;
}
function Cy(e, t, n) {
  return n.options.emphasis || "*";
}
function zd(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), Fd(e, o, a, r);
  function a(l, c) {
    const f = c[c.length - 1], d = f ? f.children.indexOf(l) : void 0;
    return s(l, d, f);
  }
}
const Ay = {};
function Oo(e, t) {
  const n = Ay, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return jd(e, i, r);
}
function jd(e, t, n) {
  if (My(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Ll(e.children, t, n);
  }
  return Array.isArray(e) ? Ll(e, t, n) : "";
}
function Ll(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = jd(e[r], t, n);
  return i.join("");
}
function My(e) {
  return !!(e && typeof e == "object");
}
function Py(e, t) {
  let n = !1;
  return zd(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Fn;
  }), !!((!e.depth || e.depth < 3) && Oo(e) && (t.options.setext || n));
}
function Ey(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (Py(e, n)) {
    const f = n.enter("headingSetext"), d = n.enter("phrasing"), h = n.containerPhrasing(e, {
      ...o.current(),
      before: `
`,
      after: `
`
    });
    return d(), f(), h + `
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
  return /^[\t ]/.test(c) && (c = Hn(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
_d.peek = Dy;
function _d(e) {
  return e.value || "";
}
function Dy() {
  return "<";
}
Ud.peek = Ly;
function Ud(e, t, n, i) {
  const r = $o(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function Ly() {
  return "!";
}
Wd.peek = Ry;
function Wd(e, t, n, i) {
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
  const f = n.stack;
  n.stack = [], s = n.enter("reference");
  const d = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = f, o(), r === "full" || !c || c !== d ? l += a.move(d + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function Ry() {
  return "!";
}
Hd.peek = Vy;
function Hd(e, t, n) {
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
function Vy() {
  return "`";
}
function Gd(e, t) {
  const n = Oo(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
qd.peek = Fy;
function qd(e, t, n, i) {
  const r = $o(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (Gd(e, n)) {
    const f = n.stack;
    n.stack = [], a = n.enter("autolink");
    let d = s.move("<");
    return d += s.move(
      n.containerPhrasing(e, {
        before: d,
        after: ">",
        ...s.current()
      })
    ), d += s.move(">"), a(), n.stack = f, d;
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
function Fy(e, t, n) {
  return Gd(e, n) ? "<" : "[";
}
Kd.peek = Iy;
function Kd(e, t, n, i) {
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
  const f = n.stack;
  n.stack = [], s = n.enter("reference");
  const d = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = f, o(), r === "full" || !c || c !== d ? l += a.move(d + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function Iy() {
  return "[";
}
function Bo(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function $y(e) {
  const t = Bo(e), n = e.options.bulletOther;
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
function Oy(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Yd(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function By(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? Oy(n) : Bo(n);
  const a = e.ordered ? s === "." ? ")" : "." : $y(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const f = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      f && (!f.children || !f.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Yd(n) === s && f
    ) {
      let d = -1;
      for (; ++d < e.children.length; ) {
        const h = e.children[d];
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
function zy(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function jy(e, t, n, i) {
  const r = zy(n);
  let o = n.bulletCurrent || Bo(n);
  t && t.type === "list" && t.ordered && (o = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + o);
  let s = o.length + 1;
  (r === "tab" || r === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (s = Math.ceil(s / 4) * 4);
  const a = n.createTracker(i);
  a.move(o + " ".repeat(s - o.length)), a.shift(s);
  const l = n.enter("listItem"), c = n.indentLines(
    n.containerFlow(e, a.current()),
    f
  );
  return l(), c;
  function f(d, h, p) {
    return h ? (p ? "" : " ".repeat(s)) + d : (p ? o : o + " ".repeat(s - o.length)) + d;
  }
}
function _y(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const Uy = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  ir([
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
function Wy(e, t, n, i) {
  return (e.children.some(function(s) {
    return Uy(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Hy(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Xd.peek = Gy;
function Xd(e, t, n, i) {
  const r = Hy(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), f = Ui(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  f.inside && (l = Hn(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), h = Ui(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + Hn(d));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: f.outside
  }, a + l + p;
}
function Gy(e, t, n) {
  return n.options.strong || "*";
}
function qy(e, t, n, i) {
  return n.safe(e.value, i);
}
function Ky(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Yy(e, t, n) {
  const i = (Yd(n) + (n.options.ruleSpaces ? " " : "")).repeat(Ky(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Cs = {
  blockquote: gy,
  break: Dl,
  code: ky,
  definition: Ty,
  emphasis: Bd,
  hardBreak: Dl,
  heading: Ey,
  html: _d,
  image: Ud,
  imageReference: Wd,
  inlineCode: Hd,
  link: qd,
  linkReference: Kd,
  list: By,
  listItem: jy,
  paragraph: _y,
  root: Wy,
  strong: Xd,
  text: qy,
  thematicBreak: Yy
};
function Xy() {
  return {
    enter: {
      table: Qy,
      tableData: Rl,
      tableHeader: Rl,
      tableRow: Jy
    },
    exit: {
      codeText: eb,
      table: Zy,
      tableData: Ir,
      tableHeader: Ir,
      tableRow: Ir
    }
  };
}
function Qy(e) {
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
function Zy(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Jy(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Ir(e) {
  this.exit(e);
}
function Rl(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function eb(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, tb));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function tb(e, t) {
  return t === "|" ? t : e;
}
function nb(e) {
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
    join: [ib],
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
    const w = f(p, x, v), N = w[0];
    if (N) {
      let k = p.align ? p.align.length : 0, S = -1;
      if (!k)
        for (; ++S < w.length; )
          w[S].length > k && (k = w[S].length);
      for (; N.length < k; ) N.push("");
    }
    return c(w, p.align);
  }
  function a(p, m, x, v) {
    const w = d(p, x, v), N = c([w]);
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
  function c(p, m) {
    return py(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function f(p, m, x) {
    const { children: v } = p;
    let w = -1;
    const N = [], k = m.enter("table");
    for (; ++w < v.length; )
      N[w] = d(v[w], m, x);
    return k(), N;
  }
  function d(p, m, x) {
    const { children: v } = p;
    let w = -1;
    const N = [], k = m.enter("tableRow");
    for (; ++w < v.length; )
      N[w] = l(v[w], p, m, x);
    return k(), N;
  }
  function h(p, m, x) {
    const v = Cs.inlineCode(p, m, x);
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
function ib(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && rb(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function rb(e, t) {
  let n = !1;
  return zd(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Fn;
  }), !!((!e.depth || e.depth < 3) && Oo(e) && (t.options.setext || n));
}
function sb() {
  return {
    exit: {
      taskListCheckValueChecked: Vl,
      taskListCheckValueUnchecked: Vl,
      paragraph: ab
    }
  };
}
function ob() {
  return {
    handlers: { paragraph: lb },
    join: [cb]
  };
}
function Vl(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function ab(e) {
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
function lb(e, t, n, i) {
  if (!t || t.type !== "listItem" || Qd(t) !== e)
    return Cs.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Cs.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function cb(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Qd(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Qd(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function ub() {
  return [
    I1(),
    iy(),
    ay(),
    Xy(),
    sb()
  ];
}
function db(e) {
  return {
    extensions: [
      $1(),
      ry(e),
      ly(),
      nb(e),
      ob()
    ]
  };
}
function Ai(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const Fl = {}.hasOwnProperty;
function fb(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    hb(t, e[n]);
  return t;
}
function hb(e, t) {
  let n;
  for (n in t) {
    const r = (Fl.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        Fl.call(r, s) || (r[s] = []);
        const a = o[s];
        pb(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function pb(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Ai(e, 0, 0, i);
}
const mb = {
  tokenize: wb,
  partial: !0
}, Zd = {
  tokenize: kb,
  partial: !0
}, Jd = {
  tokenize: Nb,
  partial: !0
}, ef = {
  tokenize: Tb,
  partial: !0
}, gb = {
  tokenize: Sb,
  partial: !0
}, tf = {
  name: "wwwAutolink",
  tokenize: bb,
  previous: rf
}, nf = {
  name: "protocolAutolink",
  tokenize: vb,
  previous: sf
}, St = {
  name: "emailAutolink",
  tokenize: yb,
  previous: of
}, pt = {};
function xb() {
  return {
    text: pt
  };
}
let Vt = 48;
for (; Vt < 123; )
  pt[Vt] = St, Vt++, Vt === 58 ? Vt = 65 : Vt === 91 && (Vt = 97);
pt[43] = St;
pt[45] = St;
pt[46] = St;
pt[95] = St;
pt[72] = [St, nf];
pt[104] = [St, nf];
pt[87] = [St, tf];
pt[119] = [St, tf];
function yb(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(d) {
    return !As(d) || !of.call(i, i.previous) || zo(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return As(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(gb, f, c)(d) : d === 45 || d === 95 || Fo(d) ? (o = !0, e.consume(d), l) : f(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function f(d) {
    return o && r && Wn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function bb(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !rf.call(i, i.previous) || zo(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(mb, e.attempt(Zd, e.attempt(Jd, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function vb(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(d) {
    return (d === 72 || d === 104) && sf.call(i, i.previous) && !zo(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (Wn(d) && r.length < 5)
      return r += String.fromCodePoint(d), e.consume(d), a;
    if (d === 58) {
      const h = r.toLowerCase();
      if (h === "http" || h === "https")
        return e.consume(d), l;
    }
    return n(d);
  }
  function l(d) {
    return d === 47 ? (e.consume(d), o ? c : (o = !0, l)) : n(d);
  }
  function c(d) {
    return d === null || T1(d) || We(d) || Kt(d) || tr(d) ? n(d) : e.attempt(Zd, e.attempt(Jd, f), n)(d);
  }
  function f(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function wb(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function kb(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(ef, l, a)(c) : c === null || We(c) || Kt(c) || c !== 45 && tr(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function Nb(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(ef, t, o)(s) : s === null || We(s) || Kt(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function Tb(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || We(a) || Kt(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || We(a) || Kt(a) ? t(a) : i(a);
  }
  function o(a) {
    return Wn(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : Wn(a) ? (e.consume(a), s) : n(a);
  }
}
function Sb(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return Fo(o) ? n(o) : t(o);
  }
}
function rf(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || We(e);
}
function sf(e) {
  return !Wn(e);
}
function of(e) {
  return !(e === 47 || As(e));
}
function As(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Fo(e);
}
function zo(e) {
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
function Cb(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function bt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return yt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return yt(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Ab = {
  partial: !0,
  tokenize: Mb
};
function Mb(e, t, n) {
  return i;
  function i(o) {
    return yt(o) ? bt(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || ln(o) ? t(o) : n(o);
  }
}
const Pb = {
  tokenize: $b,
  partial: !0
};
function Eb() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Vb,
        continuation: {
          tokenize: Fb
        },
        exit: Ib
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Rb
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Db,
        resolveTo: Lb
      }
    }
  };
}
function Db(e, t, n) {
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
    const c = ti(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Lb(e, t) {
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
function Rb(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o = 0, s;
  return a;
  function a(d) {
    return e.enter("gfmFootnoteCall"), e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), l;
  }
  function l(d) {
    return d !== 94 ? n(d) : (e.enter("gfmFootnoteCallMarker"), e.consume(d), e.exit("gfmFootnoteCallMarker"), e.enter("gfmFootnoteCallString"), e.enter("chunkString").contentType = "string", c);
  }
  function c(d) {
    if (
      // Too long.
      o > 999 || // Closing brace with nothing.
      d === 93 && !s || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      d === null || d === 91 || We(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(ti(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return We(d) || (s = !0), o++, e.consume(d), d === 92 ? f : c;
  }
  function f(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), o++, c) : c(d);
  }
}
function Vb(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o, s = 0, a;
  return l;
  function l(m) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), c;
  }
  function c(m) {
    return m === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", f) : n(m);
  }
  function f(m) {
    if (
      // Too long.
      s > 999 || // Closing brace with nothing.
      m === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      m === null || m === 91 || We(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const x = e.exit("gfmFootnoteDefinitionLabelString");
      return o = ti(i.sliceSerialize(x)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return We(m) || (a = !0), s++, e.consume(m), m === 92 ? d : f;
  }
  function d(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, f) : f(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), bt(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function Fb(e, t, n) {
  return e.check(Ab, t, e.attempt(Pb, t, n));
}
function Ib(e) {
  e.exit("gfmFootnoteDefinition");
}
function $b(e, t, n) {
  const i = this;
  return bt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function Ob(e) {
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
            const f = {
              type: "strikethrough",
              start: Object.assign({}, s[c][1].start),
              end: Object.assign({}, s[l][1].end)
            }, d = {
              type: "strikethroughText",
              start: Object.assign({}, s[c][1].end),
              end: Object.assign({}, s[l][1].start)
            }, h = [["enter", f, a], ["enter", s[c][1], a], ["exit", s[c][1], a], ["enter", d, a]], p = a.parser.constructs.insideSpan.null;
            p && Ai(h, h.length, 0, Cb(p, s.slice(c + 1, l), a)), Ai(h, h.length, 0, [["exit", d, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", f, a]]), Ai(s, c - 1, l - c + 3, h), l = c + h.length - 2;
            break;
          }
      }
    for (l = -1; ++l < s.length; )
      s[l][1].type === "strikethroughSequenceTemporary" && (s[l][1].type = "data");
    return s;
  }
  function o(s, a, l) {
    const c = this.previous, f = this.events;
    let d = 0;
    return h;
    function h(m) {
      return c === 126 && f[f.length - 1][1].type !== "characterEscape" ? l(m) : (s.enter("strikethroughSequenceTemporary"), p(m));
    }
    function p(m) {
      const x = _i(c);
      if (m === 126)
        return d > 1 ? l(m) : (s.consume(m), d++, p);
      if (d < 2 && !n) return l(m);
      const v = s.exit("strikethroughSequenceTemporary"), w = _i(m);
      return v._open = !w || w === 2 && !!x, v._close = !x || x === 2 && !!w, a(m);
    }
  }
}
class Bb {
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
    zb(this, t, n, i);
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
function zb(e, t, n, i) {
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
function jb(e, t) {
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
function _b() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: Ub,
        resolveAll: Wb
      }
    }
  };
}
function Ub(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(y) {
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
    const _ = B > -1 ? i.events[B][1].type : null, $ = _ === "tableHead" || _ === "tableRow" ? D : l;
    return $ === D && i.parser.lazy[i.now().line] ? n(y) : $(y);
  }
  function l(y) {
    return e.enter("tableHead"), e.enter("tableRow"), c(y);
  }
  function c(y) {
    return y === 124 || (s = !0, o += 1), f(y);
  }
  function f(y) {
    return y === null ? n(y) : ln(y) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(y), e.exit("lineEnding"), p) : n(y) : yt(y) ? bt(e, f, "whitespace")(y) : (o += 1, s && (s = !1, r += 1), y === 124 ? (e.enter("tableCellDivider"), e.consume(y), e.exit("tableCellDivider"), s = !0, f) : (e.enter("data"), d(y)));
  }
  function d(y) {
    return y === null || y === 124 || We(y) ? (e.exit("data"), f(y)) : (e.consume(y), y === 92 ? h : d);
  }
  function h(y) {
    return y === 92 || y === 124 ? (e.consume(y), d) : d(y);
  }
  function p(y) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(y) : (e.enter("tableDelimiterRow"), s = !1, yt(y) ? bt(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(y) : m(y));
  }
  function m(y) {
    return y === 45 || y === 58 ? v(y) : y === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(y), e.exit("tableCellDivider"), x) : M(y);
  }
  function x(y) {
    return yt(y) ? bt(e, v, "whitespace")(y) : v(y);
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
    return yt(y) ? bt(e, S, "whitespace")(y) : S(y);
  }
  function S(y) {
    return y === 124 ? m(y) : y === null || ln(y) ? !s || r !== o ? M(y) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(y)) : M(y);
  }
  function M(y) {
    return n(y);
  }
  function D(y) {
    return e.enter("tableRow"), A(y);
  }
  function A(y) {
    return y === 124 ? (e.enter("tableCellDivider"), e.consume(y), e.exit("tableCellDivider"), A) : y === null || ln(y) ? (e.exit("tableRow"), t(y)) : yt(y) ? bt(e, A, "whitespace")(y) : (e.enter("data"), C(y));
  }
  function C(y) {
    return y === null || y === 124 || We(y) ? (e.exit("data"), A(y)) : (e.consume(y), y === 92 ? L : C);
  }
  function L(y) {
    return y === 92 || y === 124 ? (e.consume(y), C) : C(y);
  }
}
function Wb(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, f, d;
  const h = new Bb();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (Il(h, t, l, c, f), f = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, d = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, f = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", f, t]])), r = m.type === "tableDelimiterRow" ? 2 : f ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], d = di(h, t, o, r, void 0, d), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], d = di(h, t, o, r, void 0, d)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], d = di(h, t, o, r, n, d)) : s[1] !== 0 && (d = di(h, t, s, r, n, d)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && Il(h, t, l, c, f), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = jb(t.events, n));
  }
  return e;
}
function di(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, tn(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = tn(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = tn(t.events, n[2]), f = tn(t.events, n[3]), d = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, f)
    };
    if (e.add(n[2], 0, [["enter", d, t]]), i !== 2) {
      const h = t.events[n[2]], p = t.events[n[3]];
      if (h[1].end = Object.assign({}, p[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const m = n[2] + 1, x = n[3] - n[2] - 1;
        e.add(m, x, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", d, t]]);
  }
  return r !== void 0 && (o.end = Object.assign({}, tn(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function Il(e, t, n, i, r) {
  const o = [], s = tn(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function tn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Hb = {
  name: "tasklistCheck",
  tokenize: qb
};
function Gb() {
  return {
    text: {
      91: Hb
    }
  };
}
function qb(e, t, n) {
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
    return We(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return ln(l) ? t(l) : yt(l) ? e.check({
      tokenize: Kb
    }, t, n)(l) : n(l);
  }
}
function Kb(e, t, n) {
  return bt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Yb(e) {
  return fb([
    xb(),
    Eb(),
    Ob(e),
    _b(),
    Gb()
  ]);
}
const Xb = {};
function Qb(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Xb, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Yb(n)), o.push(ub()), s.push(db(n));
}
const Zb = ["img"], Jb = {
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
}, ev = [Qb];
function Ok({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: I(t && "md-streaming"), children: /* @__PURE__ */ u(
    Qf,
    {
      skipHtml: !0,
      remarkPlugins: ev,
      disallowedElements: Zb,
      components: Jb,
      children: e
    }
  ) });
}
const tv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function nv(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function $l({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function Bk({ spec: e }) {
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
            Fe(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ u("dd", { children: /* @__PURE__ */ g("details", { className: "group", children: [
            /* @__PURE__ */ g("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 break-words", children: Fe(t.name) }),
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
                Fe(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = nv(t);
        return /* @__PURE__ */ g(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Fe(t.name) }),
              /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: tv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u($l, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u($l, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: Fe(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function iv(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function zk({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((f) => t.includes(f)) : s, l = iv(e), c = e.provisional && n;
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
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Fe(e.name) }),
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
function jk(e) {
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
function _k({ designs: e, onChoose: t }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: t ? "Choose a design" : "Two designs" }) }),
    /* @__PURE__ */ u("div", { className: "grid grid-cols-2 divide-x divide-line-soft", children: e.map((n, i) => /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3", children: [
      /* @__PURE__ */ u(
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
      /* @__PURE__ */ u("p", { className: "flex-1 text-xs leading-4 text-muted", children: n.tradeoff }),
      t ? /* @__PURE__ */ u(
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
const rv = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, sv = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, ye = zs(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: c,
      type: a,
      className: I(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        rv[t],
        sv[n],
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
function sr({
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
const ov = de.out;
function Ms({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Qe(), s = pe(), a = R([]), [l, c] = V(null), f = e.findIndex((x) => x.value === n), d = f < 0 && n ? 0 : f, h = l ?? Math.max(d, 0), p = (x) => {
    const v = (x + e.length) % e.length;
    a.current[v]?.focus();
  }, m = (x) => {
    x !== n && (Mt("toggle"), i(x));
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
      children: e.map((x, v) => /* @__PURE__ */ g(
        "button",
        {
          ref: (w) => {
            a.current[v] = w;
          },
          type: "button",
          role: "radio",
          "aria-checked": v === d,
          tabIndex: v === h ? 0 : -1,
          onFocus: () => c(v),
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
            v === d ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            v === d ? /* @__PURE__ */ u(
              K.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : Z.settle, ease: ov },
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
const av = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], lv = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function Uk(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function Wk({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = V(""), [s, a] = V(null), [l, c] = V(""), [f, d] = V(null), [h, p] = V(null), m = e.filter((D) => D.state !== "open"), x = e.find((D) => D.state === "open"), [v, w] = V(x?.id);
  if (x && v !== x.id && (w(x.id), o(""), d(null)), !x) return null;
  const N = s ?? x.unit, k = h === x.id || !!i, S = async (D) => {
    if (!(!t || k)) {
      p(x.id), d(null);
      try {
        await t(x, D);
      } catch (A) {
        d(A instanceof Error ? A.message : String(A));
      } finally {
        p(null);
      }
    }
  }, M = (D) => {
    D.preventDefault(), r.trim() && S({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${Fe(x.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((D) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Fe(D.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        D.state === "guessed" ? "~" : "",
        D.value_mm,
        " mm"
      ] })
    ] }, D.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: M, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: Fe(x.name) }),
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
              "aria-label": `Skip ${Fe(x.name)}`,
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
          x.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${Fe(x.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ g(Q, { children: [
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ g("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${Fe(x.name)} in ${N === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": f ? !0 : void 0,
                  "aria-describedby": f ? `${x.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: N === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (D) => {
                    o(D.target.value), d(null);
                  },
                  className: I(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    f ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Ms, { label: "Unit", options: av, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            f ? /* @__PURE__ */ u("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: f }) : null
          ] }),
          /* @__PURE__ */ u(Ms, { label: "Measured with", options: lv, value: l, onValueChange: c }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(ye, { type: "submit", variant: "accent", size: "md", disabled: k || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(ye, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                S({ guess: !0 });
              }, children: [
                "I don't know, use ",
                x.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(ye, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
function cv(e, t) {
  const n = new Mi();
  for (const i of e.children) {
    const r = i.userData.piece;
    if (!r) continue;
    const o = t?.track.pieces.indexOf(r.index) ?? -1;
    if (n.identity(), t && o >= 0) {
      const { track: s, frame: a } = t;
      if ("axis" in s) {
        const l = new q(...s.origin);
        n.makeRotationAxis(new q(...s.axis), (s.positions[a] - s.at) * Math.PI / 180), n.setPosition(l.clone().sub(l.clone().applyMatrix4(n)));
      } else
        n.fromArray([...s.matrices[o][a], 0, 0, 0, 1]).transpose();
    }
    n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function af(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function Hk(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(af) ? "mm" : "°";
}
function uv(e, t, n, i, r, o, s) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && af(a)) {
    const l = a[0], c = a[a.length - 1], f = new q(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(f)).project(r), h = n.clone().project(r), p = new cn((d.x - h.x) * o / 2, (h.y - d.y) * s / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new cn(Math.min(260, o * 0.45), 0);
}
function Ol(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function dv(e, t, n) {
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
    const [x, v] = m.map(([N, k]) => ({ clientX: N * innerWidth, clientY: k * innerHeight }));
    if (p) {
      if (![x, v].every((N) => document.elementFromPoint(N.clientX, N.clientY) === e)) return;
      s = o = null, t.enabled = !1, t.stopMotion(), n();
    }
    const w = Ol(x, v);
    a && !p && l(a, w), a = w;
  }
  window.addEventListener("nurb-touch", c, r);
  function f(h) {
    if (!t.enabled || t.hasTouchPair()) return;
    const p = h.targetTouches;
    if (p.length !== 2) {
      o = null;
      return;
    }
    h.preventDefault(), n();
    const m = Ol(p[0], p[1]);
    o && h.type === "touchmove" && l(o, m), o = m;
  }
  function d(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      s = null;
      return;
    }
    const { clientX: p, clientY: m, scale: x } = h, v = { x: p, y: m, span: x };
    h.type === "gesturechange" && s && !o && l(s, v), s = h.type === "gestureend" ? null : v;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, f, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, d, r);
  return () => i.abort();
}
class fv extends gh {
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
const hv = de.out;
function or({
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
  triggerClassName: f,
  onOpenChange: d,
  filter: h
}) {
  const [p, m] = V(!1), [x, v] = V(""), [w, N] = V(), k = R(null), S = R(null), M = R(null), D = Qe(), A = R(d);
  A.current = d, z(() => {
    A.current?.(p), p || v("");
  }, [p]);
  const C = x.trim().toLowerCase(), L = C ? t.filter((y) => typeof y.label == "string" && y.label.toLowerCase().includes(C)) : t;
  return rt(() => {
    if (!p || !l) return;
    const y = M.current?.getBoundingClientRect();
    y && N({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - y.top + 4 } : { top: y.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - y.right } : { left: y.left }
    });
  }, [p, l, n, i]), z(() => {
    if (!p) return;
    const y = (_) => {
      const $ = _.target;
      !k.current?.contains($) && !S.current?.contains($) && m(!1);
    }, B = (_) => {
      _.key === "Escape" && (m(!1), M.current?.focus());
    };
    return document.addEventListener("pointerdown", y), document.addEventListener("keydown", B), () => {
      document.removeEventListener("pointerdown", y), document.removeEventListener("keydown", B);
    };
  }, [p]), /* @__PURE__ */ g("div", { ref: k, className: I("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: M,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": D,
        disabled: c,
        onClick: (y) => {
          y.preventDefault(), y.stopPropagation(), m((B) => !B);
        },
        onKeyDown: (y) => {
          y.stopPropagation(), y.key === "Escape" && m(!1);
        },
        className: I(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          f ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ u(H, { name: "dots" })
      }
    ),
    df(
      l,
      /* @__PURE__ */ u(Me, { children: p ? /* @__PURE__ */ g(
        uf,
        {
          id: D,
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
              /* @__PURE__ */ u(H, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: pv,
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
            h && L.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              cf,
              {
                items: L,
                onPick: (y) => {
                  y.onSelect(), y.keepOpen || m(!1);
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
function lf() {
  const [e, t] = V(null), [n, i] = V(), r = R(null), o = Qe();
  rt(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), z(() => {
    if (!e) return;
    const l = (d) => {
      r.current?.contains(d.target) || t(null);
    }, c = (d) => d.key === "Escape" && t(null), f = () => t(null);
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), window.addEventListener("blur", f), window.addEventListener("scroll", f, !0), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c), window.removeEventListener("blur", f), window.removeEventListener("scroll", f, !0);
    };
  }, [e]);
  const s = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = df(
    !0,
    /* @__PURE__ */ u(Me, { children: e ? /* @__PURE__ */ u(
      uf,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          cf,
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
function cf({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(Q, { children: e.map((i, r) => /* @__PURE__ */ g(Bs, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ g(Q, { children: [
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
function uf({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = z0();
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
      transition: { duration: Z.tick, ease: hv },
      style: n,
      className: i,
      children: r
    }
  );
}
function pv(e) {
  e?.focus({ preventScroll: !0 });
}
function df(e, t) {
  return e && typeof document < "u" ? Ec(t, document.body) : t;
}
const Le = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, ff = Object.keys(Le);
function Qt(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), c = Le[e].map((d, h) => d + a * n[h] + l * i[h]), f = ff.filter((d) => Le[d].some((h, p) => h && h === c[p])).join(" ");
    return { direction: c, label: f, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const mv = [
  Qt("Front", "rotateY(0deg)", Le.Right, Le.Top),
  Qt("Right", "rotateY(90deg)", Le.Back, Le.Top),
  Qt("Back", "rotateY(180deg)", Le.Left, Le.Top),
  Qt("Left", "rotateY(-90deg)", Le.Front, Le.Top),
  Qt("Top", "rotateX(90deg)", Le.Right, Le.Back),
  Qt("Bottom", "rotateX(-90deg)", Le.Right, Le.Front)
];
function gv(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function xv({ cube: e, snap: t }) {
  const [n, i] = V("");
  return /* @__PURE__ */ g(
    "div",
    {
      className: "pointer-events-auto flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (r) => r.stopPropagation(),
      onPointerUp: (r) => r.stopPropagation(),
      onPointerMove: (r) => r.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: mv.map(({ name: r, rotation: o, cells: s }) => /* @__PURE__ */ u(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${o} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: s.map(({ label: a, direction: l, center: c }) => /* @__PURE__ */ u(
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
                children: c && /* @__PURE__ */ u("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: r })
              },
              a
            ))
          },
          r
        )) }) }),
        /* @__PURE__ */ g("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ u("button", { type: "button", className: "btn-label h-6 px-2 hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ u(
            or,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(H, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              items: ff.map((r) => ({ label: r, onSelect: () => t(Le[r]) }))
            }
          )
        ] })
      ]
    }
  );
}
const hf = (e, t) => Math.min(e / 5, t / 110);
function yv(e, t, n) {
  const i = e.diameter / 2, r = hf(i, n);
  return [-1, 1].map((o) => {
    const s = new q().setComponent(e.axis, o), a = new Ue(
      new Zf(i - r / 2, i + r / 2, 96),
      new Ze({
        color: 1517367,
        side: Gn,
        clippingPlanes: [t],
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        depthWrite: !1
      })
    );
    return a.position.set(...e.center).addScaledVector(s, e.depth / 2), a.quaternion.setFromUnitVectors(new q(0, 0, 1), s), a;
  });
}
function bv(e, t, n, i) {
  const r = e.filter(({ axis: o, center: s, depth: a, diameter: l }) => {
    const c = t.clone().sub(new q(...s)), f = Math.abs(c.getComponent(o)), d = c.setComponent(o, 0), h = l / 2, p = hf(h, i);
    return Math.abs(d.length() - h) > p ? !1 : Math.abs(n.getComponent(o)) > 0.999 ? Math.abs(f - a / 2) < 1e-3 : Math.abs(f - a / 2) <= p && n.dot(d.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const vv = 5088255, Ps = () => qs() ? 7189503 : 2847945, Es = 9226495, Bl = 1.5, Ft = Math.PI / 180, wv = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function kv({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new qi(t / 2, 24, 16);
  if (e === "cylinder") return new Jf(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [o, s, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[o, -a], [s, -a], [s, a], [o, a], [o, -a]].map(([c, f]) => new cn(c, f));
    return new eh(l, 40).rotateX(Math.PI / 2);
  }
  return new Mc(t, n, i);
}
function pf(e) {
  let t = [new q()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (o, s) => r.clone().addScaledVector(new q(...i), s)));
  return t;
}
function Ds(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new je(), r = new je(), o = { transparent: !0, depthTest: !1, depthWrite: !1 }, s = new Ze({ color: vv, opacity: n, ...o }), a = new Kr({ color: t ? Es : Ps(), linewidth: Bl, ...o }), l = new Kr({ color: t ? Es : Ps(), linewidth: Bl, ...o, opacity: 0.4 }), { motion: c } = e, f = new je();
  if (c?.kind === "hinge") {
    const d = new qr().setFromAxisAngle(new q(...wv[c.axis]), c.angle * Ft), h = new q(...c.at);
    f.quaternion.copy(d), f.position.copy(h).sub(h.clone().applyQuaternion(d));
  } else c && f.position.set(...c.travel);
  for (const d of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], p = new Mi().makeRotationFromEuler(new Yo(d.rotate[0] * Ft, d.rotate[1] * Ft, d.rotate[2] * Ft, "XYZ")).multiply(new Mi().makeRotationFromEuler(new Yo(h[0] * Ft, h[1] * Ft, h[2] * Ft))).setPosition(...d.at), m = kv(d).applyMatrix4(p), x = new Dc().fromEdgesGeometry(new In(m, 25));
    for (const v of pf(d)) {
      const w = new Ue(m, s), N = new Pi(x, a);
      if (w.position.copy(v), N.position.copy(v), w.renderOrder = 3, N.renderOrder = 4, r.add(w, N), c?.moves.includes(d.label)) {
        const k = new Pi(x, l);
        k.position.copy(v), k.renderOrder = 4, f.add(k);
      }
    }
  }
  return i.add(r, f), i;
}
function Ls(e) {
  return e.updateWorldMatrix(!0, !0), new At().setFromObject(e.children[0]);
}
function Nv(e) {
  e.traverse((t) => {
    t instanceof Pi && t.material.color.getHex() !== Es && t.material.color.setHex(Ps());
  });
}
function Tv(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((s) => pf(s).map((a) => a.add(new q(...s.at)))), o = i.length === 1 ? r.length : 1;
    return { text: o > 1 ? `${n} × ${o}` : n, count: o, point: r.reduce((s, a) => s.add(a), new q()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const Ie = {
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
}, Wi = () => qs() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Ie.stage, gridMinor: Ie.gridMinor, gridMajor: Ie.gridMajor, gridBorder: Ie.gridBorder }, Sv = { fail: 0.4, warn: 0.38 }, Cv = 0.62, zl = 25, mf = (e, t) => e === "fail" ? t.fail : t.warn;
function Av() {
  const e = new th(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new nh(16777215, Ie.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const fi = (e, t) => {
  const n = new gn();
  return n.setAttribute("position", new xn(new Float32Array(e), 3)), new Gt(n, t);
};
function Mv([e, t], n = 10) {
  const i = e / 2, r = t / 2, o = n > 0 ? n : 10, s = o * 5, a = [], l = [];
  for (let p = o; p < i; p += o)
    (p % s === 0 ? l : a).push(p, -r, 0, p, r, 0, -p, -r, 0, -p, r, 0);
  for (let p = o; p < r; p += o)
    (p % s === 0 ? l : a).push(-i, p, 0, i, p, 0, -i, -p, 0, i, -p, 0);
  const c = [0, -r, 0, 0, r, 0, -i, 0, 0, i, 0, 0], f = [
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
  ], d = Wi(), h = new je();
  return h.add(
    fi(a, new dt({ color: d.gridMinor })),
    fi(l, new dt({ color: d.gridMajor })),
    fi(f, new dt({ color: d.gridBorder })),
    fi(c, new dt({ color: Ie.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
function Pv(e) {
  const t = new je(), n = new Ze({ color: Wi().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1 });
  for (const [i, r, o, s] of e) {
    const a = new Ue(new Pc(o - i, s - r), n);
    a.position.set((i + o) / 2, (r + s) / 2, -0.05), t.add(a);
  }
  return t;
}
const hi = 1.2;
function Ev(e) {
  const t = new Ue(
    new Mc(1, hi, hi),
    new Ze({ color: Ie.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + hi * 2, hi / 2), t;
}
const gf = (e) => {
  const t = e.getSize(new q());
  return Math.max(t.x, t.y, t.z) || 10;
};
function ar(e, t, n) {
  const i = n.getCenter(new q()), r = gf(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Dv(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function xf(e, t, n) {
  const i = gf(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function yf(e, t) {
  return e.updateMatrixWorld(), new sh().setFromProjectionMatrix(
    new Mi().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const Lv = /^color-([0-9a-f]{6})-/, Rv = /^piece-\d+-1$/, Vv = /^hardware-(brass|steel|rubber|bulb)$/, jo = (e) => Vv.test(e), Ht = (e) => e === "context" || jo(e);
function Fv(e) {
  const t = Lv.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Iv = 0.4, jl = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function $v(e, t, n) {
  const i = [];
  e.traverse((s) => {
    s.isMesh && i.push(s);
  });
  const r = new je(), o = /* @__PURE__ */ new Map();
  for (const s of i) {
    const a = s.geometry;
    a.attributes.normal || a.computeVertexNormals();
    const l = new js({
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
    const c = new Ue(a, l);
    for (const p of [].concat(s.material)) p.dispose();
    const [f, d, h] = (s.userData.name || s.name || s.parent?.name || "").split("@");
    if (c.name = f, s.updateWorldMatrix(!0, !1), c.applyMatrix4(s.matrixWorld), h !== void 0 && (c.userData.piece = { part: d, index: Number(h) }), jo(c.name)) {
      const p = c.name === "hardware-bulb", m = c.name === "hardware-brass" ? n.brass : c.name === "hardware-rubber" ? n.rubber : p ? n.bulb : n.steel;
      l.color.setHex(m), l.roughness = c.name === "hardware-rubber" ? 0.8 : 0.45, p && (l.transparent = !0, l.opacity = 0.45, l.depthWrite = !1, l.emissive.setHex(n.bulb), l.emissiveIntensity = 0.4), c.add(
        new Gt(
          new In(a, zl),
          new dt({ color: jl(m), transparent: !0, opacity: Rs, clippingPlanes: [t] })
        )
      );
      const x = new Ue(
        a,
        new Ze({ color: m, transparent: !0, opacity: 0.35, depthFunc: rh, depthWrite: !1, clippingPlanes: [t] })
      );
      x.renderOrder = 2, c.add(x);
    } else if (c.name === "context")
      l.color.setHex(n.context), l.transparent = !0, l.opacity = 0.3;
    else {
      const p = Fv(c.name);
      if (c.name === "text" && l.color.setHex(n.text), Rv.test(c.name) && l.color.setHex(n.pieceAlt), p !== null && l.color.setHex(p).multiplyScalar(Iv), s.userData.sculpted) {
        r.add(c);
        continue;
      }
      o.has(a) || o.set(a, new In(a, zl));
      const m = new Gt(
        o.get(a),
        new dt({
          color: p !== null ? jl(p) : c.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: Rs,
          clippingPlanes: [t]
        })
      );
      c.add(m);
    }
    r.add(c);
  }
  return r;
}
const _o = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function Ov(e) {
  return new Set(_o(e).map((t) => t.userData.piece.index)).size;
}
const Bv = 0.06, zv = 0.25, pi = 1e-3;
function jv(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new q();
  for (const r of e) {
    r.geometry.boundingBox || r.geometry.computeBoundingBox();
    const { min: o, max: s } = r.geometry.boundingBox, a = r.userData.piece.index, l = n.get(a) ?? { lo: [1 / 0, 1 / 0, 1 / 0], hi: [-1 / 0, -1 / 0, -1 / 0] };
    for (let c = 0; c < 8; c++)
      i.set(c & 1 ? s.x : o.x, c & 2 ? s.y : o.y, c & 4 ? s.z : o.z), t.forEach((f, d) => {
        const h = i.dot(f);
        l.lo[d] = Math.min(l.lo[d], h), l.hi[d] = Math.max(l.hi[d], h);
      });
    n.set(a, l);
  }
  return n;
}
const _v = (e, t) => e.lo[0] < t.hi[0] - pi && t.lo[0] < e.hi[0] - pi && e.lo[1] < t.hi[1] - pi && t.lo[1] < e.hi[1] - pi, _l = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function bf(e, t, n = [0, 0, 1]) {
  const i = _o(e), r = new q(...n).normalize(), o = new q().crossVectors(r, Math.abs(r.z) < 0.9 ? new q(0, 0, 1) : new q(1, 0, 0)).normalize(), s = [o, new q().crossVectors(r, o), r], a = jv(i, s), l = [...a.values()], c = [0, 1, 2].map((x) => Math.min(...l.map((v) => v.lo[x]))), f = [0, 1, 2].map((x) => Math.max(...l.map((v) => v.hi[x]))), d = Bv * Math.hypot(f[0] - c[0], f[1] - c[1], f[2] - c[2]), h = [...a].sort(
    ([x, v], [w, N]) => v.lo[2] - N.lo[2] || _l(N) - _l(v) || x - w
  ), p = /* @__PURE__ */ new Map();
  for (const [x, v] of h) {
    let w = 0;
    for (const [N, k] of p) {
      const S = a.get(N);
      _v(v, S) && (w = Math.max(w, S.hi[2] + k + d - v.lo[2]));
    }
    p.set(x, w);
  }
  const m = [(c[0] + f[0]) / 2, (c[1] + f[1]) / 2];
  for (const x of i) {
    const v = x.userData.piece.index, w = a.get(v), N = [0, 1].map((k) => ((w.lo[k] + w.hi[k]) / 2 - m[k]) * zv);
    x.position.copy(s[0]).multiplyScalar(N[0]).addScaledVector(s[1], N[1]).addScaledVector(r, p.get(v)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function Ul(e, t, n, i) {
  return t.intersectObjects(Uo(e), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece?.part || null;
}
const Uv = 5592405, Rs = 0.35, Wv = 1;
function Hv(e, t) {
  for (const n of _o(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Uv : 0);
    for (const r of n.children) r.material.opacity = i ? Wv : Rs;
  }
}
const Uo = (e) => e.children.filter((t) => t.isMesh && !Ht(t.name) && t.name !== "target");
function Gv(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new At();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new At();
  for (const a of Uo(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new q()), o = new q(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), s = e.parent ? e.parent.getWorldQuaternion(new qr()) : new qr();
  return e.position.copy(o).applyQuaternion(s.invert()), e.updateMatrixWorld(!0), n.translate(o);
}
function vf(e) {
  const t = new At();
  for (const n of Uo(e)) t.expandByObject(n);
  return t;
}
const Wl = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: ah
};
function qv(e, t) {
  const n = new Ze({
    ...Wl,
    clippingPlanes: [t],
    side: oh,
    stencilFail: dr,
    stencilZFail: dr,
    stencilZPass: dr
  }), i = new Ze({
    ...Wl,
    clippingPlanes: [t],
    side: lh,
    stencilFail: fr,
    stencilZFail: fr,
    stencilZPass: fr
  });
  return [n, i].map((r) => {
    const o = new Ue(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function Kv() {
  const e = new Ue(
    new Pc(1, 1),
    new js({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: Ie.cap,
      metalness: 0,
      roughness: 0.85,
      side: Gn,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: ih,
      stencilFail: ur,
      stencilZFail: ur,
      stencilZPass: ur
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function Yv(e, t, n, i) {
  const r = new gn();
  r.setAttribute("position", new xn(new Float32Array(e), 3));
  const o = new Ze({
    color: mf(t, i),
    transparent: !0,
    opacity: Sv[t],
    side: Gn,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new Ue(r, o);
}
function Xv(e, t, n) {
  const i = new gn();
  i.setAttribute("position", new xn(new Float32Array(e), 3));
  const r = new Gt(
    new In(i, 1),
    new dt({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function Qv(e, t, n, i, r) {
  const o = [];
  for (let d = 0; d + 5 < e.length; d += 3) o.push(...e.slice(d, d + 6));
  const s = new gn();
  s.setAttribute("position", new xn(new Float32Array(o), 3));
  const a = new je(), l = new Gt(s, new dt({ color: r.sharp, clippingPlanes: [i] })), c = new Gt(
    s,
    new dt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const f = new Ue(new qi(1, 12, 8), new Ze({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return f.position.set(t[0], t[1], t[2]), f.scale.setScalar(n * 0.8), f.renderOrder = 999, a.add(l, c, f), a;
}
function Zv(e, t, n, i) {
  const r = new je();
  if (e.length === 0) return r;
  const o = new qi(1, 12, 8), s = new Ze({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] });
  for (const a of e) {
    const l = new Ue(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new gn();
    c.setAttribute("position", new xn(new Float32Array([...a, ...l]), 3));
    const f = new Gt(
      c,
      new dt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n] })
    );
    f.renderOrder = 998, r.add(f);
  }
  return r;
}
function Jv(e, t, n, i) {
  const r = new Ze({ color: mf(t, i), depthTest: !1, depthWrite: !1 }), o = new Ue(new qi(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const ew = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Te(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), ew(n.material));
  });
}
const tw = ["x", "y", "z"], nw = 0.25;
function wf(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new q());
  for (const r of ["x", "y"]) {
    const o = t[r];
    o !== void 0 && (n.min[r] = i[r] - o / 2, n.max[r] = i[r] + o / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function iw(e, t) {
  const n = [], i = new ch(), r = new q();
  for (const o of e.children) {
    if (!o.isMesh || Ht(o.name) || o.name === "target") continue;
    const { attributes: s, index: a } = o.geometry, l = a?.count ?? s.position.count;
    for (let c = 0; c < l; c += 3) {
      const f = (h) => a ? a.getX(c + h) : c + h;
      i.setFromAttributeAndIndices(s.position, f(0), f(1), f(2));
      const d = [i.a, i.b, i.c];
      if (!d.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of d) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new gn().setAttribute("position", new xn(new Float32Array(n), 3)) : null;
}
function rw(e, t, n) {
  const i = [], r = [], o = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = wf(n, e.outline);
    i.push({
      ...o,
      kind: "box",
      axis: "z",
      size: l.getSize(new q()).toArray(),
      at: l.getCenter(new q()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...o, kind: "cylinder", axis: tw[l.axis], size: [c, c, l.depth], at: l.center });
  const s = new je().add(
    Ds({ shapes: i, motion: null }, !1, nw),
    Ds({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const f = iw(t, l);
    if (!f) continue;
    const d = new Ue(f, new Ze({ color: 5088255, opacity: 0.45, side: Gn, ...a })), h = new Pi(
      new Dc().fromEdgesGeometry(new In(f)),
      new Kr({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, h.renderOrder = 4;
    for (const p of [d, h]) p.position.setComponent(l.axis, c * l.travel);
    s.add(d, h);
  }
  return s;
}
const Vs = 1e6, sw = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, Hl = 10, ow = 42, aw = 4e3, lw = Math.PI / 12, Gl = 1.8, cw = 2, ql = 0.9, uw = 320, lr = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Wo(e, t) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  const [n, i, r, o] = t, s = (l, c, f) => 3 * (1 - l) ** 2 * l * c + 3 * (1 - l) * l ** 2 * f + l ** 3;
  let a = e;
  for (let l = 0; l < 8; l++) {
    const c = s(a, n, r) - e;
    if (Math.abs(c) < 1e-4) break;
    const f = 3 * (1 - a) ** 2 * n + 6 * (1 - a) * a * (r - n) + 3 * a ** 2 * (1 - r);
    if (Math.abs(f) < 1e-6) break;
    a -= c / f;
  }
  return s(a, i, o);
}
const Kl = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Yl = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function dw(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? Kl(t) : [], a = e ? Kl(e) : [];
  for (const p of s)
    p.material.transparent = !0, p.material.opacity = 0;
  for (const p of a)
    p.material.transparent = !0, p.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let f = 0, d = !0;
  const h = () => {
    if (f = 0, !d) return;
    const p = Math.min(1, (i() - l) / c);
    for (const m of s) m.material.opacity = m.opacity * p;
    for (const m of a) m.material.opacity = m.opacity * (1 - p);
    if (n.render(), p < 1) {
      f = r(h);
      return;
    }
    d = !1, Yl(s), n.onDone();
  };
  return f = r(h), () => {
    d && (d = !1, f && o(f), Yl(s));
  };
}
const fw = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), hw = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Ho(e, t, n) {
  if (!e.controls) return !1;
  const i = new q().fromArray(t.position), r = new q().fromArray(t.target);
  if (!xf(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new q()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), yf(e.camera, n);
}
function kf(e, t) {
  return !e.controls || !xf(e.camera.position, e.controls.target, t) ? !1 : yf(e.camera, t);
}
function It(e, t) {
  e.plate && (e.scene.remove(e.plate), Te(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? pw(e) : null;
  e.plateSize = n, n && (e.plate = Mv(n, e.pitch), e.keptClear && e.plate.add(Pv(e.keptClear)), e.scene.add(e.plate));
}
function pw(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new At().setFromObject(e.part) : Ls(e.sketch)).getSize(new q()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function $r(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && bf(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0, ni(e), Nf(e);
}
function Xl(e, t) {
  !e.part || e.explode || !t && !e.previewing || (cv(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing, ni(e), e.render());
}
const mw = 1.1;
function Go(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new q(), added: 0 };
}
function Nf(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, Go(e), e.explode) {
    const t = vf(e.part), n = t.getCenter(new q()).sub(e.box.getCenter(new q())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new mh()).radius / Math.sin(r) * mw, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function Ql(e, t) {
  if (!e.part) return;
  Go(e), e.explode && bf(e.part, 0), e.box = Gv(e.part, !!e.keptClear), e.size = e.box.getSize(new q()).length(), e.quiet = !0, !(e.framed ? kf(e, e.box) : t && Ho(e, t, e.box)) && e.controls && (e.keptClear && e.plateSize ? Dv(e.camera, e.controls, e.plateSize) : ar(e.camera, e.controls, e.box)), e.quiet = !1, e.framed = !0;
}
function Zl(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, ar(e.camera, e.controls, new At(new q(-50, -50, 0), new q(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function gw(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), ni(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Ls(e.sketch), i = n.getCenter(new q());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Ls(e.sketch), e.size = e.box.getSize(new q()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, o = !e.framed;
  e.quiet = !0;
  const s = e.framed ? kf(e, e.box) : t ? Ho(e, t, e.box) : !1;
  s || ar(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, o && !s && xw(e, r);
}
function Or(e, t, n) {
  e.sketch = t ? Ds(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), gw(e, n);
}
function Nn(e, t) {
  e.change && (e.root.remove(e.change), Te(e.change)), e.change = t && e.part ? rw(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? wf(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), ni(e));
}
function xw(e, t) {
  const n = e.controls;
  if (!n || lr()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const i = { position: e.camera.position.clone(), target: n.target.clone() }, r = performance.now();
  e.quiet = !0;
  const o = () => {
    e.nudgeRaf = 0;
    const s = Math.min(1, (performance.now() - r) / (Z.arrive * 1e3)), a = Wo(s, de.out);
    e.camera.position.lerpVectors(t.position, i.position, a), n.target.lerpVectors(t.target, i.target, a), n.update(), s >= 1 && (e.quiet = !1), e.render(), s < 1 && (e.nudgeRaf = requestAnimationFrame(o));
  };
  o();
}
function Br(e, t, n, i) {
  if (i || lr()) {
    if (!t) return;
    e.root.remove(t), Te(t);
    return;
  }
  const r = t ?? new je();
  e.fading = {
    group: r,
    cancel: dw(t, n, {
      seconds: Z.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Te(r), e.render();
      }
    })
  };
}
function zr(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Te(t.group));
}
function yw(e) {
  const t = e.controls;
  if (!t || lr()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new q(0, 0, 1), o = performance.now(), s = Z.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, lw * Wo(l, de.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Fs(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Te(e.purge), e.purge = null);
}
function bw(e) {
  if (!e.plate || !e.plateSize || lr()) return !1;
  const [t, n] = e.plateSize, i = Ev(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * Wo(a / Gl, de.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Gl - cw;
    if (r.opacity = c <= 0 ? ql : ql * (1 - Math.min(1, c / Z.settle)), e.render(), c < Z.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    Fs(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Jl(e, t, n) {
  !t || n.current || (n.current = bw(e));
}
function En(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function vw(e) {
  if (En(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || Ht(t.name) || t.name === "target"))
        for (const n of qv(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function Tn(e, t) {
  if (!t || t.hidden) {
    e.cutting = !1, e.cutHeld = !!t, t || (e.cutSign = 0), e.cap.visible = !1;
    for (const f of e.writers) f.visible = !1;
    e.plane.constant = Vs, e.render();
    return;
  }
  if ((!(e.cutting || e.cutHeld) || e.cutAxis !== t.axis) && (e.cutAxis = t.axis, e.cutSign = 0), e.cutting = !0, e.cutHeld = !1, !e.part) {
    e.cap.visible = !1, e.plane.constant = Vs, e.render();
    return;
  }
  e.writers.length || vw(e);
  const n = vf(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = sw[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const f of e.writers) f.visible = !0;
  const c = n.getSize(new q()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new q()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function jr(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Te(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...yv(r, e.plane, e.size));
    }
    e.render();
  }
}
function Sn(e, t, n, i, r) {
  for (const a of e.marks.children) Te(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const f = Yv(a.face, a.severity, e.plane, Ie);
      f.position.copy(o), f.userData.finding = l, l === n && (f.material.opacity = Cv, f.add(Xv(a.face, e.plane, Ie))), e.marks.add(f), e.glows.push(f);
    }
    if (!a.where) return;
    const c = Jv(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      Ie
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = Qv(a.line, a.at, s, e.plane, Ie);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = Zv(r, s, e.plane, Ie);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function ec(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function tc(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function ni(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing;
  for (const n of e.part?.children ?? []) jo(n.name) && (n.visible = t);
}
function ww(e) {
  const t = new At();
  for (const n of e.children) {
    if (!n.isMesh || Ht(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const kw = 10;
function Nw(e, t, n, i, r) {
  const o = (p) => e.localToWorld(p).project(n), s = new q(...t.center), a = o(s.clone());
  if (a.z > 1) return null;
  const l = "diameter" in t, d = (l ? [0, 1, 2].filter((p) => p !== t.axis) : [t.axis]).map((p) => {
    const m = o(s.clone().add(new q().setComponent(p, l ? 1 : t.travel))), x = (m.x - a.x) * i / 2, v = (a.y - m.y) * r / 2, w = Math.hypot(x, v), N = (l && x < 0 ? -w : w) || 1;
    return { dir: [x / N, v / N], pxPerMm: w };
  }).sort((p, m) => m.pxPerMm - p.pxPerMm)[0];
  d.pxPerMm < 0.1 && (d.pxPerMm = 0);
  const h = l ? t.diameter * d.pxPerMm / 2 : 0;
  return { ...d, edge: [(1 + a.x) * i / 2, (1 - a.y) * r / 2 - h], out: [0, -1] };
}
function Tw(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((S) => S !== s), l = t.min.toArray(), c = t.max.toArray(), f = (S) => {
    const M = e.localToWorld(new q(S[0], S[1], S[2])).project(i);
    return { x: (M.x + 1) / 2 * r, y: (1 - M.y) / 2 * o, z: M.z, world: e.localToWorld(new q(S[0], S[1], S[2])) };
  }, d = f([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const S of [l, c])
    for (const M of [l, c]) {
      const D = (B) => {
        const _ = [0, 0, 0];
        return _[s] = B[s], _[a[0]] = S[a[0]], _[a[1]] = M[a[1]], _;
      }, A = f(D(l)), C = f(D(c)), L = f(D(l.map((B, _) => (B + c[_]) / 2)));
      if (L.z > 1) continue;
      const y = n === "z" ? L.x : M === l ? -L.world.distanceTo(i.position) : -1 / 0;
      (!h || y > h.score) && (h = { a: A, b: C, mid: L, score: y });
    }
  if (!h) return null;
  const p = c[s] - l[s];
  let m = h.b.x - h.a.x, x = h.b.y - h.a.y;
  const v = Math.hypot(m, x);
  if (!p || v < 1) return null;
  m /= v, x /= v, (m < -0.2 || Math.abs(m) <= 0.2 && x > 0) && (m = -m, x = -x);
  let w = h.mid.x - d.x, N = h.mid.y - d.y;
  const k = Math.hypot(w, N) || 1;
  return w /= k, N /= k, {
    edge: [h.mid.x, h.mid.y],
    out: [w, N],
    dir: [m, x],
    pxPerMm: v / p
  };
}
function Gk(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: f, camera: d, settleKey: h, purge: p, explode: m, className: x } = e, [v, w] = V(!1), N = v || !!e.gridfinity, k = R(null), S = R(null), M = R(null), D = R(!1), A = R(null), C = R(null), L = R(null), y = R(e);
  y.current = e;
  const B = R(!1), _ = R([]), $ = R([]), ee = R(null), j = R([]), se = ve(() => Tv(e.sketch), [e.sketch?.id]), ne = R(se);
  ne.current = se;
  const G = e.anchors ?? [], F = e.sizes ?? [], Y = [...G.map((b) => `${b.key}@${b.point.join(",")}`), ...F.map((b) => `${b.key}@${b.axis}:${b.feature?.center}`)].join("|");
  rt(() => {
    e.anchors?.length && M.current?.place();
  }, [e.anchors]), z(() => {
    M.current?.render();
  }, [Y]), z(() => {
    const b = S.current;
    if (!b) return;
    const T = new uh();
    T.background = new Xo(Wi().stage);
    const P = new dh(45, 1, 0.1, 1e4);
    P.up.set(0, 0, 1);
    const W = new je(), J = new je();
    W.add(J), T.add(W);
    for (const re of Av()) T.add(re);
    const X = Kv();
    T.add(X);
    const E = {
      renderer: null,
      scene: T,
      camera: P,
      controls: null,
      plane: new fh(new q(0, 0, -1), Vs),
      root: W,
      rims: new je(),
      marks: J,
      cap: X,
      part: null,
      fading: null,
      ghost: null,
      sketch: null,
      change: null,
      changeBox: null,
      plate: null,
      floorGrid: e.floorGrid ?? !0,
      keptClear: e.keptClear,
      plateSize: null,
      pitch: Hl,
      purge: null,
      writers: [],
      glows: [],
      previewing: !1,
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new q(), added: 0 },
      box: new At(),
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
    const ge = document.createElement("canvas");
    ge.addEventListener("webglcontextrestored", (re) => {
      E.renderer?.getContext().isContextLost() ? re.stopImmediatePropagation() : E.render();
    });
    try {
      E.renderer = new hh({ canvas: ge, antialias: !0, stencil: !0 });
    } catch {
      b.setAttribute("data-nogl", "");
    }
    const be = E.renderer?.domElement ?? null;
    let De;
    E.renderer && be && (E.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), E.renderer.localClippingEnabled = !0, be.className = "block h-full w-full", b.appendChild(be), E.controls = new fv(P, be), De = dv(be, E.controls, () => {
      A.current = C.current = null;
    }));
    const Dt = () => {
      if (E.raf = 0, !E.renderer || !E.controls) return;
      const re = E.controls.update();
      re || E.controls.stopMotion(), E.renderer.render(T, P), k.current && gv(k.current, P), E.place(), re && E.render();
    };
    E.place = () => {
      const re = E.part?.children.find((Pe) => Pe.isMesh && !Ht(Pe.name));
      for (const [Pe, we] of (y.current.anchors ?? []).entries()) {
        const ae = _.current[Pe];
        if (!ae) continue;
        const he = re ? re.localToWorld(new q(...we.point)).project(P) : null;
        if (!he || he.z > 1 || E.explode || E.loaded !== E.generation) {
          ae.style.visibility = "hidden";
          continue;
        }
        const et = (he.x + 1) / 2 * E.lastW, tt = et > E.lastW - uw;
        ae.toggleAttribute("data-flip", tt), ae.style.visibility = "visible";
        const Be = (1 - he.y) / 2 * E.lastH;
        if (we.keepVisible) {
          const qe = et - (tt ? ae.offsetWidth : 0), gt = Math.max(10, Math.min(qe, E.lastW - ae.offsetWidth - 10)), vn = Be + ae.offsetHeight + 24 < E.lastH, wn = qe === gt ? 0 : vn ? 20 : -ae.offsetHeight - 10, ri = Math.max(12, Math.min(Be + wn, E.lastH - ae.offsetHeight - 10));
          ae.style.setProperty("--pin-x", `${qe - gt}px`), ae.style.setProperty("--pin-y", `${Be - ri}px`), ae.style.transform = `translate(${gt}px, ${ri}px)`;
        } else
          ae.style.transform = `translate(${et}px, ${Be}px)${tt ? " translateX(-100%)" : ""}`;
      }
      for (const [Pe, we] of (y.current.sizes ?? []).entries()) {
        const ae = $.current[Pe];
        if (!ae) continue;
        const he = !re || !E.localBox || E.explode ? null : we.feature ? Nw(re, we.feature, P, E.lastW, E.lastH) : Tw(re, E.changeBox ?? E.localBox, we.axis, P, E.lastW, E.lastH);
        if (!he || !we.feature && (he.edge[0] < 0 || he.edge[0] > E.lastW || he.edge[1] < 0 || he.edge[1] > E.lastH)) {
          ae.style.visibility = "hidden";
          continue;
        }
        ae.style.visibility = "visible", ae.dataset.dx = String(he.dir[0]), ae.dataset.dy = String(he.dir[1]), ae.dataset.pxMm = String(he.pxPerMm);
        const [et, tt] = he.out, Be = ae.offsetWidth / 2, qe = ae.offsetHeight / 2, gt = kw + Math.min(et ? Be / Math.abs(et) : 1 / 0, tt ? qe / Math.abs(tt) : 1 / 0), vn = he.edge[0] + et * gt - Be, wn = he.edge[1] + tt * gt - qe;
        ae.style.transform = `translate(${Math.max(4, Math.min(vn, E.lastW - 2 * Be - 4))}px, ${Math.max(4, Math.min(wn, E.lastH - 2 * qe - 4))}px)`;
      }
      const Oe = [];
      for (const [Pe, we] of ne.current.entries()) {
        const ae = j.current[Pe];
        if (!ae) continue;
        const he = E.sketch?.visible ? E.sketch.localToWorld(we.point.clone()).project(P) : null, [et, tt] = [ae.offsetWidth, ae.offsetHeight], Be = he ? (he.x + 1) / 2 * E.lastW - et / 2 : 0, qe = he ? (1 - he.y) / 2 * E.lastH - tt / 2 : 0, gt = !!he && he.z <= 1 && Oe.every(([vn, wn, ri, Wf]) => Be > ri || Be + et < vn || qe > Wf || qe + tt < wn);
        ae.style.visibility = gt ? "visible" : "hidden", gt && (ae.style.transform = `translate(${Be}px, ${qe}px)`, Oe.push([Be - 4, qe - 4, Be + et + 4, qe + tt + 4]));
      }
    }, E.render = () => {
      !E.renderer || E.raf || (E.raf = requestAnimationFrame(Dt));
    };
    const Lt = (re, Oe) => {
      const Pe = Math.floor(re), we = Math.floor(Oe);
      !Pe || !we || Pe === E.lastW && we === E.lastH || (E.lastW = Pe, E.lastH = we, E.renderer?.setSize(Pe, we, !1), P.aspect = Pe / we, P.updateProjectionMatrix(), E.render());
    }, mt = new ResizeObserver((re) => {
      const Oe = re[re.length - 1].contentRect;
      Lt(Oe.width, Oe.height);
    });
    mt.observe(b), Lt(b.clientWidth, b.clientHeight);
    const Je = () => {
      E.camTimer = null, E.controls && y.current.onCamera?.({
        position: E.camera.position.toArray(),
        target: E.controls.target.toArray()
      });
    }, Ge = () => {
      E.render(), !(E.quiet || !E.part && !E.sketch) && (E.camTimer && clearTimeout(E.camTimer), E.camTimer = setTimeout(Je, 250));
    };
    E.controls?.addEventListener("change", Ge);
    const at = new MutationObserver(() => {
      T.background = new Xo(Wi().stage), E.plateSize && It(E, E.plateSize), E.sketch && Nv(E.sketch), E.render();
    });
    return at.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      at.disconnect(), mt.disconnect(), E.raf && cancelAnimationFrame(E.raf), E.nudgeRaf && cancelAnimationFrame(E.nudgeRaf), E.camTimer && (clearTimeout(E.camTimer), Je()), E.generation++, E.targetGeneration++, Te(E.rims), E.controls?.removeEventListener("change", Ge), De?.(), E.controls?.dispose(), En(E), Fs(E);
      for (const re of J.children) Te(re);
      zr(E), E.part && Te(E.part), E.sketch && Te(E.sketch), E.change && Te(E.change), E.ghost && (E.ghost.geometry.dispose(), E.ghost.material.dispose()), E.plate && Te(E.plate), Te(X), E.renderer?.setAnimationLoop(null), E.renderer?.forceContextLoss(), E.renderer?.dispose(), be?.remove(), delete b.__nurbViewer, M.current = null;
    };
  }, []), z(() => {
    const b = M.current;
    if (!b || !b.controls) return;
    const T = ++b.generation;
    zr(b);
    const P = () => {
      b.part && (b.root.remove(b.part), b.ghost && b.part.remove(b.ghost), Te(b.part), b.part = null, b.localBox = null);
    };
    if (!t && !e.comparison) {
      P(), Nn(b, null), ce(b, null), b.pieces = 0, y.current.onPieces?.(0), It(b, y.current.bed), Zl(b), En(b), Sn(b, [], null, null), Tn(b, y.current.section);
      return;
    }
    const W = new Qo();
    (e.comparison ? W.parseAsync(Uint8Array.from(atob(e.comparison.glb), (X) => X.charCodeAt(0)).buffer, "") : W.loadAsync(t)).then((X) => {
      if (T !== b.generation) {
        Te(X.scene);
        return;
      }
      const E = $v(X.scene, b.plane, Ie);
      if (b.loaded = T, b.loadedUrl = t ?? void 0, !E.children.length) {
        P(), Te(E), En(b), Sn(b, [], null, null), Tn(b, y.current.section);
        return;
      }
      const ge = b.part;
      ge && b.ghost && ge.remove(b.ghost), b.ghost && E.add(b.ghost), tc(E, y.current.scenery ?? !0), y.current.comparison && ec(E, y.current.comparison.layer), b.hardware = y.current.hardware ?? !0, b.root.add(E, b.rims), b.part = E, b.localBox = ww(E), Nn(b, null), ce(b, null), b.pieces = Ov(E), Ql(b, y.current.camera), $r(b, y.current.explode ?? 0, y.current.up), Xl(b, y.current.playback), y.current.onPieces?.(b.pieces), It(b, y.current.bed), Jl(b, y.current.purge, B), L.current = y.current.camera ?? null, Nn(b, y.current.change), En(b), Tn(b, y.current.section), jr(b, y.current), Sn(b, y.current.findings ?? [], y.current.highlight, y.current.sharpEdges, y.current.measure);
      const be = b.sketch;
      Or(b, y.current.sketch, null);
      const De = ge && be ? new je().add(ge, be) : ge ?? be;
      De && (b.root.add(De), Br(b, De, E, !!y.current.instantSwap)), b.render();
    }).catch((X) => {
      if (T !== b.generation) return;
      Nn(b, y.current.change), y.current.comparison?.failed();
      const E = b.sketch;
      Or(b, y.current.sketch, null), Br(b, E, b.sketch, !0), b.render(), console.warn(`ViewerIsland: could not load ${t}`, X);
    });
  }, [t, e.comparison?.glb]), z(() => {
    const b = M.current;
    !b || !e.comparison || (ec(b.part, e.comparison.layer), b.render());
  }, [e.comparison?.layer]), z(() => {
    const b = M.current;
    if (!b) return;
    const { sketch: T } = y.current;
    if (t && b.loaded !== b.generation || !T && !b.sketch) return;
    zr(b);
    const P = b.sketch;
    Or(b, T, y.current.camera), b.part || It(b, y.current.bed), Br(b, P, b.sketch, !1), b.render();
  }, [e.sketch?.id]);
  const ie = JSON.stringify(e.change ?? null);
  z(() => {
    const b = M.current;
    !b || t && b.loaded !== b.generation || !e.change && !b.change || (Nn(b, e.change), b.render());
  }, [ie]);
  const xe = (i ?? [0, 0, 0]).join(",");
  z(() => {
    const b = M.current;
    if (!b || !b.controls) return;
    const T = ++b.targetGeneration;
    if (b.ghost && (b.ghost.parent?.remove(b.ghost), b.ghost.geometry.dispose(), b.ghost.material.dispose(), b.ghost = null), !n) {
      b.render();
      return;
    }
    new Qo().loadAsync(n).then((P) => {
      if (T !== b.targetGeneration) {
        Te(P.scene);
        return;
      }
      const W = hw(P.scene);
      if (!W) return;
      W.attributes.normal || W.computeVertexNormals();
      const J = new Ue(
        W,
        new js({
          color: Ie.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Gn,
          clippingPlanes: [b.plane]
        })
      );
      J.name = "target";
      const X = xe.split(",").map(Number);
      J.position.set(X[0], X[1], X[2]), b.ghost = J, b.part?.add(J), b.render();
    }).catch(() => {
    });
  }, [n, xe]), rt(() => {
    const b = M.current;
    b && jr(b, y.current);
  }, [t, e.holes, e.activeSize]), rt(() => {
    A.current = C.current = null, S.current && (S.current.style.cursor = "");
  }, [t, !!e.playback]), rt(() => {
    const b = M.current;
    b && Xl(b, b.loadedUrl === t ? e.playback : void 0);
  }, [e.playback, t]), z(() => {
    const b = M.current;
    !b || b.loaded !== b.generation || Sn(b, r ?? [], o, s, a);
  }, [r, o, s, a]), z(() => {
    const b = M.current;
    b && (tc(b.part, e.scenery ?? !0), b.render());
  }, [e.scenery]), z(() => {
    const b = M.current;
    b && (b.hardware = e.hardware ?? !0, ni(b), b.render());
  }, [e.hardware]), z(() => {
    const b = M.current;
    b && (b.floorGrid = e.floorGrid ?? !0, b.keptClear = e.keptClear, b.floorGrid || Fs(b), It(b, l), Zl(b), b.render());
  }, [l?.[0], l?.[1], !l, e.floorGrid, JSON.stringify(e.keptClear)]);
  const He = R(h);
  z(() => {
    const b = M.current, T = He.current;
    He.current = h, !(!b || h === void 0 || h === T) && yw(b);
  }, [h]), z(() => {
    const b = M.current;
    b && Jl(b, p, B);
  }, [p, l?.[0], l?.[1]]), z(() => {
    let b = null;
    const T = () => {
      w(!0), b && clearTimeout(b), b = setTimeout(() => w(!1), aw);
    };
    return window.addEventListener("nurb:gridfinity", T), () => {
      window.removeEventListener("nurb:gridfinity", T), b && clearTimeout(b);
    };
  }, []), z(() => {
    const b = M.current;
    b && (b.pitch = N ? ow : Hl, It(b, y.current.bed), b.render());
  }, [N]);
  const Ve = (c ?? [0, 0, 1]).join(",");
  z(() => {
    const b = M.current;
    if (!b) return;
    const T = new q(...Ve.split(",").map(Number)).normalize();
    b.root.quaternion.setFromUnitVectors(T, new q(0, 0, 1)), b.root.updateMatrixWorld(!0), b.part && (Ql(b, y.current.camera), $r(b, b.explode, y.current.up), It(b, y.current.bed), Tn(b, y.current.section), jr(b, y.current), Sn(b, y.current.findings ?? [], y.current.highlight, y.current.sharpEdges, y.current.measure)), b.render();
  }, [Ve]), z(() => {
    const b = M.current;
    b && Tn(b, f);
  }, [f]), z(() => {
    const b = M.current;
    b && $r(b, m ?? 0, y.current.up);
  }, [m]);
  const fe = !!e.onPick;
  z(() => {
    const b = M.current;
    b && fe && ce(b, null);
  }, [fe]), z(() => {
    const b = M.current;
    if (!b || !(b.part || b.sketch) || !d || fw(d, L.current)) return;
    L.current = d, b.nudgeRaf && cancelAnimationFrame(b.nudgeRaf), b.nudgeRaf = 0, b.quiet = !0;
    const T = Ho(b, d, b.box);
    b.quiet = !1, T && b.render();
  }, [d]);
  function Ee(b) {
    const T = M.current;
    if (!(!T?.controls || !(T.part || T.sketch))) {
      if (T.nudgeRaf && cancelAnimationFrame(T.nudgeRaf), T.nudgeRaf = 0, T.quiet = !1, T.controls.stopMotion(), Go(T), b === "home")
        ar(T.camera, T.controls, T.box);
      else {
        const P = T.camera.position.distanceTo(T.controls.target);
        T.box.getCenter(T.controls.target), T.camera.position.fromArray(b), b[0] === 0 && b[1] === 0 && (T.camera.position.y = -1e-6), T.camera.position.setLength(P).add(T.controls.target), T.controls.update();
      }
      Nf(T);
    }
  }
  const O = (b, T) => {
    const P = S.current?.getBoundingClientRect();
    if (!P?.width || !P.height) return null;
    const W = new ph();
    return W.setFromCamera(
      new cn((b.clientX - P.left) / P.width * 2 - 1, -((b.clientY - P.top) / P.height) * 2 + 1),
      T.camera
    ), W;
  };
  function te(b, T) {
    const P = y.current.playback;
    if (!P || !T || !b.part || b.loadedUrl !== t || b.loaded !== b.generation) return;
    const W = T.intersectObjects(b.part.children.filter((E) => E.visible && E.isMesh), !1).find((E) => !b.cutting || b.plane.distanceToPoint(E.point) >= 0), J = W?.object.userData.piece;
    if (!W || !J) return;
    const X = P.tracks.findIndex((E) => E.pieces.includes(J.index));
    if (X >= 0) return { index: X, piece: J, point: W.point };
  }
  const ce = (b, T, P) => {
    const W = ee.current, J = S.current?.getBoundingClientRect();
    W && J && T && P ? (W.textContent = `Open ${Fe(T)}`, W.style.transform = `translate(${P.clientX - J.left + 14}px, ${P.clientY - J.top + 14}px)`, W.style.visibility = "visible") : W && (W.style.visibility = "hidden"), S.current && (S.current.style.cursor = T ? "pointer" : ""), !(T === b.lit || !b.part) && (b.lit = T, Hv(b.part, T), b.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: S,
      className: I("relative block h-full w-full", e.onPick && "cursor-crosshair", x),
      onMouseDown: (b) => {
        D.current && b.preventDefault();
      },
      onPointerDown: (b) => {
        D.current = !1;
        const T = M.current, P = y.current.playback;
        if (A.current = null, C.current = b.isPrimary === !1 || T?.controls?.enabled === !1 ? null : [b.clientX, b.clientY], !C.current || !P || !T?.part || b.target !== T.renderer?.domElement || b.button !== 0 || b.shiftKey || b.ctrlKey || b.metaKey) return;
        const W = te(T, O(b, T));
        if (!W) return;
        T.controls?.stopMotion();
        const J = P.tracks[W.index], { width: X, height: E } = b.currentTarget.getBoundingClientRect();
        A.current = {
          id: b.pointerId,
          origin: new cn(b.clientX, b.clientY),
          index: W.index,
          active: !1,
          start: J === P.track ? P.frame : J.positions.indexOf(J.at),
          path: uv(J, W.piece.index, W.point, T.part, T.camera, X, E)
        };
      },
      onLostPointerCapture: () => {
        A.current = null;
      },
      onPointerCancel: () => {
        A.current = C.current = null;
      },
      onPointerMove: (b) => {
        const T = M.current, P = A.current, { onPiece: W, onPick: J, playback: X } = y.current;
        if (P && X && P.id === b.pointerId) {
          const be = new cn(b.clientX, b.clientY).sub(P.origin);
          if (!P.active) {
            if (be.length() <= 5) return b.stopPropagation();
            if (C.current = null, T && ce(T, null), Math.abs(be.cross(P.path)) > Math.abs(be.dot(P.path))) {
              A.current = null;
              return;
            }
            P.active = !0, b.currentTarget.style.cursor = "grabbing";
          }
          b.stopPropagation();
          const De = X.tracks[P.index], Dt = De.positions.length - 1, Lt = Math.round(be.dot(P.path) / P.path.lengthSq() * Dt);
          X.seek(De, Math.max(0, Math.min(Dt, P.start + Lt)), !0);
          return;
        }
        if (!T?.part || !T.pieces || !W && !X || J || b.buttons) return;
        const E = O(b, T), ge = te(T, E);
        ge ? (ce(T, ge.piece.part || null, b), b.currentTarget.style.cursor = "grab", ee.current && ge.piece.part && (ee.current.textContent = `Drag to move · Click to open ${Fe(ge.piece.part)}`)) : ce(T, E && W ? Ul(T.part, E, T.plane, T.cutting) : null, b);
      },
      onPointerLeave: () => {
        const b = M.current;
        b && ce(b, null);
      },
      onPointerUp: (b) => {
        A.current && (b.currentTarget.style.cursor = ""), A.current = null;
        const T = C.current;
        C.current = null;
        const P = M.current, { onHighlight: W, onPick: J, onPiece: X, holes: E, faces: ge, onFeature: be } = y.current;
        if (!T || !P || !W && !J && !X && !be || Math.hypot(b.clientX - T[0], b.clientY - T[1]) > 5) return;
        const De = O(b, P);
        if (!De) return;
        if (J) {
          if (P.loaded !== P.generation) return;
          const mt = (P.part?.children ?? []).filter((re) => re.isMesh), Je = (re) => !P.cutting || P.plane.distanceToPoint(re.point) >= 0, Ge = De.intersectObjects(mt.filter((re) => !Ht(re.name)), !1).find(Je), at = Ge ?? De.intersectObjects(mt.filter((re) => re.name === "context" && re.visible), !1).find(Je);
          if (at?.face) {
            const re = at.object.worldToLocal(at.point.clone()), Oe = at.face.normal;
            J({ point: [re.x, re.y, re.z], normal: [Oe.x, Oe.y, Oe.z], on: Ge ? "part" : "object" });
          }
          return;
        }
        const Dt = P.marks.visible ? De.intersectObjects(P.glows, !1).find((mt) => !P.cutting || P.plane.distanceToPoint(mt.point) >= 0) : void 0;
        if (Dt) {
          W?.(Dt.object.userData.finding);
          return;
        }
        const Lt = X && P.part ? Ul(P.part, De, P.plane, P.cutting) : null;
        if (Lt && X) {
          ce(P, null), X(Lt);
          return;
        }
        if (be && (E?.length || ge?.length) && P.part && P.loadedUrl === t && P.loaded === P.generation && !P.explode && b.button === 0) {
          const mt = P.part.children.filter((Ge) => Ge.isMesh && Ge.visible), Je = De.intersectObjects(mt, !1).find((Ge) => !P.cutting || P.plane.distanceToPoint(Ge.point) >= 0);
          if (Je?.face && !Ht(Je.object.name)) {
            const Ge = Je.object.worldToLocal(Je.point.clone()), at = Je.face.normal, re = bv(E ?? [], Ge, at, P.size), Oe = ge?.filter(({ axis: we, center: ae, sign: he }) => he * at.getComponent(we) > 0.999 && Math.abs(Ge.getComponent(we) - ae[we]) < 1e-3), Pe = re ?? (Oe?.length === 1 ? Oe[0] : null);
            if (Pe) {
              D.current = b.pointerType === "touch", be(Pe);
              return;
            }
          }
        }
        be?.(null), W?.(null);
      },
      children: [
        G.map((b, T) => /* @__PURE__ */ u(
          "div",
          {
            ref: (P) => {
              _.current[T] = P;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (P) => P.stopPropagation(),
            onPointerUp: (P) => P.stopPropagation(),
            children: b.node
          },
          b.key
        )),
        F.map((b, T) => /* @__PURE__ */ u(
          "div",
          {
            ref: (P) => {
              $.current[T] = P;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (P) => {
              D.current = !1, P.stopPropagation();
            },
            onPointerUp: (P) => P.stopPropagation(),
            onWheel: (P) => S.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", P.nativeEvent)),
            children: b.node
          },
          b.key
        )),
        se.map(({ text: b }, T) => /* @__PURE__ */ u(
          "div",
          {
            ref: (P) => {
              j.current[T] = P;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: b
          },
          b
        )),
        /* @__PURE__ */ u(
          "div",
          {
            ref: ee,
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
          e.viewCube && /* @__PURE__ */ u(xv, { cube: k, snap: Ee })
        ] })
      ]
    }
  );
}
const Sw = de.out, Cw = { duration: Z.settle, ease: Sw }, Aw = { duration: 0 };
function Mw({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = V("idle"), r = R("idle"), o = R(0), s = R(null), a = R(!0), l = R(e);
  l.current = e;
  const c = ue(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), f = ue(() => {
    if (r.current === "pending") return;
    c();
    const d = ++o.current;
    r.current = "pending", i("pending");
    const h = (p) => {
      !a.current || d !== o.current || (r.current = p, i(p), s.current = setTimeout(() => {
        !a.current || d !== o.current || (r.current = "idle", i("idle"));
      }, t));
    };
    Promise.resolve().then(() => l.current()).then(
      () => h("success"),
      () => h("error")
    );
  }, [c, t]);
  return z(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: f, pending: n === "pending" };
}
function Pw({ still: e }) {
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
      transition: e ? void 0 : { duration: Z.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function nc({ d: e, extra: t }) {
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
function Ew({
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
  const c = pe(), { status: f, run: d, pending: h } = Mw({ action: r, resetAfter: o }), p = c ? Aw : Cw, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(Pw, { still: c === !0 || f !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(nc, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(nc, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], x = m.find((v) => v.key === f) ?? m[0];
  return /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u(
      ye,
      {
        variant: s,
        disabled: a,
        "aria-label": x.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (Mt("press"), d());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((v) => /* @__PURE__ */ g(
          K.span,
          {
            initial: !1,
            animate: v.key === f ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: f === "success" ? n : f === "error" ? i : "" })
  ] });
}
function Cn(e) {
  return Math.round(e * 1e6) / 1e6;
}
function Dw({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = ve(() => o.map((v) => typeof v == "number" ? { value: v } : v), [o]), l = s ?? (i - n) * 0.045, c = R(t);
  c.current = t;
  const f = ve(() => a.findIndex((v) => Cn(v.value) === Cn(e)), [a, e]), d = R(f);
  d.current = f;
  const h = R(!1), p = ue(
    (v) => {
      let w = -1, N = l;
      for (let k = 0; k < a.length; k += 1) {
        const S = Math.abs(v - a[k].value);
        S <= N && (N = S, w = k);
      }
      return w >= 0 ? a[w].value : n + Math.round((v - n) / r) * r;
    },
    [l, a, n, r]
  ), m = ue(
    (v) => {
      const w = Number(v.target.value);
      if (!Number.isFinite(w)) return;
      const N = h.current;
      h.current = !1;
      const k = Cn(Math.min(i, Math.max(n, N ? w : p(w)))), S = a.findIndex((M) => Cn(M.value) === k);
      S >= 0 && S !== d.current && Mt("tick"), k !== Cn(e) && c.current(k);
    },
    [a, i, n, p, e]
  ), x = ue((v) => {
    (v.key.startsWith("Arrow") || v.key === "PageUp" || v.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: x, activeDetent: f, detents: a, activeLabel: a[f]?.label };
}
function Lw({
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
const Rw = 9, _r = /* @__PURE__ */ new Set();
function Tf(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function Sf(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: Tf(e) };
}
function Vw({ name: e, font: t, className: n, children: i }) {
  const r = R(null), [o, s] = V(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return z(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? Sf(e, t) : void 0, children: i });
}
function Fw(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || _r.has(t.name) || (_r.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(Tf(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => _r.delete(t.name)));
}
function Iw({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = V(!1), [l, c] = V(null), [f, d] = V(""), h = R(null), p = R(null), m = ve(() => n.filter((C) => t.includes(C.name) || C.kind === "installed"), [n, t]), x = ve(() => [...new Set(m.map((C) => C.kind))], [m]), v = m.length >= Rw && x.length > 1, w = f.trim().toLowerCase(), N = m.filter((C) => (!v || !l || C.kind === l) && (!w || C.name.toLowerCase().includes(w))), k = n.find((C) => C.name === i), S = n.length > 0 && !k;
  z(() => Fw(m), [m]), z(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const C = (L) => {
      h.current?.contains(L.target) || a(!1);
    };
    return document.addEventListener("pointerdown", C), () => document.removeEventListener("pointerdown", C);
  }, [s]);
  const M = (C) => r.trim() || C, D = (C) => {
    C.error || (o(C.name), a(!1), h.current?.querySelector("button")?.focus());
  }, A = (C) => {
    const L = [...p.current?.querySelectorAll('[role="option"]') ?? []], y = L.indexOf(document.activeElement);
    if (C.key === "ArrowDown" || C.key === "ArrowUp") {
      C.preventDefault();
      const B = C.key === "ArrowDown" ? Math.min(y + 1, L.length - 1) : Math.max(y - 1, 0);
      L[B]?.focus();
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
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: Sf(S ? "Standard" : i, k), children: M(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: S ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(H, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: A, children: [
      v ? /* @__PURE__ */ u(
        "input",
        {
          type: "search",
          value: f,
          onChange: (C) => d(C.target.value),
          placeholder: "Find a font",
          "aria-label": "Find a font",
          className: "border-b border-line-soft bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-muted"
        }
      ) : null,
      v ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...x].map((C) => /* @__PURE__ */ u(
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
      /* @__PURE__ */ g("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((C, L) => {
          const y = C.name === i, B = C.kind === "installed" && N[L - 1]?.kind !== "installed" && L > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            B ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ g(
              "div",
              {
                role: "option",
                "aria-selected": y,
                "aria-disabled": C.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => D(C),
                onKeyDown: (_) => {
                  (_.key === "Enter" || _.key === " ") && (_.preventDefault(), D(C));
                },
                className: I(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  C.error ? "cursor-default" : "cursor-pointer",
                  y ? "bg-raised" : !C.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(Vw, { name: C.name, font: C, className: I("truncate text-xl leading-8", C.error ? "text-muted" : "text-ink"), children: M(C.name) }),
                    /* @__PURE__ */ u("span", { className: I("text-xs leading-4", y ? "font-medium text-ink-soft" : "text-muted"), children: C.error ? `${C.name} · can't be used: ${C.error}` : C.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: y ? /* @__PURE__ */ u(H, { name: "check" }) : null })
                ]
              }
            )
          ] }, C.name);
        })
      ] })
    ] }) : null
  ] });
}
const Cf = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", qo = 12;
function $w(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !Cf.includes(i)) ? null : ii(n).every((i) => Bw(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const Ow = (e) => e.map((t) => t.join("")).join("/");
function ii(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function Bw(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function Af(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = ii(e);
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
function zw(e, t) {
  return ii(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function jw(e, t) {
  const n = Af(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function Ko(e, t) {
  const n = new Set(e.flat()), i = [...Cf].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function _w(e, t) {
  const n = ii(e).find((o) => o.name === t);
  if (!n) return e;
  const i = Ko(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function Uw(e, t) {
  const n = e[0].length;
  if (t < 1 || t > qo) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = Ko(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function Ww(e, t) {
  const n = e.length;
  if (t < 1 || t > qo) return null;
  if (t <= n) return e.slice(0, t);
  const i = Ko(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const Hw = 256, Gw = 220, lt = 4;
function qw({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = ve(() => $w(t), [t]), [l, c] = V(null), f = R(null), d = R(null);
  if (z(() => c(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: e.name.replace(/_/g, " ") }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, x] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], v = Math.min(Hw / m, Gw / x), w = Math.round(m * v), N = Math.round(x * v), k = (w - lt) / h, S = (N - lt) / p, M = ii(a), D = l ? Af(a, l) : null, A = D ? zw(a, D) : [], C = A.length > 1, L = A.length === 1 && A[0].cols * A[0].rows > 1 ? A[0] : null, y = (F) => A.some((Y) => Y.name === F), B = (F) => {
    const Y = o?.[F];
    return Y ? `${Math.round(Y[0])} × ${Math.round(Y[1])}` : null;
  }, _ = A.length === 1 ? B(A[0].name) : null, $ = (F) => {
    if (!F) return;
    c(null);
    const Y = Ow(F);
    Y !== t && s(Y);
  }, ee = (F) => {
    const Y = d.current.getBoundingClientRect(), ie = Math.min(h - 1, Math.max(0, Math.floor((F.clientX - Y.left - lt / 2) / k))), xe = Math.min(p - 1, Math.max(0, Math.floor((F.clientY - Y.top - lt / 2) / S)));
    return { col: ie, row: xe };
  }, j = (F) => {
    if (F.button !== 0) return;
    const Y = ee(F), ie = F.shiftKey && l ? { col: l.c0, row: l.r0 } : Y;
    f.current = ie, c({ c0: ie.col, r0: ie.row, c1: Y.col, r1: Y.row }), F.currentTarget.setPointerCapture?.(F.pointerId);
  }, se = (F) => {
    if (!f.current || !F.buttons) return;
    const Y = ee(F);
    c({ c0: f.current.col, r0: f.current.row, c1: Y.col, r1: Y.row });
  }, ne = () => {
    f.current = null;
  }, G = (F, Y, ie) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${F}`,
        disabled: Y <= 1,
        onClick: () => $(ie(Y - 1)),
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
        disabled: Y >= qo,
        onClick: () => $(ie(Y + 1)),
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
          ref: d,
          "data-testid": "layout-plan",
          onPointerDown: j,
          onPointerMove: se,
          onPointerUp: ne,
          onPointerCancel: ne,
          onKeyDown: (F) => {
            F.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: w + 3, height: N + 3 },
          children: M.map((F) => {
            const Y = F.cols * k - lt, ie = F.rows * S - lt, xe = B(F.name), He = xe && Y >= xe.length * 6 + 8 && ie >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": y(F.name),
                "aria-label": xe ? `Compartment ${xe} mm` : `Compartment ${F.cols} by ${F.rows} ${F.cols * F.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (Ve) => {
                  if (Ve.key !== "Enter" && Ve.key !== " ") return;
                  Ve.preventDefault();
                  const fe = { c0: F.col, r0: F.row, c1: F.col + F.cols - 1, r1: F.row + F.rows - 1 };
                  c(Ve.shiftKey && l ? { c0: Math.min(l.c0, fe.c0), r0: Math.min(l.r0, fe.r0), c1: Math.max(l.c1, fe.c1), r1: Math.max(l.r1, fe.r1) } : fe);
                },
                className: I(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  y(F.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: lt / 2 + F.col * k + lt / 2,
                  top: lt / 2 + F.row * S + lt / 2,
                  width: Y,
                  height: ie
                },
                children: He ? xe : null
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
          disabled: !C,
          onClick: () => D && $(jw(a, D)),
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
          disabled: !L,
          onClick: () => L && $(_w(a, L.name)),
          className: I(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            L ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      G("across", h, (F) => Uw(a, F)),
      G("deep", p, (F) => Ww(a, F))
    ] }),
    _ ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      _,
      " mm inside"
    ] }) : null,
    D ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const Mf = de.out, Pf = 2.5, mi = 20, Kw = 10;
function Yw({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = V(0), [o, s] = V("idle"), a = R("idle"), l = R(!1), c = R(0), f = R(0), d = R(0), h = R(null), p = R(e);
  p.current = e;
  const m = ue((k) => {
    a.current = k, s(k);
  }, []), x = ue(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), v = ue(
    (k) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = k ?? null, l.current = !0, m("holding"), Mt("press"), d.current)) return;
      f.current = performance.now();
      const S = (M) => {
        const D = Math.max(0, Math.min(64, M - f.current));
        if (f.current = M, c.current += l.current ? D : -D * Pf, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, h.current = null, r(mi), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const A = Math.min(mi, Math.floor(c.current / t * mi));
        r((C) => C === A ? C : A), d.current = requestAnimationFrame(S);
      };
      d.current = requestAnimationFrame(S);
    },
    [n, t, m]
  ), w = ue(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return z(() => {
    const k = () => w(), S = () => {
      document.hidden && w();
    };
    return window.addEventListener("blur", k), document.addEventListener("visibilitychange", S), () => {
      window.removeEventListener("blur", k), document.removeEventListener("visibilitychange", S), cancelAnimationFrame(d.current), d.current = 0;
    };
  }, [w]), { bind: {
    onPointerDown: (k) => {
      k.pointerType === "mouse" && k.button !== 0 || (k.currentTarget.setPointerCapture?.(k.pointerId), v({ x: k.clientX, y: k.clientY }));
    },
    onPointerMove: (k) => {
      const S = h.current;
      a.current !== "holding" || !S || Math.hypot(k.clientX - S.x, k.clientY - S.y) > Kw && w();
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
  }, phase: o, progress: i / mi, reset: x };
}
function Xw({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = Yw({ onConfirm: i, holdMs: n, disabled: o }), f = pe(), d = Qe(), h = l === "committed", p = Math.round(n / 100) / 10, m = Sd(0), x = Qx(m, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);
  return z(() => {
    if (!h) return;
    const v = setTimeout(c, 1600);
    return () => clearTimeout(v);
  }, [h, c]), z(() => {
    if (f) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const N = Lr(m, 1, { duration: Z.tick, ease: "linear" });
      return () => N.stop();
    }
    const v = m.get();
    if (l === "holding") {
      const N = Lr(m, 1, { duration: n * (1 - v) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const w = Lr(m, 0, { duration: n * v / Pf / 1e3, ease: Mf });
    return () => w.stop();
  }, [l, n, f, m]), /* @__PURE__ */ g(
    ye,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(ic, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          K.span,
          {
            "aria-hidden": "true",
            style: { clipPath: x },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(ic, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ g("span", { id: d, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function ic({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Z.settle, ease: Mf };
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
const Qw = de.out;
function Zw({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = R(null), a = R(null);
  return z(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ g(
    K.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Z.settle, ease: Qw },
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
          /* @__PURE__ */ u(ye, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ u(Xw, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ u(ye, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function qk({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [o, s] = V(null);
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
  return /* @__PURE__ */ g(Q, { children: [
    o ? /* @__PURE__ */ u(
      Zw,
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
      or,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ g(Q, { children: [
          /* @__PURE__ */ u("span", { className: I("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(H, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function Jw({ variants: e, onSave: t, onDone: n }) {
  const i = R(null), [r, o] = V(""), [s, a] = V(!1), [l, c] = V(null), f = r.trim(), d = e.some((p) => p.name === f);
  z(() => {
    l && i.current?.scrollIntoView?.({ block: "nearest" });
  }, [l]);
  const h = async (p) => {
    if (p.preventDefault(), !(!f || s)) {
      a(!0), c(null);
      try {
        await t(f), n();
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
          disabled: !f,
          "aria-disabled": s || void 0,
          "aria-busy": s || void 0,
          className: "mono-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
          children: s ? "Saving" : d ? "Replace" : "Save"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u("p", { role: "status", className: I("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (d ? `${f} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "mono-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function e2(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -Df(e));
  return { lo: pn(Math.floor(n / r) * r, r), hi: pn(Math.ceil(i / r) * r, r), step: r };
}
function Ef(e, t) {
  const n = e2(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Df(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function pn(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const t2 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Hi(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : t2.has(e.kind);
}
const Ur = 200;
function n2(e, t) {
  const n = {};
  for (const i of e) {
    if (!Hi(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function Kk(e, t, n, i) {
  const r = e.filter(Hi), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const i2 = /wall|thickness|lip|rim|shell/;
function r2(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = Ef(e, !1), a = (f) => Number.isFinite(f) && f >= r && f <= o, l = [{ value: e.default, label: i }];
  for (const f of t ?? [])
    a(f.value_mm) && l.push({ value: f.value_mm, label: "measured" });
  if (i2.test(e.name.toLowerCase()) && n > 0)
    for (let f = 2; f * n <= o; f += 1) {
      const d = pn(f * n, 1e-3);
      a(d) && l.push({ value: d, label: `${f} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const f of l) {
    const d = pn(f.value, s);
    c.has(d) || c.set(d, f);
  }
  return [...c.values()].sort((f, d) => f.value - d.value);
}
const rc = "More";
function s2(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(rc, [...t.get(rc) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const Is = de.out, sc = "mm", oc = 4, o2 = 60, ac = 6;
function lc(e) {
  return e.map((t) => Math.round(t * 10) / 10).join(" × ") + " mm";
}
function Zt(e, t, n) {
  return String(t ? Math.round(e) : pn(e, n));
}
function a2(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function ze(e) {
  return e.replace(/_/g, " ");
}
function gi({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function l2({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = pe(), s = Qe();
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
    /* @__PURE__ */ u(Me, { initial: !1, children: t ? /* @__PURE__ */ u(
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
        transition: { duration: o ? 0 : Z.settle, ease: Is },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function Xt({ param: e, onReset: t }) {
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
function c2({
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
  onSizeHighlight: f,
  onValue: d
}) {
  const h = t.kind === "int", p = Ef(t, h), m = Math.min(p.lo, n), x = Math.max(p.hi, n), v = h ? 1 : Math.min(p.step, 10 ** -Df(n)), [w, N] = V(() => Zt(n, h, v)), k = R(!1);
  if (!k.current) {
    const O = Zt(n, h, v);
    O !== w && N(O);
  }
  const S = pe(), M = ve(
    () => r2(t, r, o, s),
    [t, r, o, s]
  ), D = Dw({
    value: n,
    onValueChange: d,
    min: m,
    max: x,
    step: v,
    detents: M,
    pull: (x - m) * 0.045
  }), [A, C] = V(null), [L, y] = V(0);
  z(() => {
    if (!A) return;
    y(A.end === "max" ? 3 : -3);
    const O = setTimeout(() => y(0), S ? 0 : Z.tick * 1e3), te = setTimeout(() => C(null), 1200);
    return () => {
      clearTimeout(O), clearTimeout(te);
    };
  }, [A, S]);
  const B = (O) => C({ end: O }), _ = (O) => {
    if (h) {
      d(Math.round(Number(O.target.value)));
      return;
    }
    D.onChange(O);
  }, $ = R(!1), ee = R(!1), j = (O) => {
    O.button === 0 && ($.current = !0, ee.current = !1);
  }, se = (O) => {
    if (!$.current) return;
    const te = O.currentTarget.getBoundingClientRect(), ce = O.clientX > te.right + ac ? "max" : O.clientX < te.left - ac ? "min" : null;
    if (!ce) {
      ee.current = !1;
      return;
    }
    ee.current || (ce === "max" && n >= x ? (ee.current = !0, B("max")) : ce === "min" && n <= m && (ee.current = !0, B("min")));
  }, ne = () => {
    $.current = !1, ee.current = !1;
  }, G = (O) => {
    const te = O.key === "ArrowRight" || O.key === "ArrowUp" || O.key === "PageUp", ce = O.key === "ArrowLeft" || O.key === "ArrowDown" || O.key === "PageDown";
    te && n >= x ? B("max") : ce && n <= m && B("min"), D.onKeyDown(O);
  }, F = () => {
    k.current = !1;
    const O = Number(w), te = h ? Math.round(O) : O;
    if (w.trim() === "" || !Number.isFinite(O) || te === n) {
      N(Zt(n, h, v));
      return;
    }
    d(te);
  }, Y = (O, te, ce) => {
    const b = h ? Math.round(O + te * ce) : pn(O + te * ce, ce);
    return b !== n && d(b), b;
  }, ie = R(null), xe = R(0), He = (O) => {
    O.button === 0 && (ie.current = { x: O.clientX, from: n, step: v, scrubbing: !1 });
  }, Ve = (O) => {
    const te = ie.current;
    if (!te) return;
    const ce = O.clientX - te.x;
    if (!te.scrubbing) {
      if (Math.abs(ce) < oc) return;
      te.scrubbing = !0, O.currentTarget.setPointerCapture?.(O.pointerId);
    }
    const b = n;
    if (Y(te.from, Math.round(ce / oc), te.step) === b) return;
    const P = Date.now();
    P - xe.current >= o2 && (xe.current = P, Mt("tick"));
  }, fe = (O) => {
    const te = ie.current;
    ie.current = null, te?.scrubbing && O.currentTarget.hasPointerCapture?.(O.pointerId) && O.currentTarget.releasePointerCapture(O.pointerId);
  }, Ee = c ? `${e}-holes` : void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      className: "flex flex-col gap-1 px-4",
      onFocus: () => f?.("focus", t.name),
      onBlur: (O) => {
        O.currentTarget.contains(O.relatedTarget) || f?.("focus");
      },
      onPointerEnter: (O) => {
        O.pointerType !== "touch" && f?.("hover", t.name);
      },
      onPointerLeave: (O) => {
        O.pointerType !== "touch" && f?.("hover");
      },
      children: [
        Ee && /* @__PURE__ */ g("span", { className: "sr-only", id: Ee, children: [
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
                className: I("mono-caption min-w-0 truncate", l ? "text-fail" : i ? "font-medium text-ink" : "text-muted"),
                children: ze(t.name)
              }
            ),
            i ? /* @__PURE__ */ u(Xt, { param: t, onReset: () => d(t.default) }) : null
          ] }),
          /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
            D.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: D.activeLabel }) : null,
            /* @__PURE__ */ u(
              "input",
              {
                value: w,
                onChange: (O) => {
                  k.current = !0, N(O.target.value);
                },
                onBlur: F,
                onPointerDown: He,
                onPointerMove: Ve,
                onPointerUp: fe,
                onPointerCancel: fe,
                onKeyDown: (O) => {
                  if (O.key === "Enter" && F(), O.key === "Escape") {
                    const te = ie.current;
                    ie.current = null, k.current = !1, te?.scrubbing ? d(te.from) : N(Zt(n, h, v));
                  }
                  (O.key === "ArrowUp" || O.key === "ArrowDown") && (O.preventDefault(), Y(n, (O.key === "ArrowUp" ? 1 : -1) * (O.shiftKey ? 10 : 1), v));
                },
                "aria-describedby": a ? `${e}-unit` : Ee,
                "aria-invalid": l,
                inputMode: h ? "numeric" : "decimal",
                "aria-label": `${t.name} value`,
                className: I(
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
            animate: { x: L },
            transition: { duration: S ? 0 : Z.tick, ease: Is },
            children: [
              /* @__PURE__ */ u(
                "input",
                {
                  id: e,
                  type: "range",
                  "aria-describedby": Ee,
                  min: m,
                  max: x,
                  step: v,
                  value: n,
                  onChange: _,
                  onKeyDown: G,
                  onPointerDown: j,
                  onPointerMove: se,
                  onPointerUp: ne,
                  onPointerCancel: ne,
                  onLostPointerCapture: ne,
                  "aria-label": ze(t.name),
                  "aria-invalid": l,
                  "aria-valuetext": a ? `${n} ${a}` : `${n}`,
                  className: "param-slider w-full",
                  style: { "--pct": x === m ? 0 : (n - m) / (x - m) }
                }
              ),
              /* @__PURE__ */ u(Lw, { detents: D.detents, min: m, max: x, activeDetent: D.activeDetent })
            ]
          }
        ),
        /* @__PURE__ */ u(Me, { children: A ? /* @__PURE__ */ u(
          K.p,
          {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: { duration: S ? 0 : Z.settle, ease: Is },
            className: "mono-caption text-accent-ink",
            children: A.end === "max" ? `${Zt(x, h, v)} ${a ?? sc} · widest this will go` : `${Zt(m, h, v)} ${a ?? sc} · thinnest this will go`
          }
        ) : null })
      ]
    }
  );
}
function cc({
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
        children: ze(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(Xt, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": ze(t.name),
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
function uc({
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
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: ze(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Xt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > Ur * 0.8 ? /* @__PURE__ */ g("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        Ur
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: Ur,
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
function dc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: o,
  sample: s = ""
}) {
  const a = t.options ?? [], l = !!(t.font && o?.length), c = a.length <= 3 && a.every((f) => f.length <= 10);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
          children: ze(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(Xt, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(Iw, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
      "div",
      {
        id: e,
        role: "radiogroup",
        "aria-labelledby": `${e}-label`,
        className: "grid overflow-hidden rounded-control border border-line",
        style: { gridTemplateColumns: `repeat(${a.length}, minmax(0, 1fr))` },
        children: a.map((f, d) => /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": f === n,
            onClick: () => r(f),
            className: I(
              "truncate px-2 py-1.5 text-xs capitalize transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
              d > 0 && "border-l border-line",
              f === n ? "bg-raised font-medium text-ink" : "text-muted hover:text-ink"
            ),
            children: f
          },
          f
        ))
      }
    ) : /* @__PURE__ */ u(
      "select",
      {
        id: e,
        value: n,
        onChange: (f) => r(f.target.value),
        className: "w-full rounded-control border border-line bg-raised px-2 py-1.5 text-sm text-ink outline-none focus:border-accent",
        children: a.map((f) => /* @__PURE__ */ u("option", { value: f, children: f }, f))
      }
    )
  ] });
}
const fc = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function hc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = fc.some((a) => a.hex === o);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: I("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: ze(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Xt, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: I("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      fc.map((a) => /* @__PURE__ */ u(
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
              "aria-label": `${ze(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function pc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = V(!1), [l, c] = V(null), f = r?.kept ?? [], d = R(o);
  d.current = o;
  const h = R(!0);
  z(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (x) => {
    const v = x.target.files?.[0];
    if (x.target.value = "", !(!v || !r)) {
      a(!0), c(null);
      try {
        const w = await r.onAdd(v);
        h.current && d.current(w);
      } catch (w) {
        h.current && c(`${v.name} was not added: ${w instanceof Error ? w.message : String(w)}`);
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
            children: ze(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Xt, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: I("mono-value min-w-0 truncate", i ? "text-accent-ink" : "text-ink"), children: ze(n) })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      f.map((x) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": x.name === n,
          "aria-label": ze(x.name),
          title: ze(x.name),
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
                "aria-label": `${ze(t.name)}, add a logo or drawing`,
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
const u2 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function Yk({
  holes: e,
  revealSize: t,
  onSizeHighlight: n,
  params: i,
  measurements: r,
  nozzle: o,
  values: s,
  onChange: a,
  onHold: l,
  onApply: c,
  building: f,
  stats: d,
  error: h,
  note: p,
  artwork: m,
  onSuggestColors: x,
  onChooseJoint: v,
  variants: w = [],
  onSaveVariant: N,
  fonts: k
}) {
  const S = R(l);
  S.current = l;
  const M = ve(() => i.filter(Hi), [i]), D = ve(() => i.filter((T) => !Hi(T)), [i]), { lead: A, folds: C } = ve(() => s2(M), [M]), L = A.filter((T) => T.kind === "bool"), y = A.filter((T) => T.kind === "int" || T.kind === "float"), B = [
    ...A.filter((T) => T.kind === "layout"),
    ...A.filter((T) => T.kind === "artwork"),
    ...A.filter((T) => T.kind === "str"),
    ...A.filter((T) => T.kind === "choice")
  ], _ = A.filter((T) => T.kind === "color"), [$, ee] = V({}), j = (T) => $[T] ?? A.length === 0, se = M.find((T) => T.kind === "str" && T.name === "text") ?? M.find((T) => T.kind === "str"), ne = se ? String(s[se.name] ?? se.default) : "", G = ve(() => n2(i, s), [i, s]), F = Object.keys(G).length, [Y, ie] = V(!1), xe = Y ? null : p, He = R(null), Ve = ue((T) => {
    if (T)
      return () => {
        T.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && He.current?.textContent && He.current.focus();
        });
      };
  }, []);
  Y && F === 0 && ie(!1);
  const fe = Qe(), Ee = R(void 0);
  rt(() => {
    if (!t || Ee.current === t) return;
    const T = C.find((W) => W.params.some((J) => J.name === t.param));
    if (T && !j(T.name)) {
      ee((W) => ({ ...W, [T.name]: !0 }));
      return;
    }
    Ee.current = t;
    const P = document.getElementById(fe + t.param);
    P?.focus({ preventScroll: !0 }), P?.scrollIntoView?.({ block: "nearest" });
  }, [t, C, $, fe]);
  const O = (T, P) => {
    a({ ...s, [T]: P });
  }, te = d?.size_mm ? [d.size_mm[0], d.size_mm[1]] : null, ce = (T, P) => {
    const W = String(s[T.name] ?? T.default);
    return /* @__PURE__ */ u(
      qw,
      {
        param: T,
        value: W,
        dirty: P,
        footprint: te,
        sizes: d?.compartments?.find((J) => J.layout === W)?.cells ?? null,
        reset: P ? /* @__PURE__ */ u(Xt, { param: T, onReset: () => O(T.name, T.default) }) : null,
        onValue: (J) => O(T.name, J)
      },
      T.name
    );
  }, b = (T) => {
    const P = { id: `${fe}${T.name}`, param: T, dirty: T.name in G }, W = s[T.name] ?? T.default;
    if (T.kind === "bool") return /* @__PURE__ */ u(cc, { ...P, value: W, onValue: (X) => O(T.name, X) }, T.name);
    if (T.kind === "int" || T.kind === "float") {
      const X = e?.filter((E) => E.param === T.name).length;
      return /* @__PURE__ */ u(
        c2,
        {
          ...P,
          holeCount: X,
          onSizeHighlight: X ? n : void 0,
          value: W,
          measurements: r,
          nozzle: o,
          onValue: (E) => O(T.name, E)
        },
        T.name
      );
    }
    if (T.kind === "choice")
      return /* @__PURE__ */ u(dc, { ...P, value: String(W), onValue: (X) => O(T.name, X), fonts: k, sample: ne }, T.name);
    if (T.kind === "artwork")
      return /* @__PURE__ */ u(pc, { ...P, value: String(W), source: m, onValue: (X) => O(T.name, X) }, T.name);
    if (T.kind === "layout") return ce(T, P.dirty);
    const J = T.kind === "str" ? uc : hc;
    return /* @__PURE__ */ u(J, { ...P, value: String(W), onValue: (X) => O(T.name, X) }, T.name);
  };
  return M.length === 0 && !x ? null : /* @__PURE__ */ g("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    h ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ g("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(H, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: h }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ g(
      "div",
      {
        className: I("flex flex-1 flex-col overflow-y-auto pb-3", x ? "min-h-36" : "min-h-20"),
        onPointerDown: (T) => {
          const P = T.target;
          if (!l || T.button || !(P instanceof HTMLInputElement) || P.type !== "range" && !["numeric", "decimal"].includes(P.inputMode)) return;
          l(!0);
          const W = ["pointerup", "pointercancel", "blur"], J = () => {
            for (const X of W) window.removeEventListener(X, J);
            S.current?.(!1);
          };
          for (const X of W) window.addEventListener(X, J);
        },
        children: [
          D.length > 0 ? /* @__PURE__ */ g(Q, { children: [
            /* @__PURE__ */ u(gi, { children: "Set by the plan" }),
            /* @__PURE__ */ u("dl", { className: "flex flex-col", children: D.map((T) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: T.description, children: [
              /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
              /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: ze(T.name) }),
              /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(s[T.name] ?? T.default) })
            ] }, T.name)) })
          ] }) : null,
          B.length > 0 ? /* @__PURE__ */ g(Q, { children: [
            /* @__PURE__ */ u(gi, { children: "Yours to set" }),
            /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: B.map((T) => {
              const P = {
                id: `${fe}${T.name}`,
                param: T,
                value: String(s[T.name] ?? T.default),
                dirty: T.name in G,
                onValue: (W) => O(T.name, W)
              };
              return T.kind === "artwork" ? /* @__PURE__ */ u(pc, { ...P, source: m }, T.name) : T.kind === "layout" ? ce(T, P.dirty) : T.kind === "str" ? /* @__PURE__ */ u(uc, { ...P }, T.name) : /* @__PURE__ */ u(dc, { ...P, fonts: k, sample: ne }, T.name);
            }) })
          ] }) : null,
          _.length > 0 || x ? /* @__PURE__ */ g(Q, { children: [
            /* @__PURE__ */ u(gi, { children: "Colors" }),
            /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 pb-2", children: [
              _.map((T) => /* @__PURE__ */ u(
                hc,
                {
                  id: `${fe}${T.name}`,
                  param: T,
                  value: String(s[T.name] ?? T.default),
                  dirty: T.name in G,
                  onValue: (P) => O(T.name, P)
                },
                T.name
              )),
              x ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => x(_.length > 0),
                  className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u(H, { name: "chat" }),
                    _.length > 0 ? "Suggest other colors" : "Suggest colors"
                  ]
                }
              ) }) : null
            ] })
          ] }) : null,
          L.length + y.length > 0 ? /* @__PURE__ */ u(gi, { children: "Yours to drag" }) : null,
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-3", children: [
            L.map((T) => /* @__PURE__ */ u(
              cc,
              {
                id: `${fe}${T.name}`,
                param: T,
                value: s[T.name] ?? T.default,
                dirty: T.name in G,
                onValue: (P) => O(T.name, P)
              },
              T.name
            )),
            y.map(b)
          ] }),
          C.length > 0 ? /* @__PURE__ */ u("div", { className: I(A.length > 0 || D.length > 0 ? "mt-4" : "mt-1"), children: C.map((T) => /* @__PURE__ */ u(
            l2,
            {
              fold: T,
              open: j(T.name),
              changed: T.params.some((P) => P.name in G),
              onToggle: () => ee((P) => ({ ...P, [T.name]: !j(T.name) })),
              children: T.params.map(b)
            },
            T.name
          )) }) : null
        ]
      }
    ),
    d?.size_mm ? /* @__PURE__ */ g("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      d.finished_bbox ? /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
        "Finished ",
        lc(d.finished_bbox)
      ] }) : null,
      /* @__PURE__ */ g("span", { className: "mono-caption text-muted", children: [
        d.finished_bbox ? "With fins " : null,
        lc(d.size_mm),
        d.pieces && d.pieces > 1 ? ` · prints in ${d.pieces} pieces` : null,
        d.pieces && d.pieces > 1 && d.joint ? `, ${u2[d.joint]}` : null,
        f ? " · rebuilding" : null
      ] }),
      d.pieces && d.pieces > 1 && d.joint && v && !i.some((T) => T.name === "joint") ? (
        // A part that already offers the joint has its picker above; this is for one that does not.
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            title: "Writes the request in the chat for you to send",
            onClick: v,
            className: "mono-label mt-1 flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u(H, { name: "chat" }),
              "Choose how the pieces join"
            ]
          }
        )
      ) : null,
      d.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ g("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          a2(d.meshes)
        ] })
      ) : null
    ] }) : null,
    /* @__PURE__ */ u(
      "p",
      {
        ref: He,
        tabIndex: -1,
        role: "status",
        className: xe ? "mx-4 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: xe
      }
    ),
    F > 0 && Y && N ? /* @__PURE__ */ u("div", { ref: Ve, className: "chrome mx-4 mb-3 rounded-content bg-accent-wash p-2 pl-3", children: /* @__PURE__ */ u(
      Jw,
      {
        variants: w,
        onSave: N,
        onDone: () => ie(!1)
      }
    ) }) : F > 0 ? /* @__PURE__ */ g("div", { ref: Ve, className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ g("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ g("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          F,
          " ",
          F === 1 ? "change" : "changes"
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
        Ew,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          onAction: () => c(G)
        }
      ) }),
      N ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          title: "Keep these values under a name, and switch between them at the top of this panel.",
          onClick: () => ie(!0),
          className: "mono-label -mt-1 h-7 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
          children: "Save as a variant"
        }
      ) : null
    ] }) : null
  ] });
}
const Lf = zs(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, f] = V(null), d = ue(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    f({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return rt(d, [d]), z(() => (window.addEventListener("resize", d), window.addEventListener("scroll", d, !0), () => {
    window.removeEventListener("resize", d), window.removeEventListener("scroll", d, !0);
  }), [d]), typeof document > "u" ? null : Ec(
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
}), Rf = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function d2(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const Vf = "nurb.exportFormat";
function f2() {
  try {
    const e = localStorage.getItem(Vf);
    if (Rf.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function Xk({ ref: e, partId: t, export: n, status: i, revision: r, runId: o, openIn: s, onComparePrint: a, onCopies: l }) {
  const [c, f] = V(f2), [d, h] = V(!1), [p, m] = V(null), [x, v] = V(null), w = R(null), N = R(null), k = R(null), S = R(null), M = R(0);
  Xf(e, () => ({
    open: () => {
      h(!0), requestAnimationFrame(() => k.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const D = R({ partId: t, revision: r, runId: o });
  z(() => {
    const y = D.current;
    y.partId === t && Object.is(y.revision, r) && Object.is(y.runId, o) || (D.current = { partId: t, revision: r, runId: o }, M.current += 1, m(null), v(null));
  }, [t, r, o]), z(() => {
    if (!d) return;
    const y = (_) => {
      const $ = _.target;
      w.current?.contains($) || S.current?.contains($) || h(!1);
    }, B = (_) => {
      if (_.key === "Escape") {
        h(!1), N.current?.focus();
        return;
      }
      if (_.key !== "ArrowDown" && _.key !== "ArrowUp") return;
      const $ = Array.from(k.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if ($.length === 0) return;
      _.preventDefault();
      const ee = _.key === "ArrowDown" ? 1 : -1, j = $.indexOf(document.activeElement), se = j === -1 ? ee === 1 ? 0 : $.length - 1 : (j + ee + $.length) % $.length;
      $[se].focus();
    };
    return document.addEventListener("pointerdown", y), document.addEventListener("keydown", B), () => {
      document.removeEventListener("pointerdown", y), document.removeEventListener("keydown", B);
    };
  }, [d]);
  const A = async (y, B) => {
    const _ = ++M.current;
    m(y), v(null);
    try {
      await B(), _ === M.current && h(!1);
    } catch ($) {
      if (_ !== M.current) return;
      v($ instanceof Error ? $.message : "The export did not finish."), h(!0);
    } finally {
      _ === M.current && m(null);
    }
  }, C = (y) => A(y, () => n(y)), L = (y) => {
    f(y);
    try {
      localStorage.setItem(Vf, y);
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
            C(c);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u(H, { name: "download" }),
            p ? "Preparing…" : `Download ${c.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: N,
          type: "button",
          "aria-haspopup": "menu",
          "aria-expanded": d,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => h((y) => !y),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
        }
      )
    ] }),
    d ? /* @__PURE__ */ g(
      Lf,
      {
        ref: S,
        anchor: N,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "File type" }),
            r != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: Un(r) }) : null
          ] }),
          x ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "mono-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: x })
          ] }) : null,
          /* @__PURE__ */ g(
            "div",
            {
              ref: k,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Rf.map((y) => {
                  const B = p === y.format, _ = c === y.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: p !== null,
                      "aria-current": _ || void 0,
                      onClick: () => L(y.format),
                      className: I(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        _ && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: y.format }),
                          _ ? /* @__PURE__ */ u(H, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          B ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "preparing"
                          ] }) : y.recommended ? /* @__PURE__ */ u("span", { className: "mono-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: y.caption })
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
                      /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: "Print several copies" }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "Fill the print plate, or choose how many." })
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
                    disabled: p !== null,
                    onClick: () => {
                      C("gif");
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: "Turntable GIF" }),
                        p === "gif" ? /* @__PURE__ */ g("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "The part turning on a loop, to post with your print." })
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
                      /* @__PURE__ */ u(H, { name: "ruler" }),
                      "Compare a print"
                    ]
                  }
                ) : null
              ]
            }
          ),
          i ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: d2(i) }) }) : null
        ]
      }
    ) : null
  ] });
}
function Qk({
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
  const c = R(null);
  return z(() => {
    const f = (h) => {
      const p = h.target;
      c.current?.contains(p) || a.current?.contains(p) || l();
    }, d = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", f), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", f), document.removeEventListener("keydown", d);
    };
  }, [l, a]), /* @__PURE__ */ g(
    Lf,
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
        t.map((f) => {
          const d = f.name === n;
          return /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              role: "menuitemradio",
              "aria-checked": d,
              onClick: () => r(f.name),
              className: I(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                d ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: f.label }),
                f.name === i ? /* @__PURE__ */ u("span", { className: "shrink-0 rounded-[2px] border border-line px-1 font-mono text-[9px] leading-[14px] tracking-[0.08em] text-muted uppercase", children: "Default" }) : null
              ]
            },
            f.name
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
function cr({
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
const $s = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Jt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", xi = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function Zk({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = V("catalog"), [c, f] = V(""), [d, h] = V(null), [p, m] = V(""), [x, v] = V("256"), [w, N] = V("256"), [k, S] = V("256"), [M, D] = V(""), [A, C] = V(""), [L, y] = V(null);
  z(() => {
    const j = (se) => {
      se.key === "Escape" && s();
    };
    return window.addEventListener("keydown", j), () => window.removeEventListener("keydown", j);
  }, [s]);
  const B = ve(() => {
    const j = c.trim().toLowerCase(), se = j ? e.filter(
      (F) => F.label.toLowerCase().includes(j) || F.brand.toLowerCase().includes(j) || $s(F.bed).toLowerCase().includes(j)
    ) : e, ne = [], G = /* @__PURE__ */ new Map();
    for (const F of se)
      G.has(F.brand) || (G.set(F.brand, []), ne.push(F.brand)), G.get(F.brand).push(F);
    return ne.map((F) => ({ brand: F, rows: G.get(F) }));
  }, [e, c]), _ = (j) => {
    j && !p.trim() && m(j.trim()), y(null), l("custom");
  }, $ = () => {
    if (!o) return;
    const j = p.trim();
    if (!j) {
      y("Give this printer a name.");
      return;
    }
    const se = [Number(x), Number(w), Number(k)];
    if (se.some((ne) => !Number.isFinite(ne) || ne < 10 || ne > 2e3)) {
      y("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    y(null), o({
      label: j,
      bed: [se[0], se[1], se[2]],
      ...M.trim() ? { slicer: M.trim() } : {},
      ...A ? { slicer_app: A } : {}
    });
  }, ee = L || i;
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
              cr,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(sr, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                o ? /* @__PURE__ */ u(
                  Ms,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (j) => {
                      y(null), l(j);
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
                    onChange: (j) => f(j.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent font-mono text-[10.5px] tracking-[0.08em] text-ink uppercase placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(Q, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: B.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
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
              ] }) : B.map((j) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: j.brand }),
                j.rows.map((se) => {
                  const ne = d === se.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": ne,
                      onClick: () => h(se.name),
                      className: I(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        ne ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: ne ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: se.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: $s(se.bed) })
                      ]
                    },
                    se.name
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
                      onClick: () => _(c),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ u(ye, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                /* @__PURE__ */ u(
                  ye,
                  {
                    variant: "accent",
                    size: "md",
                    className: "px-3.5",
                    disabled: !d || n,
                    onClick: () => d && r(d),
                    children: n ? "Adding" : "Add printer"
                  }
                )
              ] })
            ] }) : /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-1 flex-col",
                onSubmit: (j) => {
                  j.preventDefault(), $();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: xi, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: Jt,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: p,
                          onChange: (j) => m(j.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: xi, children: "Build volume (mm)" }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${Jt} font-mono tabular-nums`,
                              value: x,
                              onChange: (j) => v(j.target.value)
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
                              className: `${Jt} font-mono tabular-nums`,
                              value: w,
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
                              className: `${Jt} font-mono tabular-nums`,
                              value: k,
                              onChange: (j) => S(j.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: xi, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "slicer-app",
                          className: Jt,
                          value: A,
                          onChange: (j) => C(j.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((j) => /* @__PURE__ */ u("option", { value: j.name, children: j.label }, j.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: xi, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: Jt,
                          placeholder: "e.g. Voron 2.4 300",
                          value: M,
                          onChange: (j) => D(j.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  ee ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ee }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(ye, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                    /* @__PURE__ */ u(ye, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const $t = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", An = "font-mono text-[10px] leading-3 tracking-[0.08em] text-muted uppercase";
function Jk({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, f] = V(l), [d, h] = V(e.nozzle), [p, m] = V(String(e.bed[0] ?? 256)), [x, v] = V(String(e.bed[1] ?? 256)), [w, N] = V(String(e.bed[2] ?? 256)), [k, S] = V(e.slicer ?? ""), [M, D] = V(e.slicer_app ?? ""), [A, C] = V(null), [L, y] = V(l);
  z(() => {
    const $ = (ee) => {
      ee.key === "Escape" && a();
    };
    return window.addEventListener("keydown", $), () => window.removeEventListener("keydown", $);
  }, [a]);
  const B = () => {
    const $ = c.trim();
    if (!$) {
      C("Give this printer a name.");
      return;
    }
    const ee = [Number(p), Number(x), Number(w)];
    if (ee.some((j) => !Number.isFinite(j) || j < 10 || j > 2e3)) {
      C("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    C(null), y(c), o({
      ...e.id ? { name: $, nozzle: d } : { label: $ },
      bed: [ee[0], ee[1], ee[2]],
      slicer: k.trim(),
      slicer_app: M
    });
  }, _ = A || (L === c ? r : null);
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
              cr,
              {
                label: "Edit printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(sr, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: ($) => {
                  $.preventDefault(), B();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ g("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ g("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: An, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: $t,
                            value: c,
                            maxLength: 80,
                            onChange: ($) => {
                              f($.target.value), C(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: An, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: $t, value: d, onChange: ($) => h($.target.value), children: e.nozzles.map(($) => /* @__PURE__ */ g("option", { value: $, children: [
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
                        /* @__PURE__ */ u("span", { className: An, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ g("span", { className: "font-mono text-[9.5px] leading-3 tracking-[0.08em] text-faint uppercase tabular-nums", children: [
                          "Default ",
                          $s(e.default_bed),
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
                              className: `${$t} font-mono tabular-nums`,
                              value: p,
                              onChange: ($) => m($.target.value)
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
                              className: `${$t} font-mono tabular-nums`,
                              value: x,
                              onChange: ($) => v($.target.value)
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
                              className: `${$t} font-mono tabular-nums`,
                              value: w,
                              onChange: ($) => N($.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: An, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: $t,
                          value: M,
                          onChange: ($) => D($.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map(($) => /* @__PURE__ */ u("option", { value: $.name, children: $.label }, $.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: An, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: $t,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: k,
                          onChange: ($) => S($.target.value)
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
                    /* @__PURE__ */ u(ye, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(ye, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const h2 = "" + new URL("nurb-lockup.svg", import.meta.url).href, p2 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, m2 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, g2 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, x2 = "" + new URL("favicon.svg", import.meta.url).href, y2 = "" + new URL("auth-plane.svg", import.meta.url).href, b2 = "" + new URL("ghost-bracket.svg", import.meta.url).href, v2 = "" + new URL("404-squiggle.svg", import.meta.url).href, Ff = { lockup: h2, mark: p2, markOutline: m2, markSmall: g2, favicon: x2, authPlane: y2, ghostBracket: b2, squiggle: v2 }, If = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Mn = 240, yi = 148;
function Ct(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function $f({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((y) => y > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((y) => y / o), c = [
    Ct(0, 0, 0),
    Ct(s, 0, 0),
    Ct(s, a, 0),
    Ct(0, a, 0),
    Ct(0, 0, l),
    Ct(s, 0, l),
    Ct(s, a, l),
    Ct(0, a, l)
  ], f = c.map((y) => y[0]), d = c.map((y) => y[1]), h = Math.min(...f), p = Math.max(...f), m = Math.min(...d), x = Math.max(...d), v = Math.min((Mn - 60) / (p - h), (yi - 40) / (x - m)), w = Mn / 2 - (h + p) / 2 * v, N = yi / 2 - (m + x) / 2 * v, k = (y) => `${(c[y][0] * v + w).toFixed(1)},${(c[y][1] * v + N).toFixed(1)}`, S = `${k(4)} ${k(5)} ${k(6)} ${k(7)}`, M = `${k(3)} ${k(2)} ${k(6)} ${k(7)}`, D = `${k(1)} ${k(2)} ${k(6)} ${k(5)}`, A = Mn / 2, C = Math.max(...c.map((y) => y[1])) * v + N + 6, L = (p - h) * v / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${Mn} ${yi}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: S }),
    /* @__PURE__ */ u("polygon", { points: M }),
    /* @__PURE__ */ u("polygon", { points: D })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${Mn} ${yi}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: A, cy: C, rx: L, ry: L * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: S, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: M, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: D, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const w2 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', k2 = w2.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function e5({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: k2 }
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
const N2 = de.out, T2 = { duration: 0 }, S2 = typeof window > "u" ? z : rt;
function C2({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = R(null), [r, o] = V({ status: "loading", instant: !1 }), s = R(t);
  s.current = t;
  const a = R(n);
  return a.current = n, S2(() => {
    const l = i.current, c = (m, x) => o((v) => v.status === m && v.instant === x ? v : { status: m, instant: x });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let f = !0;
    const d = l.complete && l.naturalWidth > 0, h = () => {
      f && (c("ready", d), s.current?.());
    }, p = () => {
      f && (c("error", d), a.current?.());
    };
    return l.complete ? (d ? h() : p(), () => {
      f = !1;
    }) : (c("loading", !1), l.addEventListener("load", h), l.addEventListener("error", p), () => {
      f = !1, l.removeEventListener("load", h), l.removeEventListener("error", p);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function A2({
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
  className: f
}) {
  const d = pe() === !0, { ref: h, status: p, instant: m } = C2({ src: e, onReady: l, onError: c }), x = p === "ready", v = d || m, w = v ? T2 : { duration: Z.arrive, ease: N2 };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: I("relative w-full overflow-hidden rounded-[6px]", f),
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
              v ? { opacity: x ? 1 : 0, filter: "blur(0px)", scale: 1 } : x ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: w
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(H, { name: "image" }) }) : null
      ]
    }
  );
}
const mc = 3e4;
function M2(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = V(() => Date.now());
  return z(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + mc - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < mc : !1;
}
function t5({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = h1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Ed(e.builtAt), l = e.status === "failed", c = e.status === "building", f = e.status === "draft", d = M2(c, e.buildingSince), h = lf(), p = Fc(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
            className: `relative h-[148px] overflow-hidden rounded-t-[6px] border-b border-line-soft ${f ? "bg-raised/60" : "bg-ground"}`,
            children: f ? null : e.thumbnailUrl ? (
              // The card owns the box, so the frame fills it instead of its own ratio,
              // and the whole part stays in frame rather than being cropped to it.
              /* @__PURE__ */ u(
                A2,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u($f, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          or,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(P2, { name: e.name, onDone: (x) => r?.(x) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ u("span", { className: "text-fail", role: "img", "aria-label": "Needs a fix before printing", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ g("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          f ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (f ? "" : Un(e.revision)) })
        ] })
      ]
    }
  );
}
function P2({ name: e, onDone: t }) {
  const [n, i] = V(e), r = R(!1), o = (s) => {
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
function n5({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = lf(), r = Fc(), o = Ed(e.builtAt), s = e.pictures.slice(0, 4);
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
            ) : /* @__PURE__ */ u($f, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        or,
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
function i5({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: If(Ff.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(ye, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(ye, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function r5({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ g("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: If(Ff.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function s5({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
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
function E2({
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
function o5({ children: e, className: t }) {
  return /* @__PURE__ */ u(E2, { className: I("items-center justify-center", t), children: e });
}
const gc = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, D2 = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function L2(e, t) {
  return D2.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function a5({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !L2(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${gc.oring}` } : { backgroundColor: gc[i.kind] ?? "#5A5E66" }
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
function l5(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function c5({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ g(
    "header",
    {
      className: "panel chrome flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ g(Q, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function u5() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function R2({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: I("flex h-full items-center px-4", t), children: e });
}
function d5({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(R2, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function f5({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: I("flex h-full items-center gap-1 px-3", t), children: e });
}
function h5({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ g("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      cr,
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
function V2(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Wr({ value: e, unit: t }) {
  return /* @__PURE__ */ g("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function F2({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function p5({
  count: e,
  variantPicker: t,
  pinned: n,
  params: i,
  readouts: r,
  disclosures: o,
  actions: s
}) {
  return /* @__PURE__ */ g("aside", { className: "panel flex w-[288px] shrink-0 flex-col overflow-hidden", children: [
    /* @__PURE__ */ u(cr, { label: "Parameters", inset: 16, trailing: t ?? e }),
    /* @__PURE__ */ g("div", { className: "flex min-h-[min(10rem,40%)] flex-1 flex-col overflow-y-auto", children: [
      n && n.length > 0 ? /* @__PURE__ */ g(Q, { children: [
        /* @__PURE__ */ u(F2, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: n.map((a) => /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: Fe(a.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: a.value })
        ] }, a.name)) })
      ] }) : null,
      i
    ] }),
    /* @__PURE__ */ g("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      r ? /* @__PURE__ */ g("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(Wr, { value: r.grams == null ? "-" : String(Math.round(r.grams)), unit: "g" }),
        /* @__PURE__ */ u(Wr, { value: r.seconds == null ? "-" : V2(r.seconds), unit: "hr" }),
        /* @__PURE__ */ u(Wr, { value: r.heightMm == null ? "-" : String(Math.round(r.heightMm)), unit: "mm" })
      ] }) : null,
      /* @__PURE__ */ u("div", { className: "h-px bg-line-soft" }),
      o,
      /* @__PURE__ */ u("div", { className: "flex gap-2 p-4", children: s })
    ] })
  ] });
}
const I2 = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, $2 = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function m5({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = I2[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: I("shrink-0", $2[n]), children: /* @__PURE__ */ u(H, { name: s }) }) : null,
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
function g5({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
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
const Of = de.out, Hr = 3;
function xc(e) {
  return typeof e == "boolean" ? e ? "on" : "off" : typeof e == "number" ? String(+e.toFixed(3)) : e;
}
function O2({ from: e, to: t }) {
  const [n, i] = [xc(e), xc(t)];
  return n.length + i.length > 24 ? "Changed" : `${n} → ${i}`;
}
function x5({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i,
  changes: r = [],
  onUndo: o,
  onAsk: s
}) {
  const a = pe();
  return /* @__PURE__ */ u(Me, { children: e ? /* @__PURE__ */ g(
    K.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: a ? 0 : Z.settle, ease: Of },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }),
        /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "mono-label text-fail", children: r.length ? "These values don’t build" : `${Un(t)} did not build` }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null && n !== t ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            Un(n).toLowerCase(),
            ", the last one that built."
          ] }) : null,
          r.length ? /* @__PURE__ */ g("dl", { className: "flex flex-col gap-0.5 py-1", children: [
            r.slice(0, Hr).map((l) => /* @__PURE__ */ g("div", { className: "mono-id flex justify-between gap-2", children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 truncate uppercase text-ink-soft [letter-spacing:0.06em]", children: l.name.replace(/_/g, " ") }),
              /* @__PURE__ */ u("dd", { className: "shrink-0 text-ink", children: O2(l) })
            ] }, l.name)),
            r.length > Hr ? /* @__PURE__ */ g("div", { className: "mono-id text-ink-soft", children: [
              "and ",
              r.length - Hr,
              " more"
            ] }) : null
          ] }) : null,
          r.length && o || s ? /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5 pt-1 pb-0.5", children: [
            r.length && o ? /* @__PURE__ */ u(ye, { variant: "ink", onClick: o, children: "Undo" }) : null,
            s ? /* @__PURE__ */ u(ye, { title: "Writes the request in the chat for you to send", onClick: s, children: "Ask for a fix" }) : null
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function y5({
  problems: e,
  highlight: t,
  onHighlight: n,
  onAsk: i
}) {
  const r = pe(), o = t != null ? e[t]?.message : void 0;
  return /* @__PURE__ */ u(Me, { children: e.length > 0 ? /* @__PURE__ */ g(
    K.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : Z.settle, ease: Of },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }),
        /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "mono-label text-fail", children: "Fix before printing" }),
          /* @__PURE__ */ u("ul", { className: "-mx-1.5 flex flex-col", children: e.map((s, a) => (
            // Two regions can fail in the same words. One line says it, and both keep their marker.
            e.findIndex((l) => l.message === s.message) !== a ? null : /* @__PURE__ */ u("li", { children: /* @__PURE__ */ u(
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
          i ? /* @__PURE__ */ u("div", { className: "flex pt-1 pb-0.5", children: /* @__PURE__ */ u(ye, { title: "Writes the request in the chat for you to send", onClick: i, children: "Ask for a fix" }) }) : null
        ] })
      ]
    }
  ) : null });
}
function b5({ children: e, low: t = !1 }) {
  return /* @__PURE__ */ g("div", { className: `panel chrome absolute ${t ? "top-17" : "top-4"} left-4 flex h-7 items-center gap-2 rounded-full px-3`, children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const yc = de.out;
function v5({ open: e, expected: t, label: n = "Rebuilding", low: i = !1 }) {
  return /* @__PURE__ */ u(Me, { children: e ? /* @__PURE__ */ u(B2, { expected: t ?? null, label: n, low: i }, "building") : null });
}
function w5({ children: e, hint: t, low: n = !1 }) {
  return /* @__PURE__ */ g(
    "div",
    {
      role: "status",
      className: `panel chrome pointer-events-none absolute ${n ? "top-19" : "top-4"} left-1/2 z-10 flex h-8 max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2.5 rounded-full px-3.5 text-[13px] leading-[18px] whitespace-nowrap`,
      children: [
        /* @__PURE__ */ u("span", { className: "font-semibold text-ink tabular-nums", children: e }),
        t ? /* @__PURE__ */ u("span", { className: "truncate text-muted", children: t }) : null
      ]
    }
  );
}
function B2({ expected: e, label: t, low: n }) {
  const i = pe(), [r] = V(() => performance.now()), [o, s] = V(0), [a, l] = V(!1);
  return z(() => {
    const c = setInterval(() => s((performance.now() - r) / 1e3), 100), f = requestAnimationFrame(() => l(!0));
    return () => {
      clearInterval(c), cancelAnimationFrame(f);
    };
  }, [r]), /* @__PURE__ */ g(
    K.div,
    {
      role: "status",
      initial: { opacity: 0, y: i ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: Z.settle, ease: yc, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Z.settle, ease: yc },
      className: `panel chrome pointer-events-none absolute ${n ? "top-19" : "top-4"} left-1/2 z-10 flex h-8 -translate-x-1/2 items-center gap-2.5 overflow-hidden rounded-full pr-3.5 pl-3`,
      children: [
        /* @__PURE__ */ u(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ u("span", { className: "mono-label whitespace-nowrap text-ink", children: t }),
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: ei(o) }),
        e ? /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ u(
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
const z2 = de.out, j2 = 3e3;
function k5({ who: e, doing: t, finished: n = !1, onStop: i }) {
  const r = pe(), o = R(e), [s, a] = V(!1), [l, c] = V(!1);
  z(() => {
    const h = o.current;
    if (o.current = e, c(!1), e || !h || !n) return a(!1);
    a(!0);
    const p = setTimeout(() => a(!1), j2);
    return () => clearTimeout(p);
  }, [e]);
  const f = e ? "working" : s ? "finished" : null, d = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: r ? 0 : Z.settle, ease: z2 }
  };
  return /* @__PURE__ */ g(Q, { children: [
    /* @__PURE__ */ u(Me, { children: e ? /* @__PURE__ */ u(
      K.div,
      {
        ...d,
        "aria-hidden": !0,
        "data-testid": "working-frame",
        className: "pointer-events-none absolute inset-2 z-10 rounded-[10px] border-[1.5px] border-accent/60"
      },
      "frame"
    ) : null }),
    /* @__PURE__ */ u("div", { role: "status", className: "pointer-events-none absolute inset-x-4 top-5 z-10 flex justify-center", children: /* @__PURE__ */ u(Me, { mode: "popLayout", initial: !1, children: f ? /* @__PURE__ */ u(
      K.div,
      {
        ...d,
        className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[6px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
        children: f === "working" ? /* @__PURE__ */ g(Q, { children: [
          /* @__PURE__ */ u(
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
          t ? /* @__PURE__ */ u("span", { className: "truncate text-muted max-sm:hidden", children: t }) : null,
          i ? /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              disabled: l,
              onClick: () => {
                c(!0), i();
              },
              className: "ml-1 flex h-7 shrink-0 items-center gap-[7px] rounded-[3px] border border-line px-2.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:text-muted",
              children: [
                /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "size-2 rounded-[1px] bg-current" }),
                l ? "Stopping" : "Stop"
              ]
            }
          ) : /* @__PURE__ */ u("span", { className: "w-1.5" })
        ] }) : /* @__PURE__ */ g(Q, { children: [
          /* @__PURE__ */ u("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ u("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
          /* @__PURE__ */ u("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
        ] })
      },
      f
    ) : null }) })
  ] });
}
const _2 = de.out;
function N5({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = pe() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ g(
    K.div,
    {
      ...s,
      transition: { duration: o ? 0 : Z.settle, ease: _2 },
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
          t || !n ? null : /* @__PURE__ */ u(ye, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(ye, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const bc = de.out;
function U2(e, t = 900) {
  const [n, i] = V({ direction: null, from: e, changeId: 0, flashing: !1 }), r = R(e), o = R(null);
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
function T5({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = U2(e, i), l = pe(), c = t ? t(e) : String(e), [f, d] = V(c);
  z(() => {
    const m = setTimeout(() => d(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : Z.settle, ease: bc }, p = { duration: l ? 0 : Z.tick * 2, ease: bc };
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(Me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(Me, { initial: !1, children: s && o ? /* @__PURE__ */ u(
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
        /* @__PURE__ */ u("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${f}` : f })
      ]
    }
  );
}
const W2 = de.out, vc = [100, 93, 97, 88, 95, 91];
function H2(e, t) {
  return t > 1 && e === t - 1 ? 62 : vc[(e * 7 + 3) % vc.length];
}
function G2({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = V(!1), o = R(0);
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
function S5({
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
  const { showSkeleton: c } = G2({ loading: e, delay: o, minVisible: s }), f = pe(), d = R(null), h = R(null), [p, m] = V(!1), x = r ?? n * i, v = { duration: f ? 0 : Z.settle, ease: W2 };
  return z(() => {
    const w = d.current;
    if (!w || typeof ResizeObserver > "u") return;
    const N = () => m(w.scrollHeight - w.clientHeight > 1);
    N();
    const k = new ResizeObserver(N);
    return k.observe(w), h.current && k.observe(h.current), () => k.disconnect();
  }, []), /* @__PURE__ */ g(
    "div",
    {
      ref: d,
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
            transition: v,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ u(Me, { initial: !1, children: c ? /* @__PURE__ */ u(
          K.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: v,
            children: Array.from({ length: n }, (w, N) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${H2(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const wc = de.out, kc = 0.35, q2 = 2200;
function C5({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = pe(), l = Qe(), [c, f] = V(0), d = e === null;
  z(() => {
    if (!d || a) return;
    const k = performance.now();
    let S = requestAnimationFrame(function M() {
      const D = kc * (1 - Math.exp(-(performance.now() - k) / q2));
      f((A) => Math.max(A, D)), kc - D > 2e-3 && (S = requestAnimationFrame(M));
    });
    return () => cancelAnimationFrame(S);
  }, [d, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(d ? c : 0, h), m = n ? Math.round(p * n) / n : p, x = Math.round(m * 100), v = !d && m >= 1, w = d ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${x}%` }, N = { duration: a ? 0 : Z.settle, ease: wc };
  return /* @__PURE__ */ g("div", { className: I("w-full", s), children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ g("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          K.span,
          {
            className: "mono-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: d ? 1 : 0 },
            transition: N,
            children: r
          }
        ),
        /* @__PURE__ */ g(
          K.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: d ? 0 : 1 },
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
        ...w,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (k, S) => /* @__PURE__ */ u(
          K.span,
          {
            "data-lit": S < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: S < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Z.tick, ease: wc }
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
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: v ? o : d ? r : "" })
  ] });
}
const Gr = de.out, Nc = { duration: 0 }, Tc = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function K2({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = V(t), s = e ?? r, a = R(n);
  a.current = n;
  const l = R(i);
  l.current = i;
  const c = ue((m) => {
    o(m), a.current?.(m);
  }, []), f = ue(() => c("folded"), [c]), d = ue(() => c("open"), [c]), h = ue(() => c(s === "open" ? "folded" : "open"), [c, s]), p = ue(() => {
    c("dismissed"), l.current?.();
  }, [c]);
  return {
    state: s,
    open: s === "open",
    folded: s === "folded",
    dismissed: s === "dismissed",
    fold: f,
    expand: d,
    toggle: h,
    dismiss: p
  };
}
function A5({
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
  dismissLabel: f = "Dismiss notice",
  className: d
}) {
  const h = pe() === !0, p = Qe(), m = `${p}-body`, x = `${p}-title`, { state: v, open: w, dismissed: N, toggle: k, fold: S, dismiss: M } = K2({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), D = !!(t || n || i), A = { duration: h ? 0 : Z.settle, ease: Gr };
  return /* @__PURE__ */ g(Q, { children: [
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
            className: I("rounded-[12px] border", Tc[r].surface, d),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex shrink-0", Tc[r].mark), children: /* @__PURE__ */ u(H, { name: r === "neutral" ? "box" : "warning" }) }),
                D ? /* @__PURE__ */ g(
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
                      /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        K.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: w ? 180 : 0 },
                          transition: h ? Nc : { duration: Z.tick, ease: Gr },
                          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(sr, { icon: "xmark", label: f, onClick: M }) : null
              ] }),
              D ? /* @__PURE__ */ u(
                K.div,
                {
                  id: m,
                  inert: !w,
                  initial: !1,
                  animate: { height: w ? "auto" : 0, opacity: w ? 1 : 0 },
                  transition: h ? Nc : { height: A, opacity: { duration: Z.tick, ease: Gr, delay: w ? 0.05 : 0 } },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: v === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const Y2 = de.out, Bf = { duration: 0 }, X2 = { duration: Z.coast, ease: "linear", repeat: 1 / 0 };
function M5({ linger: e = 2e3 } = {}) {
  const [t, n] = V(null), i = R(0), r = R(null), o = ue(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = ue(
    (d) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...d, id: h, tone: "working" }), h;
    },
    [o]
  ), a = ue((d) => {
    n((h) => h && { ...h, ...d });
  }, []), l = ue(() => {
    o(), n(null);
  }, [o]), c = ue(
    (d) => {
      n((h) => h && { ...h, ...d, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), f = ue(
    (d) => {
      o(), n((h) => h && { ...h, ...d, tone: "fail" });
    },
    [o]
  );
  return z(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: f, dismiss: l };
}
function P5({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = pe() === !0, o = Q2(e, r ? 0 : Z.settle * 1e3), s = !e && o !== null, [a, l] = V(""), c = R(/* @__PURE__ */ new Set()), f = o?.tone ?? "working";
  return z(() => {
    if (!e) return;
    const d = `${e.id}:${f}`;
    c.current.has(d) || (c.current.add(d), l(
      f === "working" ? `${e.title} started.` : f === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, f]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: I("pointer-events-none flex justify-center", i), children: [
    o ? /* @__PURE__ */ g(
      K.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: s ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? Bf : { duration: Z.settle, ease: Y2 },
        style: { transformOrigin: "50% 0%" },
        className: I(
          s ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          f === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(Z2, { tone: f, reduced: r }),
          /* @__PURE__ */ g("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: o.title }),
            o.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: I(
                  "block",
                  f === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "mono-caption truncate text-muted"
                ),
                children: o.detail
              }
            ) : null
          ] }),
          t && f !== "working" ? /* @__PURE__ */ u(sr, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      o.id
    ) : null,
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function Q2(e, t) {
  const [n, i] = V(e);
  return e && e !== n && i(e), z(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function Z2({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(H, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : /* @__PURE__ */ u(
    K.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Bf : X2,
      children: /* @__PURE__ */ u(H, { name: "loader" })
    }
  );
}
const J2 = de.out, Sc = { duration: 0 }, ek = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function E5({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = ek,
  className: r
}) {
  const o = pe() === !0, [s, a] = V(0);
  z(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const f = setTimeout(() => a(e), 700);
    return () => clearTimeout(f);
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
          K.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Sc } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Sc : { duration: Z.settle, ease: J2 },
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
const zf = de.out, nn = { duration: 0 };
function tk({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function nk({ reduced: e }) {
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
      transition: { duration: e ? 0 : Z.settle, ease: zf }
    }
  ) });
}
function ik() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function rk({ reduced: e }) {
  return /* @__PURE__ */ g(
    K.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? nn : { duration: Z.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const sk = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function D5({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = tk({ steps: e, current: t, failed: n }), l = pe() === !0, [c, f] = V("");
  z(() => {
    if (!a) return;
    const h = setTimeout(() => f(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const d = { duration: l ? 0 : Z.settle, ease: zf };
  return /* @__PURE__ */ g("div", { className: I("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(Me, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: nn },
              transition: d,
              children: /* @__PURE__ */ u(nk, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: nn },
              transition: d,
              children: /* @__PURE__ */ u(ik, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: nn },
              transition: d,
              children: /* @__PURE__ */ u(rk, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            K.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: nn },
              transition: nn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: I("mono-id min-w-0 flex-1 truncate transition-colors", sk[h.status]), children: h.label }),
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
const ok = de.out, jf = /-?\d*\.?\d+/g, ak = "12", lk = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function ck(e) {
  const t = e.match(jf);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function uk(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(jf, ak);
    return { key: o, d: l, visible: !ck(l) };
  });
}
function L5({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = lk[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = ve(() => uk(s, a), [s, a]), f = pe() ? { duration: 0 } : { duration: Z.settle, ease: ok };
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
      children: l.map((d) => /* @__PURE__ */ u(
        K.path,
        {
          initial: !1,
          animate: { d: d.d, opacity: d.visible ? 1 : 0 },
          transition: f
        },
        d.key
      ))
    }
  );
}
const _f = de.out;
function dk({ value: e }) {
  const t = pe() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(Me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    K.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Z.tick, ease: _f },
      children: e
    },
    e
  ) }) });
}
function R5({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = V(0), o = R(!1), s = e.length;
  z(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, Mt("scan"));
  }, [s]);
  const a = Vo(!0), l = e[0];
  if (!l) return null;
  const c = i + s, f = Math.min(i + 1, c), d = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: I("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(dk, { value: f }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ g("span", { className: "sr-only", children: [
        "Question ",
        f,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ u(K.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(Me, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      K.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Z.settle, ease: _f },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(ye, { variant: h.variant ?? "outline", onClick: () => d(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const fk = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function hk(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Cc(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(fk);
  if (!n) return t;
  for (const i of hk(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function pk(e, t) {
  const n = Cc(e), i = Cc(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function mk(e, t) {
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
function gk(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Ac = 12;
function V5({ input: e, className: t }) {
  const [n, i] = V(null), [r, o] = V(!1), s = Vo(n !== null), a = gk(e), l = a?.before !== void 0 ? pk(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], f = mk(a.before ?? "", a.after), d = r ? f : f.slice(0, Ac);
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
    /* @__PURE__ */ u(K.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && f.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((h, p) => /* @__PURE__ */ g(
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
      !r && f.length > Ac ? /* @__PURE__ */ u(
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
const Uf = de.out;
function F5({ active: e, label: t = "Drop the photo here" }) {
  const n = pe() === !0;
  return /* @__PURE__ */ u(Me, { initial: !1, children: e ? /* @__PURE__ */ u(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Z.tick, ease: Uf },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function I5({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = V(0), s = pe() === !0;
  return z(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(Me, { initial: !1, children: /* @__PURE__ */ u(
    K.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : Z.settle, ease: Uf },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function $5(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Zb as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  Zk as AddPrinterDialog,
  R5 as ApprovalCard,
  Ok as AssistantMarkdown,
  A2 as BlurUpImage,
  $k as BuildCard,
  x5 as BuildFailedBanner,
  ye as Button,
  h5 as ChatPanel,
  A5 as CollapsibleBanner,
  Zw as ConfirmDialog,
  I5 as CyclingPlaceholder,
  _k as DesignsCard,
  Lw as DetentMarks,
  F5 as DropHint,
  V5 as EditChips,
  Jk as EditPrinterDialog,
  r5 as EmptyProject,
  i5 as EmptyShelf,
  Xk as ExportMenu,
  Lf as Floating,
  c5 as FloatingHeader,
  a5 as HardwareList,
  R2 as HeaderCell,
  u5 as HeaderDivider,
  f5 as HeaderIcons,
  d5 as HeaderStack,
  Xw as HoldToConfirm,
  H as Icon,
  sr as IconButton,
  L5 as IconMorph,
  $f as IsoBox,
  P5 as LiveActivity,
  Ew as LoadingButton,
  e5 as Lockup,
  zk as MeasurementCard,
  or as Menu,
  E5 as NewItemsPill,
  cr as PanelStrip,
  p5 as ParamRail,
  c2 as ParamSlider,
  Yk as ParamsPanel,
  t5 as PartCard,
  Qk as PrinterMenu,
  y5 as ProblemsBanner,
  C5 as ProgressBar,
  n5 as ProjectCard,
  m5 as RailDisclosure,
  Ms as SegmentedControl,
  g5 as SharpEdges,
  Wk as SizeCard,
  S5 as SkeletonSwap,
  Bk as SpecCard,
  s5 as Stage,
  v5 as StageBuilding,
  E2 as StageColumn,
  o5 as StageEmpty,
  b5 as StageNotice,
  w5 as StageSize,
  k5 as StageWorking,
  D5 as TaskSteps,
  Rd as ToolStepCard,
  w1 as ToolStepGroup,
  N5 as UpdateCard,
  T5 as ValueFlash,
  qk as VariantPicker,
  Gk as ViewerIsland,
  Hi as adjustable,
  Uk as askedSizes,
  $s as bedLine,
  Ff as brand,
  mk as changedLines,
  iv as changedSize,
  Pd as clock,
  Mt as cue,
  Kk as currentVariant,
  Df as decimals,
  pk as diffDefaults,
  nv as dimensionSource,
  n2 as dirtyValues,
  Z as duration,
  de as ease,
  ei as elapsedLabel,
  h1 as formatBbox,
  Ik as initials,
  qs as isDark,
  Cc as keywordDefaults,
  Hk as motionUnit,
  $5 as photoDescription,
  Ef as rangeFor,
  Mk as readSoundPrefs,
  Lh as readThemeChoice,
  Ed as relativeTime,
  Un as rev,
  Pk as setSoundEnabled,
  Ek as setSoundVolume,
  Dk as setThemeChoice,
  jk as settledDesigns,
  e2 as sliderRange,
  gk as sourceEdit,
  Fk as stackLabel,
  Lk as startTheme,
  pn as tidy,
  l5 as totalHardware,
  Mw as useAsyncAction,
  Vo as useAutoHeight,
  C2 as useBlurUpImage,
  K2 as useCollapsibleBanner,
  lf as useContextMenu,
  Rk as useCopyToClipboard,
  Yw as useHoldToConfirm,
  Fc as useIsDark,
  M5 as useLiveActivity,
  G2 as useSkeletonSwap,
  Dw as useSliderDetents,
  tk as useTaskSteps,
  U2 as useValueFlash,
  Fe as words
};
