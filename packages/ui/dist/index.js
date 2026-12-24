import * as Qr from "react";
import { useSyncExternalStore as um, useState as O, useRef as I, useEffect as _, useCallback as Se, createContext as Rn, useLayoutEffect as qe, useId as ft, useContext as Ve, useInsertionEffect as na, useMemo as Ee, Children as dm, isValidElement as fm, Fragment as ia, createElement as hm, forwardRef as ra, Component as pm, useImperativeHandle as bd } from "react";
import { jsx as u, jsxs as b, Fragment as X } from "react/jsx-runtime";
import $ from "clsx";
import mm from "react-markdown";
import { MathUtils as Mn, Mesh as Te, Ray as gm, Matrix4 as ei, Vector3 as L, Group as Ne, MeshStandardMaterial as wd, MeshBasicMaterial as We, GreaterDepth as xm, DoubleSide as Ln, IncrementWrapStencilOp as xo, BackSide as ym, AlwaysStencilFunc as bm, DecrementWrapStencilOp as yo, FrontSide as wm, Color as Wt, LineBasicMaterial as _t, BufferAttribute as on, PlaneGeometry as Jr, SphereGeometry as Bi, BufferGeometry as Vn, LineSegments as Si, EdgesGeometry as oa, Box3 as Tt, Quaternion as Er, Frustum as vm, SRGBColorSpace as km, BoxGeometry as vd, Vector2 as Mt, Triangle as kd, Euler as os, RingGeometry as Mm, CylinderGeometry as Nm, LatheGeometry as Sm, WebGLRenderTarget as Tm, Scene as ss, OrthographicCamera as Cm, ShaderMaterial as Md, DirectionalLight as Am, ShadowMaterial as Pm, NeutralToneMapping as Em, PCFShadowMap as Dm, PMREMGenerator as Rm, WebGLRenderer as Lm, Plane as Nd, ReplaceStencilOp as bo, NotEqualStencilFunc as Vm, PerspectiveCamera as Fm, Raycaster as Im, Box2 as Om, Sphere as $m } from "three";
import { LineMaterial as nn } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as Nt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as Cn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as zm } from "three/addons/controls/OrbitControls.js";
import { createPortal as Sd } from "react-dom";
import { GLTFLoader as Ml } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as Bm } from "three/addons/environments/RoomEnvironment.js";
const Td = {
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
function jm(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Td, e);
}
const sa = 0.05, _m = 0.05, Wm = 1e-3, Um = 4;
function Hm(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + sa);
}
function Gm(e, t, n, i) {
  const r = n.attack + n.decay + sa, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let f = 0; f < s; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function qm(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function Km(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + sa));
}
function Xm(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Wm) / Math.log(e.feedback)));
}
let wo = null;
function Ym(e) {
  if (wo)
    return wo;
  const t = e.createGain();
  t.gain.value = Um;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), wo = t, t;
}
function Nl(e, t, n) {
  const i = e.currentTime, r = Ym(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? qm(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Hm(e, s, l, c) : Gm(e, s, l, c);
  }
  const a = (Km(t) + Xm(t.shimmer) + _m) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let sr = null, as = !0, ls = 1;
function Cd(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Zm(e) {
  typeof e == "boolean" && (as = e);
}
function Qm(e) {
  ls = Cd(e, ls);
}
function Jm() {
  if (sr)
    return sr;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    sr = new e();
  } catch {
    return null;
  }
  return sr;
}
function eg(e = "chime", t) {
  if (!as || !jm(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = ls * Cd(t?.volume, 1);
  if (n === 0)
    return;
  const i = Jm();
  if (!i)
    return;
  const r = Td[e];
  if (i.state === "running")
    Nl(i, r, n);
  else
    try {
      i.resume().then(() => {
        as && i.state === "running" && Nl(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Zn = "nurb-sound-enabled", aa = "nurb-sound-volume", Sl = "nurb-completion-sound", la = 0.6;
function wn(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Dr(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function ca(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : la;
}
function TN() {
  const e = wn(Sl);
  e !== null && (e === "off" && wn(Zn) === null && Dr(Zn, "off"), Dr(Sl, null));
  const t = wn(Zn) !== "off", n = wn(aa), i = n === null ? la : ca(Number(n));
  return ua(t, i), { enabled: t, volume: i };
}
function CN(e) {
  Dr(Zn, e ? null : "off"), ua(e, tg());
}
function AN(e) {
  const t = ca(e);
  Dr(aa, String(t)), ua(wn(Zn) !== "off", t);
}
function tg() {
  const e = wn(aa);
  return e === null ? la : ca(Number(e));
}
function ua(e, t) {
  try {
    Zm(e), Qm(t);
  } catch {
  }
}
function An(e, t) {
  if (!(typeof window > "u") && wn(Zn) !== "off")
    try {
      eg(e, t);
    } catch {
    }
}
const cs = "nurb-theme", Ad = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function ng() {
  let e = null;
  try {
    e = localStorage.getItem(cs);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function us() {
  const e = ng(), t = e === "dark" || e === "system" && !!Ad?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function PN(e) {
  try {
    e === "system" ? localStorage.removeItem(cs) : localStorage.setItem(cs, e);
  } catch {
  }
  us();
}
function EN() {
  us(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), Ad?.addEventListener("change", us);
}
const Pn = () => document.documentElement.dataset.theme === "dark", ig = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Pd = () => um(ig, Pn, () => !1), te = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, he = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function DN({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = O("idle"), s = I(null);
  _(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = Se(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = Se(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!rg(l)) throw new Error("clipboard unavailable");
        An("success"), t?.(l), o("copied");
      } catch (c) {
        An("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function rg(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const og = {
  section: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ u("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ u("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no circle with a line in it at 12px, so this is its circle with one.
  "not-checked": /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "5.25" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "6", x2: "8.25", y2: "6" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  "chevron-right": /* @__PURE__ */ u("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ b(X, { children: [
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
  loader: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ b(X, { children: [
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
  user: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function q({ name: e, className: t, ...n }) {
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
      children: og[e]
    }
  );
}
const da = Rn({});
function ji(e) {
  const t = I(null);
  return t.current === null && (t.current = e()), t.current;
}
const sg = typeof window < "u", Ti = sg ? qe : _, _i = /* @__PURE__ */ Rn(null);
function fa(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function En(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Ct = (e, t, n) => n > t ? t : n < e ? e : n;
function ds(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Fn = () => {
}, dt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Fn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(ds(t, n));
}, dt = (e, t, n) => {
  if (!e)
    throw new Error(ds(t, n));
});
const Ut = {}, ha = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), pa = (e) => typeof e == "object" && e !== null, ma = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Ed(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const St = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Wi = (...e) => e.reduce((t, n) => (i) => n(t(i))), ti = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Rr {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return fa(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    En(this.subscriptions, t);
  }
  notify(t, n, i) {
    const r = this.subscriptions.length;
    if (r)
      if (r === 1)
        this.subscriptions[0](t, n, i);
      else
        for (let s = 0; s < r; s++) {
          const o = this.subscriptions[s];
          o && o(t, n, i);
        }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}
const it = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, ct = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Dd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Tl = /* @__PURE__ */ new Set();
function eo(e, t, n) {
  e || Tl.has(t) || (console.warn(ds(t, n)), Tl.add(t));
}
const ag = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Rd = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, lg = 1e-7, cg = 12;
function ug(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = Rd(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > lg && ++a < cg);
  return o;
}
// @__NO_SIDE_EFFECTS__
function Ui(e, t, n, i) {
  if (e === t && n === i)
    return St;
  const r = (s) => ug(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : Rd(r(s), t, i);
}
const Ld = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, ga = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Vd = /* @__PURE__ */ Ui(0.33, 1.53, 0.69, 0.99), xa = /* @__PURE__ */ ga(Vd), Fd = /* @__PURE__ */ Ld(xa), Id = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * xa(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), ya = (e) => 1 - Math.sin(Math.acos(e)), Od = /* @__PURE__ */ ga(ya), $d = /* @__PURE__ */ Ld(ya), dg = /* @__PURE__ */ Ui(0.42, 0, 1, 1), fg = /* @__PURE__ */ Ui(0, 0, 0.58, 1), zd = /* @__PURE__ */ Ui(0.42, 0, 0.58, 1), Bd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function jd(e, t) {
  return /* @__PURE__ */ Bd(e) ? e[ag(0, e.length, t)] : e;
}
const _d = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Cl = {
  linear: St,
  easeIn: dg,
  easeInOut: zd,
  easeOut: fg,
  circIn: ya,
  circInOut: $d,
  circOut: Od,
  backIn: xa,
  backInOut: Fd,
  backOut: Vd,
  anticipate: Id
}, hg = (e) => typeof e == "string", Al = (e) => {
  if (/* @__PURE__ */ _d(e)) {
    dt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Ui(t, n, i, r);
  } else if (hg(e))
    return dt(Cl[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Cl[e];
  return e;
}, ar = [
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
function pg(e) {
  let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), i = !1, r = !1;
  const s = /* @__PURE__ */ new Set();
  let o = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  };
  function a(c) {
    s.has(c) && (n.add(c), e()), c(o);
  }
  const l = {
    /**
     * Schedule a process to run on the next frame.
     */
    schedule: (c, d = !1, f = !1) => {
      const m = f && i ? t : n;
      return d && s.add(c), m.add(c), c;
    },
    /**
     * Cancel the provided callback from running on the next frame.
     */
    cancel: (c) => {
      n.delete(c), s.delete(c);
    },
    /**
     * Execute all schedule callbacks.
     */
    process: (c) => {
      if (o = c, i) {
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
const mg = 40;
function Wd(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = ar.reduce((v, N) => (v[N] = pg(s), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: m, postRender: p } = o, g = () => {
    const v = Ut.useManualTiming, N = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(N - r.timestamp, mg), 1)), r.timestamp = N, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: ar.reduce((v, N) => {
    const T = o[N];
    return v[N] = (P, C = !1, S = !1) => (n || y(), T.schedule(P, C, S)), v;
  }, {}), cancel: (v) => {
    for (let N = 0; N < ar.length; N++)
      o[ar[N]].cancel(v);
  }, state: r, steps: o };
}
const { schedule: ce, cancel: Ht, state: Re, steps: vo } = /* @__PURE__ */ Wd(typeof requestAnimationFrame < "u" ? requestAnimationFrame : St, !0);
let wr;
function gg() {
  wr = void 0;
}
const _e = {
  now: () => (wr === void 0 && _e.set(Re.isProcessing || Ut.useManualTiming ? Re.timestamp : performance.now()), wr),
  set: (e) => {
    wr = e, queueMicrotask(gg);
  }
}, Qn = (e) => Math.round(e * 1e5) / 1e5, Ud = (e) => (t) => typeof t == "string" && t.startsWith(e), Hd = /* @__PURE__ */ Ud("--"), xg = /* @__PURE__ */ Ud("var(--"), ba = (e) => xg(e) ? yg.test(e.split("/*")[0].trim()) : !1, yg = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Pl(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const ri = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Ci = {
  ...ri,
  transform: (e) => Ct(0, 1, e)
}, lr = {
  ...ri,
  default: 1
}, wa = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function bg(e) {
  return e == null;
}
const wg = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, va = (e, t) => (n) => !!(typeof n == "string" && wg.test(n) && n.startsWith(e) || t && !bg(n) && Object.prototype.hasOwnProperty.call(n, t)), Gd = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(wa);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, vg = (e) => Ct(0, 255, e), ko = {
  ...ri,
  transform: (e) => Math.round(vg(e))
}, vn = {
  test: /* @__PURE__ */ va("rgb", "red"),
  parse: /* @__PURE__ */ Gd("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + ko.transform(e) + ", " + ko.transform(t) + ", " + ko.transform(n) + ", " + Qn(Ci.transform(i)) + ")"
};
function kg(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const fs = {
  test: /* @__PURE__ */ va("#"),
  parse: kg,
  transform: vn.transform
}, Hi = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), zt = /* @__PURE__ */ Hi("deg"), Vt = /* @__PURE__ */ Hi("%"), W = /* @__PURE__ */ Hi("px"), Mg = /* @__PURE__ */ Hi("vh"), Ng = /* @__PURE__ */ Hi("vw"), El = {
  ...Vt,
  parse: (e) => Vt.parse(e) / 100,
  transform: (e) => Vt.transform(e * 100)
}, Gn = {
  test: /* @__PURE__ */ va("hsl", "hue"),
  parse: /* @__PURE__ */ Gd("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Vt.transform(Qn(t)) + ", " + Vt.transform(Qn(n)) + ", " + Qn(Ci.transform(i)) + ")"
}, Le = {
  test: (e) => vn.test(e) || fs.test(e) || Gn.test(e),
  parse: (e) => vn.test(e) ? vn.parse(e) : Gn.test(e) ? Gn.parse(e) : fs.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? vn.transform(e) : Gn.transform(e),
  getAnimatableNone: (e) => {
    const t = Le.parse(e);
    return t.alpha = 0, Le.transform(t);
  }
}, Sg = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, qd = /* @__PURE__ */ new RegExp(wa.source), Kd = /* @__PURE__ */ new RegExp(Sg.source, "i");
function Tg(e) {
  return isNaN(e) && typeof e == "string" && (qd.test(e) || Kd.test(e));
}
const Xd = "number", Yd = "color", Cg = "var", Ag = "var(", Dl = "${}", Pg = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Eg(e) {
  const t = e.toString();
  return qd.test(t) || Kd.test(t);
}
function Ai(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(Pg, (l) => (Le.test(l) ? (i.color.push(s), r.push(Yd), n.push(Le.parse(l))) : l.startsWith(Ag) ? (i.var.push(s), r.push(Cg), n.push(l)) : (i.number.push(s), r.push(Xd), n.push(parseFloat(l))), ++s, Dl)).split(Dl);
  return { values: n, split: a, indexes: i, types: r };
}
function Dg(e) {
  return Ai(e).values;
}
function Zd({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === Xd ? r += Qn(i[s]) : o === Yd ? r += Le.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function Rg(e) {
  return Zd(Ai(e));
}
const Lg = (e) => typeof e == "number" ? 0 : Le.test(e) ? Le.getAnimatableNone(e) : e, Vg = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Lg(e);
function Fg(e) {
  const t = Ai(e);
  return Zd(t)(t.values.map((i, r) => Vg(i, t.split[r])));
}
const ut = {
  test: Tg,
  parse: Dg,
  createTransformer: Rg,
  getAnimatableNone: Fg
};
function Mo(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Ig({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Mo(l, a, e + 1 / 3), s = Mo(l, a, e), o = Mo(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function Lr(e, t) {
  return (n) => n > 0 ? t : e;
}
const de = (e, t, n) => e + (t - e) * n, No = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Og = [fs, vn, Gn], $g = (e) => Og.find((t) => t.test(e));
function Rl(e) {
  const t = $g(e);
  if (!t)
    return Fn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Gn && (n = Ig(n)), n;
}
const Ll = (e, t) => {
  const n = Rl(e), i = Rl(t);
  if (!n || !i)
    return Lr(e, t);
  const r = { ...n };
  return (s) => (r.red = No(n.red, i.red, s), r.green = No(n.green, i.green, s), r.blue = No(n.blue, i.blue, s), r.alpha = de(n.alpha, i.alpha, s), vn.transform(r));
}, hs = /* @__PURE__ */ new Set(["none", "hidden"]);
function zg(e, t) {
  return hs.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Bg(e, t) {
  return (n) => de(e, t, n);
}
function ka(e) {
  return typeof e == "number" ? Bg : typeof e == "string" ? ba(e) ? Lr : Le.test(e) ? Ll : Wg : Array.isArray(e) ? Qd : typeof e == "object" ? Le.test(e) ? Ll : jg : Lr;
}
function Qd(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => ka(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function jg(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = ka(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function _g(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const Wg = (e, t) => {
  const n = ut.createTransformer(t), i = Ai(e), r = Ai(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? hs.has(e) && !r.values.length || hs.has(t) && !i.values.length ? zg(e, t) : Wi(Qd(_g(i, r), r.values), n) : (Fn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Lr(e, t));
}, Vl = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Ug(e, t) {
  const n = Vl.exec(e);
  if (!n)
    return;
  const i = Vl.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => Qn(de(s, o, a)) + r;
}
function Ma(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return de(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Ug(e, t);
    if (r)
      return r;
  }
  return ka(e)(e, t);
}
const Hg = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ce.update(t, n),
    stop: () => Ht(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Re.isProcessing ? Re.timestamp : _e.now()
  };
}, Jd = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Na = 2e4;
function Sa(e, t = 50, n = Na, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function ef(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Sa(i), Na);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ ct(r)
  };
}
const we = {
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
function ps(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Gg = 12;
function qg(e, t, n) {
  let i = n;
  for (let r = 1; r < Gg; r++)
    i = i - e(i) / t(i);
  return i;
}
const So = 1e-3;
function Kg({ duration: e = we.duration, bounce: t = we.bounce, velocity: n = we.velocity, mass: i = we.mass }) {
  let r, s;
  Fn(e <= /* @__PURE__ */ it(we.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = Ct(we.minDamping, we.maxDamping, o), e = Ct(we.minDuration, we.maxDuration, /* @__PURE__ */ ct(e)), o < 1 ? (r = (c) => {
    const d = c * o, f = d * e, h = d - n, m = ps(c, o), p = Math.exp(-f);
    return So - h / m * p;
  }, s = (c) => {
    const f = c * o * e, h = f * n + n, m = o * o * c * c * e, p = Math.exp(-f), g = ps(c * c, o);
    return (-r(c) + So > 0 ? -1 : 1) * ((h - m) * p) / g;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -So + d * f;
  }, s = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = qg(r, s, a);
  if (e = /* @__PURE__ */ it(e), isNaN(l))
    return {
      stiffness: we.stiffness,
      damping: we.damping,
      duration: e
    };
  {
    const c = l * l * i;
    return {
      stiffness: c,
      damping: o * 2 * Math.sqrt(i * c),
      duration: e
    };
  }
}
const tf = ["duration", "bounce"], nf = ["stiffness", "damping", "mass"];
function Vr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Xg(e) {
  let t = {
    velocity: we.velocity,
    stiffness: we.stiffness,
    damping: we.damping,
    mass: we.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Vr(e, nf) && Vr(e, tf))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * Ct(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: we.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = Kg({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: we.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Pi(e = we.visualDuration, t = we.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = Xg({
    ...n,
    velocity: -/* @__PURE__ */ ct(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(o * l)), m = /* @__PURE__ */ ct(Math.sqrt(o / l)), p = h * m, g = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, y = () => {
    const C = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (C ? we.restSpeed.granular : we.restSpeed.default), g.restDelta = n.restDelta || (C ? we.restDelta.granular : we.restDelta.default);
  };
  y();
  let w, M, v;
  if (h < 1) {
    const C = ps(m, h), S = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      S.A = (g.velocity + p * g.delta) / C, S.sinC = p * S.A + g.delta * C, S.cosC = p * g.delta - S.A * C;
    };
    const E = (k) => {
      k !== S.t && (S.t = k, S.env = Math.exp(-p * k), S.sin = Math.sin(C * k), S.cos = Math.cos(C * k));
    };
    w = (k) => (E(k), g.target - S.env * (S.A * S.sin + g.delta * S.cos)), M = (k) => (E(k), S.env * (S.sinC * S.sin + S.cosC * S.cos));
  } else if (h === 1) {
    w = (S) => g.target - Math.exp(-m * S) * (g.delta + (g.velocity + m * g.delta) * S);
    const C = { C: 0 };
    v = () => {
      C.C = g.velocity + m * g.delta;
    }, M = (S) => Math.exp(-m * S) * (m * C.C * S - g.velocity);
  } else {
    const C = m * Math.sqrt(h * h - 1);
    w = (E) => {
      const k = Math.exp(-p * E), z = Math.min(C * E, 300);
      return g.target - k * ((g.velocity + p * g.delta) * Math.sinh(z) + C * g.delta * Math.cosh(z)) / C;
    };
    const S = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      S.P = (g.velocity + p * g.delta) / C, S.sinh = p * S.P - g.delta * C, S.cosh = p * g.delta - S.P * C;
    }, M = (E) => {
      const k = Math.exp(-p * E), z = Math.min(C * E, 300);
      return k * (S.sinh * Math.sinh(z) + S.cosh * Math.cosh(z));
    };
  }
  v();
  const N = !Vr(n, nf) && Vr(n, tf), T = f && c || null, P = {
    calculatedDuration: T,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, S) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = N ? 0 : -/* @__PURE__ */ ct(S), n.restSpeed && n.restDelta || y(), P.calculatedDuration = T, s.done = !1, v();
    },
    velocity: (C) => /* @__PURE__ */ it(M(C)),
    next: (C) => {
      const S = w(C);
      if (f)
        s.done = C >= c;
      else {
        const E = /* @__PURE__ */ it(M(C));
        s.done = Math.abs(E) <= g.restSpeed && Math.abs(g.target - S) <= g.restDelta;
      }
      return s.value = s.done ? g.target : S, s;
    },
    toString: () => {
      const C = Math.min(Sa(P), Na), S = Jd((E) => P.next(C * E).value, C, 30);
      return C + "ms " + S;
    },
    toTransition: () => {
    }
  };
  return P;
}
Pi.applyToOptions = (e) => {
  const t = ef(e, 100, Pi);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ it(t.duration), e.type = "keyframes", e;
};
function ms({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, m = (C) => C < a || C > l, p = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let g = n * t;
  const y = f + g, w = o === void 0 ? y : o(y);
  w !== y && (g = w - f);
  const M = (C) => -g * Math.exp(-C / i), v = (C) => {
    const S = M(C);
    h.done = Math.abs(S) <= c, h.value = h.done ? w : w + S;
  };
  let N, T;
  const P = (C) => {
    m(h.value) && (N = C, T = Pi({
      keyframes: [h.value, p(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -M(C) / i * 1e3,
      damping: r,
      stiffness: s,
      restDelta: c,
      restSpeed: d
    }));
  };
  return P(0), {
    calculatedDuration: null,
    next: (C) => {
      let S = !1;
      return !T && N === void 0 && (S = !0, v(C), P(C)), N !== void 0 && C >= N ? T.next(C - N) : (!S && v(C), h);
    }
  };
}
function Yg(e, t, n) {
  const i = [], r = n || Ut.mix || Ma, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || St : t;
      a = Wi(l, a);
    }
    i.push(a);
  }
  return i;
}
function rf(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (dt(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Yg(t, i, r), l = a.length, c = (d) => {
    if (o && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ ti(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(Ct(e[0], e[s - 1], d)) : c;
}
function of(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ ti(0, t, i);
    e.push(de(n, 1, r));
  }
}
function sf(e) {
  const t = [0];
  return of(t, e.length - 1), t;
}
function Zg(e, t) {
  return e.map((n) => n * t);
}
function Qg(e, t) {
  return e.map(() => t || zd).splice(0, e.length - 1);
}
function qn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Bd(i) ? i.map(Al) : Al(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (Ut.mix || Ma)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (s.value = d ? d(r(e > 0 ? Ct(0, 1, f / e) : 1)) : c, s.done = f >= e, s)
    };
  }
  const o = Zg(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : sf(t),
    e
  ), a = rf(o, t, {
    ease: Array.isArray(r) ? r : Qg(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const Jg = 5;
function e0(e, t, n) {
  const i = Math.max(t - Jg, 0);
  return /* @__PURE__ */ Dd(n - e(i), t - i);
}
function t0(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : e0((i) => e.next(i).value, t, e.next(t).value);
}
const n0 = (e) => e !== null;
function to(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(n0), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const i0 = {
  decay: ms,
  inertia: ms,
  tween: qn,
  keyframes: qn,
  spring: Pi
};
function af(e) {
  typeof e.type == "string" && (e.type = i0[e.type]);
}
function lf(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: _e.now(),
    frameTimestamp: Re.timestamp,
    frameIsProcessing: Re.isProcessing
  };
}
function cf(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...lf("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function r0(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...lf("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Ta {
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
const o0 = (e) => e / 100;
class Fr extends Ta {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== _e.now() && this.tick(_e.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), cf(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    af(t);
    const { type: n = qn, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || qn;
    process.env.NODE_ENV !== "production" && l !== qn && dt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== qn && typeof a[0] != "number" && (this.mixKeyframes = Wi(o0, Ma(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = Sa(c));
    const { calculatedDuration: d } = c;
    this.calculatedDuration = d, this.resolvedDuration = d + r, this.totalDuration = this.resolvedDuration * (i + 1) - r, this.generator = c;
  }
  updateTime(t) {
    const n = Math.round(t - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = n;
  }
  tick(t, n = !1) {
    const { generator: i, totalDuration: r, mixKeyframes: s, mirroredGenerator: o, resolvedDuration: a, calculatedDuration: l } = this;
    if (this.startTime === null)
      return i.next(0);
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: m, type: p, onUpdate: g, finalKeyframe: y } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const w = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), M = this.playbackSpeed >= 0 ? w < 0 : w > r;
    this.currentTime = Math.max(w, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, N = i;
    if (f) {
      const S = Math.min(this.currentTime, r) / a;
      let E = Math.floor(S), k = S % 1;
      !k && S >= 1 && (k = 1), k === 1 && E--, E = Math.min(E, f + 1), E % 2 && (h === "reverse" ? (k = 1 - k, m && (k -= m / a)) : h === "mirror" && (N = o)), v = Ct(0, 1, k) * a;
    }
    let T;
    M ? (this.delayState.value = d[0], T = this.delayState) : T = N.next(v), s && !M && (T.value = s(T.value));
    let { done: P } = T;
    !M && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return C && p !== ms && (T.value = to(d, this.options, y, this.speed)), g && g(T.value), C && this.finish(), T;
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
    return /* @__PURE__ */ ct(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ ct(t);
  }
  get time() {
    return /* @__PURE__ */ ct(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ it(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return t0(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(_e.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ ct(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = Hg, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(_e.now()), this.holdTime = this.currentTime;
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
const s0 = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function a0(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(wa) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = s0.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const l0 = /\b([a-z-]*)\(.*?\)/gu, gs = {
  ...ut,
  getAnimatableNone: (e) => {
    const t = e.match(l0);
    return t ? t.map(a0).join(" ") : e;
  }
}, xs = {
  ...ut,
  getAnimatableNone: (e) => {
    const t = ut.parse(e);
    return ut.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Fl = {
  ...ri,
  transform: Math.round
}, ys = {
  rotate: zt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: zt,
  rotateX: zt,
  rotateY: zt,
  rotateZ: zt,
  scale: lr,
  scaleX: lr,
  scaleY: lr,
  scaleZ: lr,
  skew: zt,
  skewX: zt,
  skewY: zt,
  distance: W,
  translateX: W,
  translateY: W,
  translateZ: W,
  x: W,
  y: W,
  z: W,
  perspective: W,
  transformPerspective: W,
  opacity: Ci,
  originX: El,
  originY: El,
  originZ: W
}, Ft = {
  // Border props
  borderWidth: W,
  borderTopWidth: W,
  borderRightWidth: W,
  borderBottomWidth: W,
  borderLeftWidth: W,
  borderRadius: W,
  borderTopLeftRadius: W,
  borderTopRightRadius: W,
  borderBottomRightRadius: W,
  borderBottomLeftRadius: W,
  // Positioning props
  width: W,
  maxWidth: W,
  height: W,
  maxHeight: W,
  top: W,
  right: W,
  bottom: W,
  left: W,
  inset: W,
  insetBlock: W,
  insetBlockStart: W,
  insetBlockEnd: W,
  insetInline: W,
  insetInlineStart: W,
  insetInlineEnd: W,
  // Spacing props
  padding: W,
  paddingTop: W,
  paddingRight: W,
  paddingBottom: W,
  paddingLeft: W,
  paddingBlock: W,
  paddingBlockStart: W,
  paddingBlockEnd: W,
  paddingInline: W,
  paddingInlineStart: W,
  paddingInlineEnd: W,
  margin: W,
  marginTop: W,
  marginRight: W,
  marginBottom: W,
  marginLeft: W,
  marginBlock: W,
  marginBlockStart: W,
  marginBlockEnd: W,
  marginInline: W,
  marginInlineStart: W,
  marginInlineEnd: W,
  // Typography
  fontSize: W,
  // Misc
  backgroundPositionX: W,
  backgroundPositionY: W,
  ...ys,
  zIndex: Fl,
  // SVG
  fillOpacity: Ci,
  strokeOpacity: Ci,
  numOctaves: Fl
}, c0 = {
  ...Ft,
  // Color props
  color: Le,
  backgroundColor: Le,
  outlineColor: Le,
  fill: Le,
  stroke: Le,
  // Border props
  borderColor: Le,
  borderTopColor: Le,
  borderRightColor: Le,
  borderBottomColor: Le,
  borderLeftColor: Le,
  filter: gs,
  WebkitFilter: gs,
  mask: xs,
  WebkitMask: xs
}, uf = (e) => c0[e], u0 = /* @__PURE__ */ new Set([gs, xs]);
function Ca(e, t) {
  let n = uf(e);
  return u0.has(n) || (n = ut), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function d0(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const kn = (e) => e * 180 / Math.PI, bs = (e) => {
  const t = kn(Math.atan2(e[1], e[0]));
  return ws(t);
}, f0 = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: bs,
  rotateZ: bs,
  skewX: (e) => kn(Math.atan(e[1])),
  skewY: (e) => kn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, ws = (e) => (e = e % 360, e < 0 && (e += 360), e), Il = bs, Ol = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), $l = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), h0 = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Ol,
  scaleY: $l,
  scale: (e) => (Ol(e) + $l(e)) / 2,
  rotateX: (e) => ws(kn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => ws(kn(Math.atan2(-e[2], e[0]))),
  rotateZ: Il,
  rotate: Il,
  skewX: (e) => kn(Math.atan(e[4])),
  skewY: (e) => kn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function vs(e) {
  return e.includes("scale") ? 1 : 0;
}
function ks(e, t) {
  if (!e || e === "none")
    return vs(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = h0, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = f0, r = a;
  }
  if (!r)
    return vs(t);
  const s = i[t], o = r[1].split(",").map(p0);
  return typeof s == "function" ? s(o) : o[s];
}
const df = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ks(n, t);
};
function p0(e) {
  return parseFloat(e.trim());
}
const rn = [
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
], Kt = /* @__PURE__ */ new Set([...rn, "pathRotation"]), zl = (e) => e === ri || e === W, m0 = /* @__PURE__ */ new Set(["x", "y", "z"]), g0 = rn.filter((e) => !m0.has(e));
function x0(e) {
  const t = [];
  return g0.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const y0 = /* @__PURE__ */ new Set(["bottom", "right"]);
function Bl(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Nn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Bl(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Bl(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => ks(e, "x"),
  y: ({ transform: e }) => ks(e, "y")
};
Nn.translateX = Nn.x;
Nn.translateY = Nn.y;
const Sn = /* @__PURE__ */ new Set();
let Ms = !1, Ns = !1, Ss = !1;
function ff() {
  if (Ns) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    Sn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), y0.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = x0(r);
      s.length && (i.set(r, s), r.render());
    }), e.forEach((r) => r.measureInitialState()), t.forEach((r) => {
      r.render();
      const s = i.get(r);
      s && s.forEach(([o, a]) => {
        r.getValue(o)?.set(a);
      });
    }), e.forEach((r) => r.measureEndState()), e.forEach((r) => {
      r.suspendedScrollY !== void 0 && window.scrollTo(0, r.suspendedScrollY);
    });
  }
  Ns = !1, Ms = !1, Sn.forEach((e) => e.complete(Ss)), Sn.clear();
}
function hf() {
  Sn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Ns = !0);
  });
}
function b0() {
  Ss = !0, hf(), ff(), Ss = !1;
}
function w0(e, t, n) {
  if (typeof e == "string") {
    if (ha(e) || ma(e))
      return parseFloat(e);
    if (!ut.test(e) && ut.test(n))
      return Ca(t, n);
  }
  return e ?? void 0;
}
class Aa {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Sn.add(this), Ms || (Ms = !0, ce.read(hf), ce.resolveKeyframes(ff))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = w0(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    d0(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), Sn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Sn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Pa = (e) => e.startsWith("--");
function pf(e, t, n) {
  Pa(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const v0 = {};
function mf(e, t) {
  const n = /* @__PURE__ */ Ed(e);
  return () => v0[t] ?? n();
}
const k0 = /* @__PURE__ */ mf(() => window.ScrollTimeline !== void 0, "scrollTimeline"), gf = /* @__PURE__ */ mf(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), xi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, jl = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ xi([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ xi([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ xi([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ xi([0.33, 1.53, 0.69, 0.99])
};
function xf(e, t) {
  if (e)
    return typeof e == "function" ? gf() ? Jd(e, t) : "ease-out" : /* @__PURE__ */ _d(e) ? xi(e) : Array.isArray(e) ? e.map((n) => xf(n, t) || jl.easeOut) : jl[e];
}
function M0(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = xf(a, r);
  Array.isArray(f) && (d.easing = f);
  const h = {
    delay: i,
    duration: r,
    easing: Array.isArray(f) ? "linear" : f,
    fill: "both",
    iterations: s + 1,
    direction: o === "reverse" ? "alternate" : "normal"
  };
  return c && (h.pseudoElement = c), e.animate(d, h);
}
function Ea(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function N0({ type: e, ...t }) {
  return Ea(e) && gf() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class yf extends Ta {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, dt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = N0(t);
    this.animation = M0(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const d = to(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), pf(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, cf(this, t, c);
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
    return /* @__PURE__ */ ct(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ ct(t);
  }
  get time() {
    return /* @__PURE__ */ ct(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ it(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && k0() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), St) : r(this);
  }
}
const bf = {
  anticipate: Id,
  backInOut: Fd,
  circInOut: $d
};
function S0(e) {
  return e in bf;
}
function T0(e) {
  typeof e.ease == "string" && S0(e.ease) && (e.ease = bf[e.ease]);
}
const To = 10;
class C0 extends yf {
  constructor(t) {
    T0(t), af(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const { motionValue: n, onUpdate: i, onComplete: r, element: s, ...o } = this.options;
    if (!n)
      return;
    if (t !== void 0) {
      n.set(t);
      return;
    }
    const a = new Fr({
      ...o,
      autoplay: !1
    }), l = Math.max(To, _e.now() - this.startTime), c = Ct(0, To, l - To), d = a.sample(l).value, { name: f } = this.options;
    s && f && pf(s, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const _l = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(ut.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function A0(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function P0(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = _l(r, t), a = _l(s, t);
  return !o || !a ? (o !== a && Fn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : A0(e) || (n === "spring" || Ea(n)) && i;
}
function Ts(e) {
  e.duration = 0, e.type = "keyframes";
}
const Cs = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), E0 = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function D0(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && E0.test(e[t]))
      return !0;
  return !1;
}
const Wl = /* @__PURE__ */ new Set([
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
]), R0 = /* @__PURE__ */ Ed(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function L0(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(Cs.has(n) || Wl.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return R0() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Cs.has(n) || Wl.has(n) && D0(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const V0 = 40;
class F0 extends Ta {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = _e.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || Aa;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, o, !d), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = _e.now();
    let f = !0;
    P0(t, s, o, a) || (f = !1, (Ut.instantAnimations || !l) && d?.(to(t, i, n)), t[0] = t[t.length - 1], Ts(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > V0 ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = f && !c && L0(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new C0(i);
      } catch {
        g = new Fr(i);
      }
    } else
      g = new Fr(i);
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
    return this._animation || (this.keyframeResolver?.resume(), b0()), this._animation;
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
class I0 {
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
    return Ul(this.animations, "duration");
  }
  get iterationDuration() {
    return Ul(this.animations, "iterationDuration");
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
function Ul(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class O0 extends I0 {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function wf(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const Hl = 30, $0 = (e) => !isNaN(parseFloat(e)), bi = {
  current: void 0
};
class wi {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = _e.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = _e.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = $0(this.current));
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
    return process.env.NODE_ENV !== "production" && eo(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Rr())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Rr(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    ce.read(() => {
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
    return bi.current && bi.current.push(this), this.current;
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
    const t = _e.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Hl)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Hl);
    return /* @__PURE__ */ Dd(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Gt(e, t) {
  return new wi(e, t);
}
function vf(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Da(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? vf(n, e) : n;
}
const z0 = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, B0 = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), j0 = {
  type: "keyframes",
  duration: 0.8
}, _0 = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, W0 = (e, { keyframes: t }) => t.length > 2 ? j0 : Kt.has(e) ? e.startsWith("scale") ? B0(t[1]) : z0 : _0, U0 = /* @__PURE__ */ new Set([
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
function H0(e) {
  for (const t in e)
    if (!U0.has(t))
      return !0;
  return !1;
}
const no = (e, t, n, i = {}, r, s) => (o) => {
  const a = Da(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ it(l);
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
      o(), a.onComplete && a.onComplete();
    },
    name: e,
    motionValue: t,
    element: s ? void 0 : r
  };
  H0(a) || Object.assign(d, W0(e, d)), d.duration && (d.duration = /* @__PURE__ */ it(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ it(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (Ts(d), d.delay === 0 && (f = !0)), (Ut.instantAnimations || Ut.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, Ts(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !s && t.get() !== void 0) {
    const h = to(d.keyframes, a);
    if (h !== void 0) {
      ce.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Fr(d) : new F0(d);
}, G0 = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function q0(e) {
  const t = G0.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const K0 = 4;
function kf(e, t, n = 1) {
  dt(n <= K0, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = q0(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return ha(o) ? parseFloat(o) : o;
  }
  return ba(r) ? kf(r, t, n + 1) : r;
}
function Gl(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Ra(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = Gl(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = Gl(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function Tn(e, t, n) {
  const i = e.getProps();
  return Ra(i, t, n !== void 0 ? n : i.custom, e);
}
const La = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...rn
]), As = (e) => Array.isArray(e);
function X0(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Gt(n));
}
function Y0(e) {
  return As(e) ? e[e.length - 1] || 0 : e;
}
function Z0(e, t) {
  const n = Tn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = Y0(s[o]);
    X0(e, o, a);
  }
}
const Fe = (e) => !!(e && e.getVelocity);
function Q0(e) {
  return !!(Fe(e) && e.add);
}
function Ps(e, t) {
  const n = e.getValue("willChange");
  if (Q0(n))
    return n.add(t);
  if (!n && Ut.WillChange) {
    const i = new Ut.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Gi(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const J0 = "framerAppearId", Mf = "data-" + Gi(J0);
function Nf(e) {
  return e.props[Mf];
}
const ex = typeof window < "u";
function tx({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Sf(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? vf(s, l) : l;
  const c = s?.reduceMotion, d = s?.skipAnimations;
  i && (s = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], m = s?.path;
  m && m.animateVisualElement(e, a, s, n, f);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), y = a[p];
    if (y === void 0 || h && tx(h, p))
      continue;
    const w = {
      delay: n,
      ...Da(s || {}, p)
    };
    d && (w.skipAnimations = !0);
    const M = g.get();
    if (M !== void 0 && !g.isAnimating() && !Array.isArray(y) && y === M && !w.velocity) {
      ce.update(() => g.set(y));
      continue;
    }
    let v = !1;
    if (ex && window.MotionHandoffAnimation) {
      const P = Nf(e);
      if (P) {
        const C = window.MotionHandoffAnimation(P, p, ce);
        C !== null && (w.startTime = C, v = !0);
      }
    }
    Ps(e, p);
    const N = c ?? e.shouldReduceMotion;
    g.start(no(p, g, y, N && La.has(p) ? { type: !1 } : w, e, v));
    const T = g.animation;
    T && f.push(T);
  }
  if (o) {
    const p = () => ce.update(() => {
      o && Z0(e, o);
    });
    f.length ? Promise.all(f).then(p) : p();
  }
  return f;
}
function Es(e, t, n = {}) {
  const i = Tn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(Sf(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return nx(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function nx(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Es(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + wf(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function ix(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => Es(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Es(e, t, n);
  else {
    const r = typeof t == "function" ? Tn(e, t, n.custom) : t;
    i = Promise.all(Sf(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const rx = {
  test: (e) => e === "auto",
  parse: (e) => e
}, ox = (e) => (t) => t.test(e), sx = [ri, W, Vt, zt, Ng, Mg, rx], ql = (e) => sx.find(ox(e));
function ax(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ma(e) : !0;
}
const lx = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function cx(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !lx.has(s) && Eg(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = Ca(n, r));
}
class Tf extends Aa {
  constructor(t, n, i, r, s) {
    super(t, n, i, r, s, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, element: n, name: i } = this;
    if (!n || !n.current)
      return;
    super.readKeyframes();
    for (let d = 0; d < t.length; d++) {
      let f = t[d];
      if (typeof f == "string" && (f = f.trim(), ba(f))) {
        const h = kf(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !La.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = ql(r), a = ql(s), l = Pl(r), c = Pl(s);
    if (l !== c && Nn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (zl(o) && zl(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else Nn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || ax(t[r])) && i.push(r);
    i.length && cx(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return Nn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
    n[i] = this.measure(), r !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = r), this.removedTransforms?.length && this.removedTransforms.forEach(([s, o]) => {
      t.getValue(s).set(o);
    }), this.resolveNoneKeyframes();
  }
}
const Va = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Fa = [];
function ux(e) {
  dt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Cf(e), Fa.unshift(e);
}
function Cf(e) {
  En(Fa, e);
}
function dx(e) {
  return Fa.find((t) => t.test(e));
}
function Af(e, t, n = {}, i) {
  const r = [], { velocity: s } = n, o = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !s) {
      ce.update(() => d.set(c));
      continue;
    }
    d.start(no(l, d, c, o && La.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => ce.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function Pf(e, t, n, i, r) {
  return Af((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = fx(l) ?? e.read(t, s, l), dt(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Gt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function fx(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Jn(e) {
  return pa(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function oi(e) {
  return pa(e) && "ownerSVGElement" in e;
}
const qt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Ia(e, t, n) {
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
class hx {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = ce.render) {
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
    const s = () => i && this.schedule(i);
    n.get() !== void 0 && s();
    const o = n.on("change", s), a = () => {
      o(), i && !r && this.cancel(i), this.values.delete(t);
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
function Oa(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new hx(t);
    i.set(s, a);
    const l = [];
    for (const c in o) {
      const d = o[c], f = e(s, a, c, d);
      l.push(f);
    }
    return () => {
      for (const c of l)
        c();
    };
  }, n, {
    get: (s, o) => i.get(s)?.get(o),
    flush: (s) => i.get(s)?.flush(),
    state: (s) => i.get(s)
  });
}
const px = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Kl = {};
function mx(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Kl[o] || (Kl[o] = (px[o] || o) + "(")) + qt(a, ys[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + qt(r, ys.pathRotation) + ")"), t || "none";
}
const gx = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Co = (e, t) => qt(e.get(t)?.get(), Ft[t]), $a = (e, t, n, i) => {
  let r, s;
  if (Kt.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => rn.indexOf(a) - rn.indexOf(l)));
    }
    t.get("transform") || (!Jn(e) && !t.get("transformBox") && $a(e, t, "transformBox", new wi("fill-box")), t.set("transform", new wi("none"), () => {
      e.style.transform = mx(t);
    })), s = t.get("transform");
  } else gx.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new wi(""), () => {
    const o = Co(t, "originX") ?? "50%", a = Co(t, "originY") ?? "50%", l = Co(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : Pa(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = qt(i.get(), Ft[n]);
  };
  return t.set(n, i, r, s);
}, xx = (e) => Jn(e) || oi(e), Ef = (e, t) => {
  if (Kt.has(t))
    return df(e, t);
  const n = getComputedStyle(e), i = Pa(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, yx = /* @__PURE__ */ Oa($a, {
  test: xx,
  read: Ef
}), bx = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, wx = rn.length;
function vx(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < wx; o++) {
    const a = rn[o], l = e[a];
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
      const d = qt(l, Ft[a]);
      if (!c) {
        r = !1;
        const f = bx[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${qt(s, Ft.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function za(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Kt.has(l)) {
      o = !0;
      continue;
    } else if (Hd(l)) {
      r[l] = c;
      continue;
    } else {
      const d = qt(c, Ft[l]);
      l.startsWith("origin") ? (a = !0, s[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (o || n ? i.transform = vx(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = s;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const kx = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Mx = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Nx(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? kx : Mx;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const Ba = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Df(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (za(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const m of Ba)
    f[m] !== void 0 && (h[m] = f[m], delete f[m]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && Nx(f, r, s, o, !1);
}
function Sx(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Xl = (e, t, n, i, r = n) => {
  const s = Sx(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = Gi(r));
  const o = Ft[n] || Ft[r], a = s ? () => {
    e[r] = qt(i.get(), Ft[n]);
  } : () => {
    const l = qt(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Tx(e, t, n, i) {
  return ce.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new wi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Cx = (e, t, n, i) => n.startsWith("path") ? Tx(e, t, n, i) : n.startsWith("attr") ? Xl(e, t, n, i, Rf(n)) : (n in e.style ? $a : Xl)(e, t, n, i), Ax = (e, t) => Kt.has(t) ? Ft[t]?.default || 0 : Ba.includes(t) ? Ef(e, t) : (t = Rf(t), e.getAttribute(Gi(t)) ?? e.getAttribute(t) ?? void 0), Px = /* @__PURE__ */ Oa(Cx, {
  test: oi,
  read: Ax
});
function Rf(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Lf({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Ex({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function Dx(e, t) {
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
function Ao(e) {
  return e === void 0 || e === 1;
}
function Ds({ scale: e, scaleX: t, scaleY: n }) {
  return !Ao(e) || !Ao(t) || !Ao(n);
}
function xn(e) {
  return Ds(e) || Vf(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Vf(e) {
  return Yl(e.x) || Yl(e.y);
}
function Yl(e) {
  return e && e !== "0%";
}
function Ir(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Zl(e, t, n, i, r) {
  return r !== void 0 && (e = Ir(e, r, i)), Ir(e, n, i) + t;
}
function Rs(e, t = 0, n = 1, i, r) {
  e.min = Zl(e.min, t, n, i, r), e.max = Zl(e.max, t, n, i, r);
}
function Ff(e, { x: t, y: n }) {
  Rs(e.x, t.translate, t.scale, t.originPoint), Rs(e.y, n.translate, n.scale, n.originPoint);
}
const Ql = 0.999999999999, Jl = 1.0000000000001;
function Rx(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (Lt(e.x, -s.scroll.offset.x), Lt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, Ff(e, o)), i && xn(s.latestValues) && vr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < Jl && t.x > Ql && (t.x = 1), t.y < Jl && t.y > Ql && (t.y = 1);
}
function Lt(e, t) {
  e.min += t, e.max += t;
}
function ec(e, t, n, i, r = 0.5) {
  const s = de(e.min, e.max, r);
  Rs(e, t, n, s, i);
}
function tc(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function vr(e, t, n) {
  const i = n ?? e;
  ec(e.x, tc(t.x, i.x), t.scaleX, t.scale, t.originX), ec(e.y, tc(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function ja(e, t) {
  return Lf(Dx(e.getBoundingClientRect(), t));
}
function Lx(e, t, n) {
  const i = ja(e, n), { scroll: r } = t;
  return r && (Lt(i.x, r.offset.x), Lt(i.y, r.offset.y)), i;
}
const Vx = {}, Fx = (e) => oi(e) ? Px : yx;
class Ix {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Tf;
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
    return ja(this.current);
  }
  getProps() {
    return Vx;
  }
}
function Ox(e, t, n, i) {
  if (i)
    return Af((s) => i.getValue(s, null), t, n, i);
  const r = Fx(e);
  return Pf(r, e, t, n, new Ix(r, e));
}
const $x = /* @__PURE__ */ Oa((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => pa(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: _a } = /* @__PURE__ */ Wd(queueMicrotask, !1), vt = {
  x: !1,
  y: !1
};
function If() {
  return vt.x || vt.y;
}
function zx(e) {
  return e === "x" || e === "y" ? vt[e] ? null : (vt[e] = !0, () => {
    vt[e] = !1;
  }) : vt.x || vt.y ? null : (vt.x = vt.y = !0, () => {
    vt.x = vt.y = !1;
  });
}
function Of(e, t) {
  const n = Ia(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Bx(e) {
  return !(e.pointerType === "touch" || If());
}
function jx(e, t, n = {}) {
  const [i, r, s] = Of(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const d = () => {
      o.removeEventListener("pointerleave", p);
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
    }, g = (y) => {
      if (!Bx(y))
        return;
      l = !1;
      const w = t(o, y);
      typeof w == "function" && (c = w, o.addEventListener("pointerleave", p, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", m, r);
  }), s;
}
const $f = (e, t) => t ? e === t ? !0 : $f(e, t.parentElement) : !1, Wa = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, _x = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Wx(e) {
  return _x.has(e.tagName) || e.isContentEditable === !0;
}
const Ux = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Hx(e) {
  return Ux.has(e.tagName) || e.isContentEditable === !0;
}
const kr = /* @__PURE__ */ new WeakSet();
function nc(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Po(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Gx = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = nc(() => {
    if (kr.has(n))
      return;
    Po(n, "down");
    const r = nc(() => {
      Po(n, "up");
    }), s = () => Po(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function ic(e) {
  return Wa(e) && !If();
}
const rc = /* @__PURE__ */ new WeakSet();
function qx(e, t, n = {}) {
  const [i, r, s] = Of(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!ic(a) || rc.has(a))
      return;
    kr.add(l), n.stopPropagation && rc.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (p, g) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", m, d), kr.has(l) && kr.delete(l), ic(p) && typeof c == "function" && c(p, { success: g });
    }, h = (p) => {
      f(p, l === window || l === document || n.useGlobalTarget || $f(l, p.target));
    }, m = (p) => {
      f(p, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", m, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), Jn(a) && (a.addEventListener("focus", (c) => Gx(c, r)), !Wx(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const Mr = /* @__PURE__ */ new WeakMap();
let Nr;
const zf = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : oi(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Kx = /* @__PURE__ */ zf("inline", "width", "offsetWidth"), Xx = /* @__PURE__ */ zf("block", "height", "offsetHeight");
function Yx({ target: e, borderBoxSize: t }) {
  Mr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Kx(e, t);
      },
      get height() {
        return Xx(e, t);
      }
    });
  });
}
function Zx(e) {
  e.forEach(Yx);
}
function Qx() {
  typeof ResizeObserver > "u" || (Nr = new ResizeObserver(Zx));
}
function Jx(e, t) {
  Nr || Qx();
  const n = Ia(e);
  return n.forEach((i) => {
    let r = Mr.get(i);
    r || (r = /* @__PURE__ */ new Set(), Mr.set(i, r)), r.add(t), Nr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Mr.get(i);
      r?.delete(t), r?.size || Nr?.unobserve(i);
    });
  };
}
const Sr = /* @__PURE__ */ new Set();
let Kn;
function e1() {
  Kn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Sr.forEach((t) => t(e));
  }, window.addEventListener("resize", Kn);
}
function t1(e) {
  return Sr.add(e), Kn || e1(), () => {
    Sr.delete(e), !Sr.size && typeof Kn == "function" && (window.removeEventListener("resize", Kn), Kn = void 0);
  };
}
function oc(e, t) {
  return typeof e == "function" ? t1(e) : Jx(e, t);
}
function n1(e) {
  return oi(e) && e.tagName === "svg";
}
function i1(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = rf(r, s, o);
  return t ? a(i) : a;
}
const sc = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Xn = () => ({
  x: sc(),
  y: sc()
}), ac = () => ({ min: 0, max: 0 }), De = () => ({
  x: ac(),
  y: ac()
}), Bf = /* @__PURE__ */ new WeakMap();
function io(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Ei(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Ua = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Or = ["initial", ...Ua];
function ro(e) {
  if (io(e.animate))
    return !0;
  for (let t = 0; t < Or.length; t++)
    if (Ei(e[Or[t]]))
      return !0;
  return !1;
}
function jf(e) {
  return !!(ro(e) || e.variants);
}
function r1(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Fe(r))
      e.addValue(i, r);
    else if (Fe(s))
      e.addValue(i, Gt(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, Gt(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const $r = { current: null }, Ha = { current: !1 }, o1 = typeof window < "u";
function _f() {
  if (Ha.current = !0, !!o1)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => $r.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      $r.current = !1;
}
const lc = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let zr = {};
function Wf(e) {
  zr = e;
}
function s1() {
  return zr;
}
class a1 {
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
  constructor({ parent: t, props: n, presenceContext: i, reducedMotionConfig: r, skipAnimations: s, blockInitialAnimation: o, visualState: a }, l = {}) {
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Aa, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = _e.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, ce.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = ro(n), this.isVariantNode = jf(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const m in h) {
      const p = h[m];
      c[m] !== void 0 && Fe(p) && p.set(c[m]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Bf.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Ha.current || _f(), this.shouldReduceMotion = $r.current), process.env.NODE_ENV !== "production" && eo(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Ht(this.notifyUpdate), Ht(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Cs.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new yf({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ it(d)
      }), h = o(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = Kt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (o) => {
      this.latestValues[t] = o, this.props.onUpdate && ce.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
    });
    let s;
    typeof window < "u" && window.MotionCheckAppearSync && (s = window.MotionCheckAppearSync(this, t, n)), this.valueSubscriptions.set(t, () => {
      r(), s && s();
    });
  }
  sortNodePosition(t) {
    return !this.current || !this.sortInstanceNodePosition || this.type !== t.type ? 0 : this.sortInstanceNodePosition(this.current, t.current);
  }
  updateFeatures() {
    let t = "animation";
    for (t in zr) {
      const n = zr[t];
      if (!n)
        continue;
      const { isEnabled: i, Feature: r } = n;
      if (!this.features[t] && r && i(this.props) && (this.features[t] = new r(this)), this.features[t]) {
        const s = this.features[t];
        s.isMounted ? s.update() : (s.mount(), s.isMounted = !0);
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : De();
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
    for (let i = 0; i < lc.length; i++) {
      const r = lc[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = r1(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Gt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (ha(i) || ma(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !ut.test(i) && ut.test(n) && (i = Ca(t, n))
    ), this.setBaseTarget(t, Fe(i) ? i.get() : i)), Fe(i) ? i.get() : i;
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
      const s = Ra(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Fe(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Rr()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    _a.render(this.render);
  }
}
class Uf extends a1 {
  constructor() {
    super(...arguments), this.KeyframeResolver = Tf;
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
    Fe(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class sn {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Hf(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function cc(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const fi = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (W.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = cc(e, t.target.x), i = cc(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, l1 = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = ut.parse(e);
    if (r.length > 5)
      return i;
    const s = ut.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = de(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, Ls = {
  borderRadius: {
    ...fi,
    applyTo: [...Va]
  },
  borderTopLeftRadius: fi,
  borderTopRightRadius: fi,
  borderBottomLeftRadius: fi,
  borderBottomRightRadius: fi,
  boxShadow: l1
};
function Gf(e, { layout: t, layoutId: n }) {
  return Kt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Ls[e] || e === "opacity");
}
function Ga(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Fe(i[o]) || r && Fe(r[o]) || Gf(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function c1(e) {
  return window.getComputedStyle(e);
}
class u1 extends Uf {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Hf;
  }
  mount(t) {
    dt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Kt.has(n))
      return this.projection?.isProjecting ? vs(n) : df(t, n);
    {
      const i = c1(t), r = (Hd(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return ja(t, n);
  }
  build(t, n, i) {
    za(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Ga(t, n, i);
  }
}
const qf = /* @__PURE__ */ new Set([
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
]), Kf = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function d1(e, t, n, i) {
  Hf(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(qf.has(r) ? r : Gi(r), t.attrs[r]);
}
function Xf(e, t, n) {
  const i = Ga(e, t, n);
  for (const r in e)
    if (Fe(e[r]) || Fe(t[r])) {
      const s = rn.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class f1 extends Uf {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = De;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Kt.has(n)) {
      const i = uf(n);
      return i && i.default || 0;
    }
    if (Ba.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = qf.has(n) ? n : Gi(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Xf(t, n, i);
  }
  build(t, n, i) {
    Df(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    d1(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Kf(t.tagName), super.mount(t);
  }
}
const h1 = Or.length;
function Yf(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Yf(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < h1; n++) {
    const i = Or[n], r = e.props[i];
    (Ei(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Zf(e, t) {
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
const p1 = [...Ua].reverse(), m1 = Ua.length;
function g1(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => ix(e, n, i)));
}
function x1(e) {
  let t = g1(e), n = uc(), i = !0, r = !1;
  const s = (c) => (d, f) => {
    const h = Tn(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: m, transitionEnd: p, ...g } = h;
      d = { ...d, ...g, ...p };
    }
    return d;
  };
  function o(c) {
    t = c(e);
  }
  function a(c) {
    const { props: d } = e, f = Yf(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let w = 0; w < m1; w++) {
      const M = p1[w], v = n[M], N = d[M] !== void 0 ? d[M] : f[M], T = Ei(N), P = M === c ? v.isActive : null;
      P === !1 && (g = w);
      let C = N === f[M] && N !== d[M] && T;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), v.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !N && !v.prevProp || // Or if the prop doesn't define an animation
      io(N) || typeof N == "boolean")
        continue;
      if (M === "exit" && v.isActive && P !== !0) {
        v.prevResolvedValues && (p = {
          ...p,
          ...v.prevResolvedValues
        });
        continue;
      }
      const S = y1(v.prevProp, N);
      let E = S || // If we're making this variant active, we want to always make it active
      M === c && v.isActive && !C && T || // If we removed a higher-priority variant (i is in reverse order)
      w > g && T, k = !1;
      const z = Array.isArray(N) ? N : [N];
      let H = z.reduce(s(M), {});
      P === !1 && (H = {});
      const { prevResolvedValues: B = {} } = v, oe = {
        ...B,
        ...H
      }, j = (G) => {
        E = !0, m.has(G) && (k = !0, m.delete(G)), v.needsAnimating[G] = !0;
        const V = e.getValue(G);
        V && (V.liveStyle = !1);
      };
      for (const G in oe) {
        const V = H[G], Z = B[G];
        if (p.hasOwnProperty(G))
          continue;
        let se = !1;
        As(V) && As(Z) ? se = !Zf(V, Z) || S : se = V !== Z, se ? V != null ? j(G) : m.add(G) : V !== void 0 && m.has(G) ? j(G) : v.protectedKeys[G] = !0;
      }
      v.prevProp = N, v.prevResolvedValues = H, v.isActive && (p = { ...p, ...H }), (i || r) && e.blockInitialAnimation && (E = !1);
      const ie = C && S;
      E && (!ie || k) && h.push(...z.map((G) => {
        const V = { type: M };
        if (typeof G == "string" && (i || r) && !ie && e.manuallyAnimateOnMount && e.parent) {
          const { parent: Z } = e, se = Tn(Z, G);
          if (Z.enteringChildren && se) {
            const { delayChildren: pe } = se.transition || {};
            V.delay = wf(Z.enteringChildren, e, pe);
          }
        }
        return {
          animation: G,
          options: V
        };
      }));
    }
    if (m.size) {
      const w = {};
      if (typeof d.initial != "boolean") {
        const M = Tn(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        M && M.transition && (w.transition = M.transition);
      }
      m.forEach((M) => {
        const v = e.getBaseTarget(M), N = e.getValue(M);
        N && (N.liveStyle = !0), w[M] = v ?? null;
      }), h.push({ animation: w });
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
    setAnimateFunction: o,
    getState: () => n,
    reset: () => {
      n = uc(), r = !0;
    }
  };
}
function y1(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Zf(t, e) : !1;
}
function fn(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function uc() {
  return {
    animate: fn(!0),
    whileInView: fn(),
    whileHover: fn(),
    whileTap: fn(),
    whileDrag: fn(),
    whileFocus: fn(),
    exit: fn()
  };
}
function Vs(e, t) {
  e.min = t.min, e.max = t.max;
}
function wt(e, t) {
  Vs(e.x, t.x), Vs(e.y, t.y);
}
function dc(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Qf = 1e-4, b1 = 1 - Qf, w1 = 1 + Qf, Jf = 0.01, v1 = 0 - Jf, k1 = 0 + Jf;
function Ye(e) {
  return e.max - e.min;
}
function M1(e, t, n) {
  return Math.abs(e - t) <= n;
}
function fc(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = de(t.min, t.max, e.origin), e.scale = Ye(n) / Ye(t), e.translate = de(n.min, n.max, e.origin) - e.originPoint, (e.scale >= b1 && e.scale <= w1 || isNaN(e.scale)) && (e.scale = 1), (e.translate >= v1 && e.translate <= k1 || isNaN(e.translate)) && (e.translate = 0);
}
function vi(e, t, n, i) {
  fc(e.x, t.x, n.x, i ? i.originX : void 0), fc(e.y, t.y, n.y, i ? i.originY : void 0);
}
function hc(e, t, n, i = 0) {
  const r = i ? de(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Ye(t);
}
function N1(e, t, n, i) {
  hc(e.x, t.x, n.x, i?.x), hc(e.y, t.y, n.y, i?.y);
}
function pc(e, t, n, i = 0) {
  const r = i ? de(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Ye(t);
}
function Br(e, t, n, i) {
  pc(e.x, t.x, n.x, i?.x), pc(e.y, t.y, n.y, i?.y);
}
function mc(e, t, n, i, r) {
  return e -= t, e = Ir(e, 1 / n, i), r !== void 0 && (e = Ir(e, 1 / r, i)), e;
}
function S1(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (Vt.test(t) && (t = parseFloat(t), t = de(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = de(s.min, s.max, i);
  e === s && (a -= t), e.min = mc(e.min, t, n, a, r), e.max = mc(e.max, t, n, a, r);
}
function gc(e, t, [n, i, r], s, o) {
  S1(e, t[n], t[i], t[r], t.scale, s, o);
}
const T1 = ["x", "scaleX", "originX"], C1 = ["y", "scaleY", "originY"];
function xc(e, t, n, i) {
  gc(e.x, t, T1, n ? n.x : void 0, i ? i.x : void 0), gc(e.y, t, C1, n ? n.y : void 0, i ? i.y : void 0);
}
function yc(e) {
  return e.translate === 0 && e.scale === 1;
}
function eh(e) {
  return yc(e.x) && yc(e.y);
}
function bc(e, t) {
  return e.min === t.min && e.max === t.max;
}
function A1(e, t) {
  return bc(e.x, t.x) && bc(e.y, t.y);
}
function wc(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function th(e, t) {
  return wc(e.x, t.x) && wc(e.y, t.y);
}
function vc(e) {
  return Ye(e.x) / Ye(e.y);
}
function kc(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Rt(e) {
  return [e("x"), e("y")];
}
function P1(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: m, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const E1 = Va.length, Mc = (e) => typeof e == "string" ? parseFloat(e) : e, Nc = (e) => typeof e == "number" || W.test(e);
function D1(e, t, n, i, r, s) {
  r ? (e.opacity = de(0, n.opacity ?? 1, R1(i)), e.opacityExit = de(t.opacity ?? 1, 0, L1(i))) : s && (e.opacity = de(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < E1; o++) {
    const a = Va[o];
    let l = Sc(t, a), c = Sc(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Nc(l) === Nc(c) ? (e[a] = Math.max(de(Mc(l), Mc(c), i), 0), (Vt.test(c) || Vt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = de(t.rotate || 0, n.rotate || 0, i));
}
function Sc(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const R1 = /* @__PURE__ */ nh(0, 0.5, Od), L1 = /* @__PURE__ */ nh(0.5, 0.95, St);
function nh(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ ti(e, t, i));
}
function ih(e, t, n) {
  const i = Fe(e) ? e : Gt(e);
  return i.start(no("", i, t, n)), i.animation;
}
function Di(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const V1 = (e, t) => e.depth - t.depth;
class F1 {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    fa(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    En(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(V1), this.isDirty = !1, this.children.forEach(t);
  }
}
function I1(e, t) {
  const n = _e.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (Ht(i), e(s - t));
  };
  return ce.setup(i, !0), () => Ht(i);
}
function Tr(e) {
  return Fe(e) ? e.get() : e;
}
class O1 {
  constructor() {
    this.members = [];
  }
  add(t) {
    fa(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (En(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (En(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
      const { layoutDependency: r } = i.options, { layoutDependency: s } = t.options;
      (r === void 0 || r !== s) && (t.resumeFrom = i, n && (i.preserveOpacity = !0), i.snapshot && (t.snapshot = i.snapshot, t.snapshot.latestValues = i.animationValues || i.latestValues), t.root?.isUpdating && (t.isLayoutDirty = !0)), t.options.crossfade === !1 && i.hide();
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
const Cr = {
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
}, Eo = ["", "X", "Y", "Z"], $1 = 1e3;
let z1 = 0;
function Do(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function rh(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Nf(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ce, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && rh(i);
}
function oh({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = z1++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(_1), this.nodes.forEach(K1), this.nodes.forEach(X1), this.nodes.forEach(W1);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new F1());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new Rr()), this.eventHandlers.get(o).add(a);
    }
    notifyListeners(o, ...a) {
      const l = this.eventHandlers.get(o);
      l && l.notify(...a);
    }
    hasListeners(o) {
      return this.eventHandlers.has(o);
    }
    /**
     * Lifecycles
     */
    mount(o) {
      if (this.instance)
        return;
      this.isSVG = oi(o) && !n1(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ce.read(() => {
          f = window.innerWidth;
        }), e(o, () => {
          const m = window.innerWidth;
          m !== f && (f = m, this.root.updateBlockedByResize = !0, d && d(), d = I1(h, 250), Cr.hasAnimatedSinceResize && (Cr.hasAnimatedSinceResize = !1, this.nodes.forEach(Ac)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || ey, { onLayoutAnimationStart: g, onLayoutAnimationComplete: y } = c.getProps(), w = !this.targetLayout || !th(this.targetLayout, m), M = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || M || f && (w || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...Da(p, "layout"),
            onPlay: g,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(d, M, v.path);
        } else
          f || Ac(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Ht(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Y1), this.animationId++);
    }
    getTransformTemplate() {
      const { visualElement: o } = this.options;
      return o && o.getProps().transformTemplate;
    }
    willUpdate(o = !0) {
      if (this.root.hasTreeAnimated = !0, this.root.isUpdateBlocked()) {
        this.options.onExitComplete && this.options.onExitComplete();
        return;
      }
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && rh(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
      this.prevTransformTemplateValue = c ? c(this.latestValues, "") : void 0, this.updateSnapshot(), o && this.notifyListeners("willUpdate");
    }
    update() {
      if (this.updateScheduled = !1, this.isUpdateBlocked()) {
        const l = this.updateBlockedByResize;
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(H1), this.nodes.forEach(Tc);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Cc);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(G1), this.nodes.forEach(q1), this.nodes.forEach(B1), this.nodes.forEach(j1)) : this.nodes.forEach(Cc), this.clearAllSnapshots();
      const a = _e.now();
      Re.delta = Ct(0, 1e3 / 60, a - Re.timestamp), Re.timestamp = a, Re.isProcessing = !0, vo.update.process(Re), vo.preRender.process(Re), vo.render.process(Re), Re.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, _a.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(U1), this.sharedNodes.forEach(Z1);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, ce.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      ce.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Ye(this.snapshot.measuredBox.x) && !Ye(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const o = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = De()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
      const { visualElement: a } = this.options;
      a && a.notify("LayoutMeasure", this.layout.layoutBox, o ? o.layoutBox : void 0);
    }
    updateScroll(o = "measure") {
      let a = !!(this.options.layoutScroll && this.instance);
      if (this.scroll && this.scroll.animationId === this.root.animationId && this.scroll.phase === o && (a = !1), a && this.instance) {
        const l = i(this.instance);
        this.scroll = {
          animationId: this.root.animationId,
          phase: o,
          isRoot: l,
          offset: n(this.instance),
          wasRoot: this.scroll ? this.scroll.isRoot : l
        };
      }
    }
    resetTransform() {
      if (!r)
        return;
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !eh(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || xn(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), ty(l), {
        animationId: this.root.animationId,
        measuredBox: a,
        layoutBox: l,
        latestValues: {},
        source: this.id
      };
    }
    measurePageBox() {
      const { visualElement: o } = this.options;
      if (!o)
        return De();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(ny))) {
        const { scroll: c } = this.root;
        c && (Lt(a.x, c.offset.x), Lt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = De();
      if (wt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && wt(a, o), Lt(a.x, d.offset.x), Lt(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || De();
      wt(c, o);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (Lt(c.x, -f.scroll.offset.x), Lt(c.y, -f.scroll.offset.y)), xn(f.latestValues) && vr(c, f.latestValues, f.layout?.layoutBox);
      }
      return xn(this.latestValues) && vr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = De();
      wt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!xn(c.latestValues))
          continue;
        let d;
        c.instance && (Ds(c.latestValues) && c.updateSnapshot(), d = De(), wt(d, c.measurePageBox())), xc(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return xn(this.latestValues) && xc(a, this.latestValues), a;
    }
    setTargetDelta(o) {
      this.targetDelta = o, this.root.scheduleUpdateProjection(), this.isProjectionDirty = !0;
    }
    setOptions(o) {
      this.options = {
        ...this.options,
        ...o,
        crossfade: o.crossfade !== void 0 ? o.crossfade : !0
      };
    }
    clearMeasurements() {
      this.scroll = void 0, this.layout = void 0, this.snapshot = void 0, this.prevTransformTemplateValue = void 0, this.targetDelta = void 0, this.target = void 0, this.isLayoutDirty = !1;
    }
    forceRelativeParentToResolveTarget() {
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Re.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(o = !1) {
      const a = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = a.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = a.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = a.isSharedProjectionDirty);
      const l = !!this.resumingFrom || this !== a;
      if (!(o || l && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
        return;
      const { layout: d, layoutId: f } = this.options;
      if (!this.layout || !(d || f))
        return;
      this.resolvedRelativeTargetAt = Re.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = De(), this.targetWithTransforms = De()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), N1(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : wt(this.target, this.layout.layoutBox), Ff(this.target, this.targetDelta)) : wt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Ds(this.parent.latestValues) || Vf(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = De(), this.relativeTargetOrigin = De(), Br(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), wt(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const o = this.getLead(), a = !!this.resumingFrom || this !== o;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Re.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      wt(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      Rx(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = De());
      const { target: m } = o;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (dc(this.prevProjectionDelta.x, this.projectionDelta.x), dc(this.prevProjectionDelta.y, this.projectionDelta.y)), vi(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !kc(this.projectionDelta.x, this.prevProjectionDelta.x) || !kc(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
    }
    hide() {
      this.isVisible = !1;
    }
    show() {
      this.isVisible = !0;
    }
    scheduleRender(o = !0) {
      if (this.options.visualElement?.scheduleRender(), o) {
        const a = this.getStack();
        a && a.scheduleRender();
      }
      this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
    }
    createProjectionDeltas() {
      this.prevProjectionDelta = Xn(), this.projectionDelta = Xn(), this.projectionDeltaWithTransform = Xn();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = Xn();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const m = De(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, y = p !== g, w = this.getStack(), M = !w || w.members.length <= 1, v = !!(y && !M && this.options.crossfade === !0 && !this.path.some(J1));
      this.animationProgress = 0;
      let N;
      const T = l?.interpolateProjection(o);
      this.mixTargetDelta = (P) => {
        const C = P / 1e3, S = T?.(C);
        S ? (h.x.translate = S.x, h.x.scale = de(o.x.scale, 1, C), h.x.origin = o.x.origin, h.x.originPoint = o.x.originPoint, h.y.translate = S.y, h.y.scale = de(o.y.scale, 1, C), h.y.origin = o.y.origin, h.y.originPoint = o.y.originPoint) : (Pc(h.x, o.x, C), Pc(h.y, o.y, C)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Br(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Q1(this.relativeTarget, this.relativeTargetOrigin, m, C), N && A1(this.relativeTarget, N) && (this.isProjectionDirty = !1), N || (N = De()), wt(N, this.relativeTarget)), y && (this.animationValues = f, D1(f, d, this.latestValues, C, v, M)), S && S.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = S.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Ht(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ce.update(() => {
        Cr.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Gt(0)), this.motionValue.jump(0, !1), this.currentAnimation = ih(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), r0(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta($1), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: d } = o;
      if (!(!a || !d || !l)) {
        if (this !== o && this.layout && l && sh(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || De();
          const f = Ye(this.layout.layoutBox.x);
          d.x.min = o.target.x.min, d.x.max = d.x.min + f;
          const h = Ye(this.layout.layoutBox.y);
          d.y.min = o.target.y.min, d.y.max = d.y.min + h;
        }
        wt(a, d), vr(a, c), vi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new O1()), this.sharedNodes.get(o).add(a);
      const c = a.options.initialPromotionConfig;
      a.promote({
        transition: c ? c.transition : void 0,
        preserveFollowOpacity: c && c.shouldPreserveFollowOpacity ? c.shouldPreserveFollowOpacity(a) : void 0
      });
    }
    isLead() {
      const o = this.getStack();
      return o ? o.lead === this : !0;
    }
    getLead() {
      const { layoutId: o } = this.options;
      return o ? this.getStack()?.lead || this : this;
    }
    getPrevLead() {
      const { layoutId: o } = this.options;
      return o ? this.getStack()?.prevLead : void 0;
    }
    getStack() {
      const { layoutId: o } = this.options;
      if (o)
        return this.root.sharedNodes.get(o);
    }
    promote({ needsReset: o, transition: a, preserveFollowOpacity: l } = {}) {
      const c = this.getStack();
      c && c.promote(this, l), o && (this.projectionDelta = void 0, this.needsReset = !0), a && this.setOptions({ transition: a });
    }
    relegate() {
      const o = this.getStack();
      return o ? o.relegate(this) : !1;
    }
    resetSkewAndRotation() {
      const { visualElement: o } = this.options;
      if (!o)
        return;
      let a = !1;
      const { latestValues: l } = o;
      if ((l.z || l.rotate || l.rotateX || l.rotateY || l.rotateZ || l.skewX || l.skewY) && (a = !0), !a)
        return;
      const c = {};
      l.z && Do("z", o, c, this.animationValues);
      for (let d = 0; d < Eo.length; d++)
        Do(`rotate${Eo[d]}`, o, c, this.animationValues), Do(`skew${Eo[d]}`, o, c, this.animationValues);
      o.render();
      for (const d in c)
        o.setStaticValue(d, c[d]), this.animationValues && (this.animationValues[d] = c[d]);
      o.scheduleRender();
    }
    applyProjectionStyles(o, a) {
      if (!this.instance || this.isSVG)
        return;
      if (!this.isVisible) {
        o.visibility = "hidden";
        return;
      }
      const l = this.getTransformTemplate();
      if (this.needsReset) {
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = Tr(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = Tr(a?.pointerEvents) || ""), this.hasProjected && !xn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = P1(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), o.transform = f;
      const { x: h, y: m } = this.projectionDelta;
      o.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : o.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const p in Ls) {
        if (d[p] === void 0)
          continue;
        const { correct: g, applyTo: y, isCSSVariable: w } = Ls[p], M = f === "none" ? d[p] : g(d[p], c);
        if (y) {
          const v = y.length;
          for (let N = 0; N < v; N++)
            o[y[N]] = M;
        } else
          w ? this.options.visualElement.renderState.vars[p] = M : o[p] = M;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? Tr(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(Tc), this.root.sharedNodes.clear();
    }
  };
}
function B1(e) {
  e.updateLayout();
}
function j1(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      Rt((d) => {
        const f = s ? t.measuredBox[d] : t.layoutBox[d], h = Ye(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Vs(s ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else sh(r, t.layoutBox, n) && Rt((d) => {
      const f = s ? t.measuredBox[d] : t.layoutBox[d], h = Ye(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const o = Xn();
    vi(o, n, t.layoutBox);
    const a = Xn();
    s ? vi(a, e.applyTransform(i, !0), t.measuredBox) : vi(a, n, t.layoutBox);
    const l = !eh(o);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const m = e.options.layoutAnchor || void 0, p = De();
          Br(p, t.layoutBox, f.layoutBox, m);
          const g = De();
          Br(g, n, h.layoutBox, m), th(p, g) || (c = !0), d.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = d);
        }
      }
    }
    e.notifyListeners("didUpdate", {
      layout: n,
      snapshot: t,
      delta: a,
      layoutDelta: o,
      hasLayoutChanged: l,
      hasRelativeLayoutChanged: c
    });
  } else if (e.isLead()) {
    const { onExitComplete: n } = e.options;
    n && n();
  }
  e.options.transition = void 0;
}
function _1(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function W1(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function U1(e) {
  e.clearSnapshot();
}
function Tc(e) {
  e.clearMeasurements();
}
function H1(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Cc(e) {
  e.isLayoutDirty = !1;
}
function G1(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function q1(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Ac(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function K1(e) {
  e.resolveTargetDelta();
}
function X1(e) {
  e.calcProjection();
}
function Y1(e) {
  e.resetSkewAndRotation();
}
function Z1(e) {
  e.removeLeadSnapshot();
}
function Pc(e, t, n) {
  e.translate = de(t.translate, 0, n), e.scale = de(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Ec(e, t, n, i) {
  e.min = de(t.min, n.min, i), e.max = de(t.max, n.max, i);
}
function Q1(e, t, n, i) {
  Ec(e.x, t.x, n.x, i), Ec(e.y, t.y, n.y, i);
}
function J1(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const ey = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Dc = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Rc = Dc("applewebkit/") && !Dc("chrome/") ? Math.round : St;
function Lc(e) {
  e.min = Rc(e.min), e.max = Rc(e.max);
}
function ty(e) {
  Lc(e.x), Lc(e.y);
}
function sh(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !M1(vc(t), vc(n), 0.2);
}
function ny(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const iy = oh({
  attachResizeListener: (e, t) => Di(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Ro = {
  current: void 0
}, ah = oh({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Ro.current) {
      const e = new iy({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Ro.current = e;
    }
    return Ro.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), oo = Rn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Vc(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function ry(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = Vc(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : Vc(e[r], null);
        }
      };
  };
}
function oy(...e) {
  return Qr.useCallback(ry(...e), e);
}
class sy extends Qr.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Jn(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Jn(i) && i.offsetWidth || 0, s = Jn(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
      a.height = parseFloat(o.height), a.width = parseFloat(o.width), a.top = n.offsetTop, a.left = n.offsetLeft, a.right = r - a.width - a.left, a.bottom = s - a.height - a.top, a.direction = o.direction;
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
function ay({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = ft(), a = I(null), l = I({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Ve(oo), d = s !== !1 ? e.props?.ref ?? e?.ref : void 0, f = oy(a, d);
  return na(() => {
    const { width: h, height: m, top: p, left: g, right: y, bottom: w, direction: M } = l.current;
    if (t || s === !1 || !a.current || !h || !m)
      return;
    const v = M === "rtl", N = n === "left" ? v ? `right: ${y}` : `left: ${g}` : v ? `left: ${g}` : `right: ${y}`, T = i === "bottom" ? `bottom: ${w}` : `top: ${p}`;
    a.current.dataset.motionPopId = o;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${N}px !important;
            ${T}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(P) && C.removeChild(P);
    };
  }, [t]), u(sy, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : Qr.cloneElement(e, { ref: f }) });
}
const ly = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const d = ji(cy), f = ft(), h = I(n), m = I(i);
  Ti(() => {
    h.current = n, m.current = i;
  });
  let p = !0, g = Ee(() => (p = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (y) => {
      d.set(y, !0);
      for (const w of d.values())
        if (!w)
          return;
      i && i();
    },
    register: (y) => (d.set(y, !1), () => {
      d.delete(y), !h.current && !d.size && m.current?.();
    })
  }), [n, d, i]);
  return s && p && (g = { ...g }), Ee(() => {
    d.forEach((y, w) => d.set(w, !1));
  }, [n]), Qr.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(ay, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(_i.Provider, { value: g, children: e });
};
function cy() {
  return /* @__PURE__ */ new Map();
}
function lh(e = !0) {
  const t = Ve(_i);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = ft();
  _(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = Se(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function uy() {
  return dy(Ve(_i));
}
function dy(e) {
  return e === null ? !0 : e.isPresent;
}
const cr = (e) => e.key || "";
function Fc(e) {
  const t = [];
  return dm.forEach(e, (n) => {
    fm(n) && t.push(n);
  }), t;
}
const ze = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = lh(o), h = Ee(() => Fc(e), [e]), m = o && !d ? [] : h.map(cr), p = I(!0), g = I(h), y = ji(() => /* @__PURE__ */ new Map()), w = I(/* @__PURE__ */ new Set()), [M, v] = O(h), [N, T] = O(h);
  Ti(() => {
    o && !d && !N.length && f?.();
  }, [d, o, N.length, f]), Ti(() => {
    p.current = !1, g.current = h;
    for (let S = 0; S < N.length; S++) {
      const E = cr(N[S]);
      m.includes(E) ? (y.delete(E), w.current.delete(E)) : y.get(E) !== !0 && y.set(E, !1);
    }
  }, [N, m.length, m.join("-")]);
  const P = [];
  if (h !== M) {
    let S = [...h], E = 0;
    for (const k of N) {
      const z = m.indexOf(cr(k));
      z === -1 ? (S.splice(E++, 0, k), P.push(k)) : E = z + P.length + 1;
    }
    return s === "wait" && P.length && (S = P), T(Fc(S)), v(h), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && N.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Ve(da);
  return u(X, { children: N.map((S) => {
    const E = cr(S), k = o && !d ? !1 : h === N || m.includes(E), z = () => {
      if (w.current.has(E))
        return;
      if (y.has(E))
        w.current.add(E), y.set(E, !0);
      else
        return;
      let H = !0;
      y.forEach((B) => {
        B || (H = !1);
      }), H && (C?.(), T(g.current), o && f?.(), i && i());
    };
    return u(ly, { isPresent: k, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: k ? void 0 : z, anchorX: a, anchorY: l, children: S }, E);
  }) });
}, ch = Rn({ strict: !1 }), Ic = {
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
let Oc = !1;
function fy() {
  if (Oc)
    return;
  const e = {};
  for (const t in Ic)
    e[t] = {
      isEnabled: (n) => Ic[t].some((i) => !!n[i])
    };
  Wf(e), Oc = !0;
}
function uh() {
  return fy(), s1();
}
function hy(e) {
  const t = uh();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Wf(t);
}
const so = /* @__PURE__ */ Rn({});
function py(e, t) {
  if (ro(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Ei(n) ? n : void 0,
      animate: Ei(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function my(e) {
  const { initial: t, animate: n } = py(e, Ve(so));
  return Ee(() => ({ initial: t, animate: n }), [$c(t), $c(n)]);
}
function $c(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const qa = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function dh(e, t, n) {
  for (const i in t)
    !Fe(t[i]) && !Gf(i, n) && (e[i] = t[i]);
}
function gy({ transformTemplate: e }, t) {
  return Ee(() => {
    const n = qa();
    return za(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function xy(e, t) {
  const n = e.style || {}, i = {};
  return dh(i, n, e), Object.assign(i, gy(e, t)), i;
}
function yy(e, t) {
  const n = {}, i = xy(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const fh = () => ({
  ...qa(),
  attrs: {}
});
function by(e, t, n, i) {
  const r = Ee(() => {
    const s = fh();
    return Df(s, t, Kf(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    dh(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const wy = /* @__PURE__ */ new Set([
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
function jr(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || wy.has(e);
}
function vy(e, t) {
  return e.startsWith("on") ? !jr(e) : t?.(e) ?? !jr(e);
}
function ky(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Fe(e[s]) || (vy(s, i) || n === !0 && jr(s) || !t && !jr(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const My = [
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
function Ka(e) {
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
      !!(My.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Ny(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? Ka(e) ? by : yy)(t, i, r, e), d = ky(t, typeof e == "string", s, a), f = e !== ia ? { ...d, ...c, ref: n } : {}, { children: h } = t, m = Ee(() => Fe(h) ? h.get() : h, [h]);
  return hm(e, {
    ...f,
    children: m
  });
}
function Sy({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Ty(n, i, r, e),
    renderState: t()
  };
}
function Ty(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const h in s)
    r[h] = Tr(s[h]);
  let { initial: o, animate: a } = e;
  const l = ro(e), c = jf(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || o === !1;
  const f = d ? a : o;
  if (f && typeof f != "boolean" && !io(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let m = 0; m < h.length; m++) {
      const p = Ra(e, h[m]);
      if (p) {
        const { transitionEnd: g, transition: y, ...w } = p;
        for (const M in w) {
          let v = w[M];
          if (Array.isArray(v)) {
            const N = d ? v.length - 1 : 0;
            v = v[N];
          }
          v !== null && (r[M] = v);
        }
        for (const M in g)
          r[M] = g[M];
      }
    }
  }
  return r;
}
const hh = (e) => (t, n) => {
  const i = Ve(so), r = Ve(_i), s = () => Sy(e, t, i, r);
  return n ? s() : ji(s);
}, Cy = /* @__PURE__ */ hh({
  scrapeMotionValuesFromProps: Ga,
  createRenderState: qa
}), Ay = /* @__PURE__ */ hh({
  scrapeMotionValuesFromProps: Xf,
  createRenderState: fh
}), Py = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Ey(e, t, n) {
  const i = I(n);
  na(() => {
    i.current = n;
  });
  const r = I(null);
  return Se((s) => {
    s && e.onMount?.(s), t && (s ? t.mount(s) : t.unmount());
    const o = i.current;
    if (typeof o == "function")
      if (s) {
        const a = o(s);
        typeof a == "function" && (r.current = a);
      } else r.current ? (r.current(), r.current = null) : o(s);
    else o && (o.current = s);
  }, [t]);
}
const ph = Rn({});
function jn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function Dy(e, t, n, i, r, s) {
  const { visualElement: o } = Ve(so), a = Ve(ch), l = Ve(_i), c = Ve(oo), d = c.reducedMotion, f = c.skipAnimations, h = I(null), m = I(!1);
  i = i || a.renderer, !h.current && i && (h.current = i(e, {
    visualState: t,
    parent: o,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: d,
    skipAnimations: f,
    isSVG: s
  }), m.current && h.current && (h.current.manuallyAnimateOnMount = !0));
  const p = h.current, g = Ve(ph);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && Ry(h.current, n, r, g);
  const y = I(!1);
  na(() => {
    p && y.current && p.update(n, l);
  });
  const w = n[Mf], M = I(!!w && typeof window < "u" && !window.MotionHandoffIsComplete?.(w) && window.MotionHasOptimisedAnimation?.(w));
  return Ti(() => {
    m.current = !0, p && (y.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), M.current && p.animationState && p.animationState.animateChanges());
  }), _(() => {
    p && (!M.current && p.animationState && p.animationState.animateChanges(), M.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(w);
    }), M.current = !1), p.enteringChildren = void 0);
  }), p;
}
function Ry(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : mh(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && jn(a),
    visualElement: e,
    /**
     * TODO: Update options in an effect. This could be tricky as it'll be too late
     * to update by the time layout animations run.
     * We also need to fix this safeToRemove by linking it up to the one returned by usePresence,
     * ensuring it gets called if there's no potential layout animations.
     *
     */
    animationType: typeof s == "string" ? s : "both",
    initialPromotionConfig: i,
    crossfade: f,
    layoutScroll: l,
    layoutRoot: c,
    layoutAnchor: d
  });
}
function mh(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : mh(e.parent);
}
function Lo(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && hy(i);
  const s = n ? n === "svg" : Ka(e), o = s ? Ay : Cy;
  function a(c, d) {
    let f;
    const h = {
      ...Ve(oo),
      ...c,
      layoutId: Ly(c)
    }, { isStatic: m, isValidProp: p } = h, g = my(c), y = o(c, m);
    if (!m && typeof window < "u") {
      Vy(h, i);
      const w = Fy(h);
      f = w.MeasureLayout, g.visualElement = Dy(e, y, h, r, w.ProjectionNode, s);
    }
    return b(so.Provider, { value: g, children: [f && g.visualElement ? u(f, { visualElement: g.visualElement, ...h }) : null, Ny(e, c, Ey(y, g.visualElement, d), y, m, t, s, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = ra(a);
  return l[Py] = e, l;
}
function Ly({ layoutId: e }) {
  const t = Ve(da).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Vy(e, t) {
  const n = Ve(ch).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Fn(!1, i, "lazy-strict-mode") : dt(!1, i, "lazy-strict-mode");
  }
}
function Fy(e) {
  const t = uh(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function Iy(e, t) {
  if (typeof Proxy > "u")
    return Lo;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => Lo(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && eo(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, Lo(o, void 0, e, t)), n.get(o))
  });
}
const Oy = (e, t) => t.isSVG ?? Ka(e) ? new f1(t) : new u1(t, {
  allowProjection: e !== ia
});
class $y extends sn {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = x1(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    io(t) && (this.unmountControls = t.subscribe(this.node));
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
let zy = 0;
class By extends sn {
  constructor() {
    super(...arguments), this.id = zy++, this.isExitComplete = !1;
  }
  update() {
    if (!this.node.presenceContext)
      return;
    const { isPresent: t, onExitComplete: n } = this.node.presenceContext, { isPresent: i } = this.node.prevPresenceContext || {};
    if (!this.node.animationState || t === i)
      return;
    if (t && i === !1) {
      if (this.isExitComplete) {
        const { initial: s, custom: o } = this.node.getProps();
        if (typeof s == "string" || typeof s == "object" && s !== null && !Array.isArray(s)) {
          const a = Tn(this.node, s, o);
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
const jy = {
  animation: {
    Feature: $y
  },
  exit: {
    Feature: By
  }
};
function qi(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const _y = (e) => (t) => Wa(t) && e(t, qi(t));
function ki(e, t, n, i) {
  return Di(e, t, _y(n), i);
}
const gh = ({ current: e }) => e ? e.ownerDocument.defaultView : null, zc = (e, t) => Math.abs(e - t);
function Wy(e, t) {
  const n = zc(e.x, t.x), i = zc(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Bc = /* @__PURE__ */ new Set(["auto", "scroll"]);
class xh {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = ur(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = Vo(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, y = Wy(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !y)
        return;
      const { point: w } = p, { timestamp: M } = Re;
      this.history.push({ ...w, timestamp: M });
      const { onStart: v, onMove: N } = this.handlers;
      g || (v && v(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), N && N(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = ur(g, this.transformPagePoint), ce.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: y, onSessionEnd: w, resumeAnimation: M } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && M && M(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = Vo(p.type === "pointercancel" ? this.lastMoveEventInfo : ur(g, this.transformPagePoint), this.history);
      this.startEvent && y && y(p, v), w && w(p, v);
    }, !Wa(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = qi(t), c = ur(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = Re;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, Vo(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = Wi(ki(this.contextWindow, "pointermove", this.handlePointerMove, m), ki(this.contextWindow, "pointerup", this.handlePointerUp, m), ki(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Bc.has(i.overflowX) || Bc.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    }, s = { x: r.x - n.x, y: r.y - n.y };
    s.x === 0 && s.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += s.x, this.lastMoveEventInfo.point.y += s.y) : this.history.length > 0 && (this.history[0].x -= s.x, this.history[0].y -= s.y), this.scrollPositions.set(t, r), ce.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Ht(this.updatePoint);
  }
}
function ur(e, t) {
  return t ? { point: t(e.point) } : e;
}
function jc(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Vo({ point: e }, t) {
  return {
    point: e,
    delta: jc(e, yh(t)),
    offset: jc(e, Uy(t)),
    velocity: Hy(t, 0.1)
  };
}
function Uy(e) {
  return e[0];
}
function yh(e) {
  return e[e.length - 1];
}
function Hy(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = yh(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ it(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ it(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ ct(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function Gy(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? de(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? de(n, e, i.max) : Math.min(e, n)), e;
}
function _c(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function qy(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: _c(e.x, n, r),
    y: _c(e.y, t, i)
  };
}
function Wc(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Ky(e, t) {
  return {
    x: Wc(e.x, t.x),
    y: Wc(e.y, t.y)
  };
}
function Xy(e, t) {
  let n = 0.5;
  const i = Ye(e), r = Ye(t);
  return r > i ? n = /* @__PURE__ */ ti(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ ti(e.min, e.max - r, t.min)), Ct(0, 1, n);
}
function Yy(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Fs = 0.35;
function Zy(e = Fs) {
  return e === !1 ? e = 0 : e === !0 && (e = Fs), {
    x: Uc(e, "left", "right"),
    y: Uc(e, "top", "bottom")
  };
}
function Uc(e, t, n) {
  return {
    min: Hc(e, t),
    max: Hc(e, n)
  };
}
function Hc(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const Qy = /* @__PURE__ */ new WeakMap();
class Jy {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = De(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (f) => {
      n && this.snapToCursor(qi(f).point), this.stopAnimation();
    }, o = (f, h) => {
      const { drag: m, dragPropagation: p, onDragStart: g } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = zx(m), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Rt((w) => {
        let M = this.getAxisMotionValue(w).get() || 0;
        if (Vt.test(M)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const N = v.layout.layoutBox[w];
            N && (M = Ye(N) * (parseFloat(M) / 100));
          }
        }
        this.originPoint[w] = M;
      }), g && ce.update(() => g(f, h), !1, !0), Ps(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: g, onDrag: y } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: w } = h;
      if (p && this.currentDirection === null) {
        this.currentDirection = tb(w), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, w), this.updateAxis("y", h.point, w), this.visualElement.render(), y && ce.update(() => y(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new xh(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: gh(this.visualElement),
      element: this.visualElement.current
    });
  }
  /**
   * @internal
   */
  stop(t, n) {
    const i = t || this.latestPointerEvent, r = n || this.latestPanInfo, s = this.isDragging;
    if (this.cancel(), !s || !r || !i)
      return;
    const { velocity: o } = r;
    this.startAnimation(o);
    const { onDragEnd: a } = this.getProps();
    a && ce.postRender(() => a(i, r));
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
    if (!i || !dr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = Gy(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && jn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = qy(i.layoutBox, t) : this.constraints = !1, this.elastic = Zy(n), r !== this.constraints && !jn(t) && i && this.constraints && !this.hasMutatedConstraints && Rt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = Yy(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !jn(t))
      return !1;
    const i = t.current;
    dt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = Lx(i, r.root, this.visualElement.getTransformPagePoint());
    let o = Ky(r.layout.layoutBox, s);
    if (n) {
      const a = n(Ex(o));
      this.hasMutatedConstraints = !!a, a && (o = Lf(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Rt((d) => {
      if (!dr(d, n, this.currentDirection))
        return;
      let f = l && l[d] || {};
      (o === !0 || o === d) && (f = { min: 0, max: 0 });
      const h = r ? 200 : 1e6, m = r ? 40 : 1e7, p = {
        type: "inertia",
        velocity: i ? t[d] : 0,
        bounceStiffness: h,
        bounceDamping: m,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...s,
        ...f
      };
      return this.startAxisValueAnimation(d, p);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return Ps(this.visualElement, t), i.start(no(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Rt((t) => this.getAxisMotionValue(t).stop());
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
    Rt((n) => {
      const { drag: i } = this.getProps();
      if (!dr(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, s = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: o, max: a } = r.layout.layoutBox[n], l = s.get() || 0;
        s.set(t[n] - de(o, a, 0.5) + l);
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
    if (!jn(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Rt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = Xy({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Rt((o) => {
      if (!dr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(de(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Qy.set(this.visualElement, this);
    const t = this.visualElement.current, n = ki(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, m = h !== t && Hx(h);
      d && f && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      jn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = eb(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ce.read(r);
    const a = Di(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Rt((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = Fs, dragMomentum: a = !0 } = t;
    return {
      ...t,
      drag: n,
      dragDirectionLock: i,
      dragPropagation: r,
      dragConstraints: s,
      dragElastic: o,
      dragMomentum: a
    };
  }
}
function Gc(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function eb(e, t, n) {
  const i = oc(e, Gc(n)), r = oc(t, Gc(n));
  return () => {
    i(), r();
  };
}
function dr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function tb(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class nb extends sn {
  constructor(t) {
    super(t), this.removeGroupControls = St, this.removeListeners = St, this.controls = new Jy(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || St;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Fo = (e) => (t, n) => {
  e && ce.update(() => e(t, n), !1, !0);
};
class ib extends sn {
  constructor() {
    super(...arguments), this.removePointerDownListener = St;
  }
  onPointerDown(t) {
    this.session = new xh(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: gh(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Fo(t),
      onStart: Fo(n),
      onMove: Fo(i),
      onEnd: (s, o) => {
        delete this.session, r && ce.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = ki(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Io = !1;
class rb extends pm {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), Io && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Cr.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), Io = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || ce.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), _a.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Io = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function bh(e) {
  const [t, n] = lh(), i = Ve(da);
  return u(rb, { ...e, layoutGroup: i, switchLayoutGroup: Ve(ph), isPresent: t, safeToRemove: n });
}
const ob = {
  pan: {
    Feature: ib
  },
  drag: {
    Feature: nb,
    ProjectionNode: ah,
    MeasureLayout: bh
  }
};
function qc(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ce.postRender(() => s(t, qi(t)));
}
class sb extends sn {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = jx(t, (n, i) => (qc(this.node, i, "Start"), (r) => qc(this.node, r, "End"))));
  }
  unmount() {
  }
}
class ab extends sn {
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
    this.unmount = Wi(Di(this.node.current, "focus", () => this.onFocus()), Di(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Kc(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && ce.postRender(() => s(t, qi(t)));
}
class lb extends sn {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = qx(t, (r, s) => (Kc(this.node, s, "Start"), (o, { success: a }) => Kc(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Is = /* @__PURE__ */ new WeakMap(), Oo = /* @__PURE__ */ new WeakMap(), cb = (e) => {
  const t = Is.get(e.target);
  t && t(e);
}, ub = (e) => {
  e.forEach(cb);
};
function db({ root: e, ...t }) {
  const n = e || document;
  Oo.has(n) || Oo.set(n, {});
  const i = Oo.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(ub, { root: e, ...t })), i[r];
}
function fb(e, t, n) {
  const i = db(t);
  return Is.set(e, n), i.observe(e), () => {
    Is.delete(e), i.unobserve(e);
  };
}
const hb = {
  some: 0,
  all: 1
};
class pb extends sn {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : hb[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = fb(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(mb(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function mb({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const gb = {
  inView: {
    Feature: pb
  },
  tap: {
    Feature: lb
  },
  focus: {
    Feature: ab
  },
  hover: {
    Feature: sb
  }
}, xb = {
  layout: {
    ProjectionNode: ah,
    MeasureLayout: bh
  }
}, yb = {
  ...jy,
  ...gb,
  ...ob,
  ...xb
}, bb = /* @__PURE__ */ Iy(yb, Oy);
function wh(e) {
  const t = ji(() => Gt(e)), { isStatic: n } = Ve(oo);
  if (n) {
    const [, i] = O(e);
    _(() => t.on("change", i), []);
  }
  return t;
}
function vh(e, t) {
  const n = wh(t()), i = () => n.set(t());
  return i(), Ti(() => {
    const r = () => ce.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), Ht(i);
    };
  }), n;
}
function wb(e) {
  bi.current = [], e();
  const t = vh(bi.current, e);
  return bi.current = void 0, t;
}
function vb(e, t, n, i) {
  if (typeof e == "function")
    return wb(e);
  const s = typeof t == "function" ? t : i1(t, n, i), o = Array.isArray(e) ? Xc(e, s) : Xc([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function Xc(e, t) {
  const n = ji(() => []);
  return vh(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function ye() {
  !Ha.current && _f();
  const [e] = O($r.current);
  return process.env.NODE_ENV !== "production" && eo(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Xa(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function kh(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Xa(t) ? Ia(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function kb(e, t, n) {
  return e * (t + 1) + n * t;
}
function Yc(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function Mb(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (En(e, r), i--);
  }
}
function Nb(e, t, n, i, r, s) {
  Mb(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: de(r, s, i[o]),
      easing: /* @__PURE__ */ jd(n, o)
    });
}
function Sb(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Tb(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Cb = "easeInOut", $o = 20;
function Ab(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, f);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, Yc(f, p.at, d, c));
      continue;
    }
    let [g, y, w = {}] = p;
    w.at !== void 0 && (f = Yc(f, w.at, d, c));
    let M = 0;
    const v = (N, T, P, C = 0, S = 0) => {
      const E = Pb(N), { delay: k = 0, times: z = sf(E), type: H = t.type || "keyframes", repeat: B, repeatType: oe, repeatDelay: j = 0, ...ie } = T;
      let { ease: Y = t.ease || "easeOut", duration: G } = T;
      const V = typeof k == "function" ? k(C, S) : k, Z = E.length, se = Ea(H) ? H : r?.[H || "keyframes"];
      if (Z <= 2 && se) {
        let $e = 100;
        if (Z === 2 && Rb(E)) {
          const Ce = E[1] - E[0];
          $e = Math.abs(Ce);
        }
        const Ue = {
          ...t,
          ...ie
        };
        G !== void 0 && (Ue.duration = /* @__PURE__ */ it(G));
        const At = ef(Ue, $e, se);
        Y = At.ease, G = At.duration;
      }
      G ?? (G = s);
      const pe = f + V;
      z.length === 1 && z[0] === 0 && (z[1] = 1);
      const ot = z.length - E.length;
      if (ot > 0 && of(z, ot), E.length === 1 && E.unshift(null), B && Fn(B < $o, `Sequence segments can't repeat ${B} times — ignoring repeat option. Use a value below ${$o} or apply repeat at the sequence level instead.`), B && B < $o) {
        const $e = G > 0 ? j / G : 0;
        G = kb(G, B, j);
        const Ue = [...E], At = [...z];
        Y = Array.isArray(Y) ? [...Y] : [Y];
        const Ce = [...Y], Yt = oe === "reverse" || oe === "mirror";
        let an = Ue, Ot = Ce;
        Yt && (an = [...Ue].reverse(), oe === "reverse" && (Ot = [...Ce].reverse().map((st) => typeof st == "function" ? /* @__PURE__ */ ga(st) : st)));
        for (let st = 0; st < B; st++) {
          const Zt = Yt && st % 2 === 0, F = Zt ? an : Ue, Q = Zt ? Ot : Ce, le = (st + 1) * (1 + $e);
          $e > 0 && (E.push(E[E.length - 1]), z.push(le), Y.push("linear")), E.push(...F);
          for (let ve = 0; ve < F.length; ve++)
            z.push(At[ve] + le), Y.push(ve === 0 ? "linear" : /* @__PURE__ */ jd(Q, ve - 1));
        }
        Sb(z, B, $e);
      }
      const Ze = pe + G;
      Nb(P, E, Y, z, pe, Ze), M = Math.max(V + G, M), h = Math.max(Ze, h);
    };
    if (Fe(g)) {
      const N = Zc(g, a);
      v(y, w, Qc("default", N));
    } else {
      const N = kh(g, y, i, l), T = N.length;
      for (let P = 0; P < T; P++) {
        y = y, w = w;
        const C = N[P], S = Zc(C, a);
        for (const E in y)
          v(y[E], Eb(w, E), Qc(E, S), P, T);
      }
    }
    d = f, f += M;
  }
  return a.forEach((m, p) => {
    for (const g in m) {
      const y = m[g];
      y.sort(Tb);
      const w = [], M = [], v = [];
      for (let C = 0; C < y.length; C++) {
        const { at: S, value: E, easing: k } = y[C];
        w.push(E), M.push(/* @__PURE__ */ ti(0, h, S)), v.push(k || "easeOut");
      }
      M[0] !== 0 && (M.unshift(0), w.unshift(w[0]), v.unshift(Cb)), M[M.length - 1] !== 1 && (M.push(1), w.push(null)), o.has(p) || o.set(p, {
        keyframes: {},
        transition: {}
      });
      const N = o.get(p);
      N.keyframes[g] = w;
      const { type: T, ...P } = t;
      N.transition[g] = {
        ...P,
        duration: h,
        ease: v,
        times: M,
        ...n
      };
    }
  }), o;
}
function Zc(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Qc(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function Pb(e) {
  return Array.isArray(e) ? e : [e];
}
function Eb(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const Db = (e) => typeof e == "number", Rb = (e) => e.every(Db);
function Lb(e, t) {
  return Fe(e) || typeof e == "number" || typeof e == "string" && !Xa(t);
}
function Mh(e, t, n, i) {
  const r = [];
  if (Lb(e, t))
    r.push(ih(e, Xa(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = kh(e, t, i), o = s.length;
    dt(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...Ox(l, t, c, Bf.get(l))) : r.push(...Pf(dx(l) ?? $x, l, t, c));
    }
  }
  return r;
}
function Vb(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Gt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return Ab(r, t, n, { spring: Pi }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Mh(l, o, a));
  }), i;
}
function Fb(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function Ib(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), Fb(s)) {
      const { onComplete: h, ...m } = o || {};
      typeof h == "function" && (c = h), l = Vb(s, { ...d, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = Mh(s, o, { ...d, ...m }, t);
    }
    const f = new O0(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      En(t.animations, f);
    })), f;
  }
  return r;
}
const zo = Object.assign(Ib(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: ux,
  removeEffect: Cf
}), J = bb;
function Ri(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function LN(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Nh(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function si(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Nh(t);
}
function Sh(e, t = Date.now()) {
  if (!e) return null;
  const n = Math.max(0, Math.round((t - new Date(e).getTime()) / 1e3));
  if (n < 60) return "just now";
  const i = Math.round(n / 60);
  if (i < 60) return `${i}m ago`;
  const r = Math.round(i / 60);
  if (r < 24) return `${r}h ago`;
  const s = Math.round(r / 24);
  if (s < 7) return `${s}d ago`;
  const o = Math.round(s / 7);
  return o < 8 ? `${o}w ago` : `${Math.round(s / 30)}mo ago`;
}
function Ya(e, t = !1) {
  if (e < 0) return `-${Ya(-e, t)}`;
  const n = e / 25.4, i = [16, 64].find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < 1.6 ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function Th(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => Ya(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function VN(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function re(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const Ob = typeof window > "u" ? _ : qe, $b = he.out;
function Za(e) {
  const t = I(null), [n, i] = O(0), [r, s] = O(!1), [o, a] = O(e), l = I(e);
  l.current !== e && (l.current = e, o && a(!1)), Ob(() => {
    const d = t.current;
    if (!d) return;
    const f = () => {
      const m = d.getBoundingClientRect().height;
      i((p) => Math.abs(p - m) < 0.5 ? p : m);
    };
    if (f(), s(!0), typeof ResizeObserver > "u") return;
    const h = new ResizeObserver(f);
    return h.observe(d), () => h.disconnect();
  }, []);
  const c = ye();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : te.settle, ease: $b },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const zb = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function _r(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function Bb({ startedAt: e, className: t }) {
  const [n, i] = O(() => Date.now());
  _(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: si(r) });
}
function Ch({ open: e }) {
  const t = ye() === !0;
  return /* @__PURE__ */ u(
    J.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : te.tick, ease: he.out },
      children: /* @__PURE__ */ u(q, { name: "chevron-down" })
    }
  );
}
function Ah({ open: e, id: t, className: n, children: i }) {
  const r = Za(e);
  return /* @__PURE__ */ u(J.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function jb(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(_r(e, Date.now()))} seconds`;
  const n = _r(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Ph({ step: e, defaultOpen: t }) {
  const [n, i] = O(t ?? e.status === "failed");
  _(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = ft(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ b("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ b(
      "button",
      {
        type: "button",
        onClick: c ? () => i((d) => !d) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: $(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          o ? "bg-fail-wash" : s ? "bg-accent-wash" : "bg-transparent",
          c && !o && !s && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(q, { name: zb[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ u(Bb, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: si(_r(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Ch, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: jb(e) })
        ]
      }
    ),
    /* @__PURE__ */ b(Ah, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "text-label text-muted", children: "Input" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "text-label text-muted", children: "Output" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function _b(e) {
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
function Wb({ steps: e, defaultCollapsed: t }) {
  const [n, i] = O(!t), r = ft();
  _(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + _r(a, Date.now()), 0);
  return /* @__PURE__ */ b("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ b(
      "button",
      {
        type: "button",
        onClick: () => i((o) => !o),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(q, { name: "dots" }) }),
          /* @__PURE__ */ b("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ b("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            si(s)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Ch, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Ah, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ u(Ph, { step: o }, o.id)) })
  ] });
}
function Ub({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: _b(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(Wb, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(Ph, { step: n.step }, n.step.id)
  ) });
}
function Hb({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ b("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(q, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(q, { name: "xmark" }) }),
      /* @__PURE__ */ b("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ b("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: $("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(q, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function Gb({ startedAt: e }) {
  const [t, n] = O(() => Date.now());
  return _(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(X, { children: si(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function FN({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? Ri(e.revision) : null,
    n ? /* @__PURE__ */ u(Gb, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Nh(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ b("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(q, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(q, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ b("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ b("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(Ub, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(Hb, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function Jc(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Li = lo(/[A-Za-z]/), Qa = lo(/[\dA-Za-z]/);
function qb(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Yn(e) {
  return e !== null && e < -2;
}
function rt(e) {
  return e !== null && (e < 0 || e === 32);
}
function Bt(e) {
  return e === -2 || e === -1 || e === 32;
}
const ao = lo(new RegExp("\\p{P}|\\p{S}", "u")), Dn = lo(/\s/);
function lo(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function Kb(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const co = (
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
      return Qb;
    if (typeof e == "function")
      return uo(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Xb(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        Yb(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return Zb(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Xb(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = co(e[n]);
  return uo(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function Yb(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return uo(n);
  function n(i) {
    const r = (
      /** @type {Record<string, unknown>} */
      /** @type {unknown} */
      i
    );
    let s;
    for (s in e)
      if (r[s] !== t[s]) return !1;
    return !0;
  }
}
function Zb(e) {
  return uo(t);
  function t(n) {
    return n && n.type === e;
  }
}
function uo(e) {
  return t;
  function t(n, i, r) {
    return !!(Jb(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function Qb() {
  return !0;
}
function Jb(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Eh = [], ew = !0, Mi = !1, Os = "skip";
function Dh(e, t, n, i) {
  if (!e || typeof e != "object")
    throw new Error("Unexpected value `" + e + "` for `tree`, expected node");
  let r = !0, s, o, a, l;
  if (typeof n == "function" || n && typeof n == "object" ? (s = /** @type {Test} */
  t, o = n, i && (r = !1)) : (o = /** @type {Visitors | Visitor} */
  t, n && (r = !1)), typeof o == "function")
    a = o;
  else if (o && typeof o == "object") {
    if (!(o.enter === null || o.enter === void 0)) if (typeof o.enter == "function")
      a = o.enter;
    else
      throw new Error(
        "Unexpected value `" + o.enter + "` for `visitors.enter`, expected optional visitor"
      );
    if (typeof o.exit == "function")
      l = o.exit;
    else
      throw new Error(
        "Unexpected value `" + o.exit + "` for `visitors.exit`, expected visitor (pass a visitor directly if you only want an enter visitor)"
      );
  } else
    throw new Error(
      "Unexpected value `" + o + "` for `enter` or `visitors`, expected visitor or object with visitors"
    );
  const c = co(s), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, m, p) {
    const g = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof g.type == "string") {
      const w = (
        // `hast`
        typeof g.tagName == "string" ? g.tagName : (
          // `xast`
          typeof g.name == "string" ? g.name : void 0
        )
      );
      Object.defineProperty(y, "name", {
        value: "node (" + (h.type + (w ? "<" + w + ">" : "")) + ")"
      });
    }
    return y;
    function y() {
      const w = !s || c(h, m, p[p.length - 1] || void 0);
      let M = Eh;
      if (a && w && (M = eu(a(h, p, m)), M[0] === Mi))
        return M;
      if ("children" in h && h.children) {
        const v = (
          /** @type {UnistParent} */
          h
        );
        if (v.children && M[0] !== Os) {
          let N = (r ? -1 : v.children.length) + d;
          const T = [...p, v];
          for (; N > -1 && N < v.children.length; ) {
            const P = v.children[N], C = f(P, N, T)();
            if (C[0] === Mi)
              return C;
            N = typeof C[1] == "number" ? C[1] : N + d;
          }
        }
      }
      if (l && w) {
        const v = eu(l(h, p, m));
        if (v[0] === Os)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === Mi || typeof v[1] == "number")
          return v;
      }
      return M;
    }
  }
}
function eu(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [ew, e] : e == null ? Eh : [e];
}
function tw(e, t, n) {
  const r = co((n || {}).ignore || []), s = nw(t);
  let o = -1;
  for (; ++o < s.length; )
    Dh(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Os;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], m = s[o][0], p = s[o][1];
    let g = 0, y = !1, w = [];
    m.lastIndex = 0;
    let M = m.exec(c.value);
    for (; M; ) {
      const N = M.index, T = {
        index: M.index,
        input: M.input,
        stack: [...d, c]
      };
      let P = p(...M, T);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        m.lastIndex = N + 1;
      else {
        if (g !== N && v({ type: "text", value: c.value.slice(g, N) }), Array.isArray(P))
          for (const C of P) v(C);
        else P && v(P);
        g = N + M[0].length, y = !0;
      }
      if (!m.global)
        break;
      M = m.exec(c.value);
    }
    return y ? (g < c.value.length && v({ type: "text", value: c.value.slice(g) }), h.children.splice(f, 1, ...w)) : w = [c], f + w.length;
    function v(N) {
      const T = w[w.length - 1];
      T && T.type === "text" && N.type === "text" ? T.value += N.value : w.push(N);
    }
  }
}
function nw(e) {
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
    t.push([iw(r[0]), rw(r[1])]);
  }
  return t;
}
function iw(e) {
  return typeof e == "string" ? new RegExp(Kb(e), "g") : e;
}
function rw(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Bo = "phrasing", jo = ["autolink", "link", "image", "label"];
function ow() {
  return {
    transforms: [fw],
    enter: {
      literalAutolink: aw,
      literalAutolinkEmail: _o,
      literalAutolinkHttp: _o,
      literalAutolinkWww: _o
    },
    exit: {
      literalAutolink: dw,
      literalAutolinkEmail: uw,
      literalAutolinkHttp: lw,
      literalAutolinkWww: cw
    }
  };
}
function sw() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Bo,
        notInConstruct: jo
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Bo,
        notInConstruct: jo
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Bo,
        notInConstruct: jo
      }
    ]
  };
}
function aw(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function _o(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function lw(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function cw(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function uw(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function dw(e) {
  this.exit(e);
}
function fw(e) {
  tw(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, hw],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, pw]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function hw(e, t, n, i, r) {
  let s = "";
  if (!Rh(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !mw(n)))
    return !1;
  const o = gw(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function pw(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Rh(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function mw(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function gw(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Jc(e, "(");
  let s = Jc(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function Rh(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Dn(n) || ao(n)) && (!t || n !== 47);
}
function Ki(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Lh.peek = Sw;
function xw() {
  this.buffer();
}
function yw(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function bw() {
  this.buffer();
}
function ww(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function vw(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Ki(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function kw(e) {
  this.exit(e);
}
function Mw(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Ki(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Nw(e) {
  this.exit(e);
}
function Sw() {
  return "[";
}
function Lh(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function Tw() {
  return {
    enter: {
      gfmFootnoteCallString: xw,
      gfmFootnoteCall: yw,
      gfmFootnoteDefinitionLabelString: bw,
      gfmFootnoteDefinition: ww
    },
    exit: {
      gfmFootnoteCallString: vw,
      gfmFootnoteCall: kw,
      gfmFootnoteDefinitionLabelString: Mw,
      gfmFootnoteDefinition: Nw
    }
  };
}
function Cw(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Lh },
    // This is on by default already.
    unsafe: [{ character: "[", inConstruct: ["label", "phrasing", "reference"] }]
  };
  function n(i, r, s, o) {
    const a = s.createTracker(o);
    let l = a.move("[^");
    const c = s.enter("footnoteDefinition"), d = s.enter("label");
    return l += a.move(
      s.safe(s.associationId(i), { before: l, after: "]" })
    ), d(), l += a.move("]:"), i.children && i.children.length > 0 && (a.shift(4), l += a.move(
      (t ? `
` : " ") + s.indentLines(
        s.containerFlow(i, a.current()),
        t ? Vh : Aw
      )
    )), c(), l;
  }
}
function Aw(e, t, n) {
  return t === 0 ? e : Vh(e, t, n);
}
function Vh(e, t, n) {
  return (n ? "" : "    ") + e;
}
const Pw = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Ja.attention = Vw;
Ja.peek = Fw;
function Ew() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: Rw },
    exit: { strikethrough: Lw }
  };
}
function Dw() {
  return {
    handlers: { delete: Ja },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: Pw
      }
    ]
  };
}
function Rw(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Lw(e) {
  this.exit(e);
}
function Ja(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function Vw() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function Fw() {
  return "~";
}
function Iw(e) {
  return e.length;
}
function Ow(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || Iw, s = [], o = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const g = [], y = [];
    let w = -1;
    for (e[d].length > c && (c = e[d].length); ++w < e[d].length; ) {
      const M = $w(e[d][w]);
      if (n.alignDelimiters !== !1) {
        const v = r(M);
        y[w] = v, (l[w] === void 0 || v > l[w]) && (l[w] = v);
      }
      g.push(M);
    }
    o[d] = g, a[d] = y;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      s[f] = tu(i[f]);
  else {
    const g = tu(i);
    for (; ++f < c; )
      s[f] = g;
  }
  f = -1;
  const h = [], m = [];
  for (; ++f < c; ) {
    const g = s[f];
    let y = "", w = "";
    g === 99 ? (y = ":", w = ":") : g === 108 ? y = ":" : g === 114 && (w = ":");
    let M = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - y.length - w.length
    );
    const v = y + "-".repeat(M) + w;
    n.alignDelimiters !== !1 && (M = y.length + M + w.length, M > l[f] && (l[f] = M), m[f] = M), h[f] = v;
  }
  o.splice(1, 0, h), a.splice(1, 0, m), d = -1;
  const p = [];
  for (; ++d < o.length; ) {
    const g = o[d], y = a[d], w = n.fillRows === !1 ? Math.max(1, o[d === 1 ? 0 : d].length) : c;
    f = -1;
    const M = [];
    for (; ++f < w; ) {
      const v = g[f] || "";
      let N = "", T = "";
      if (n.alignDelimiters !== !1) {
        const P = l[f] - (y[f] || 0), C = s[f];
        if (C === 114)
          N = " ".repeat(P);
        else if (C === 99) {
          const S = P / 2;
          P % 2 ? (N = " ".repeat(S + 0.5), T = " ".repeat(S - 0.5)) : (N = " ".repeat(S), T = N);
        } else
          T = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !f && M.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || f) && M.push(" "), n.alignDelimiters !== !1 && M.push(N), M.push(v), n.alignDelimiters !== !1 && M.push(T), n.padding !== !1 && M.push(" "), (n.delimiterEnd !== !1 || f !== w - 1) && M.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? M.join("").replace(/ +$/, "") : M.join("")
    );
  }
  return p.join(`
`);
}
function $w(e) {
  return e == null ? "" : String(e);
}
function tu(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function zw(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    Bw
  );
  return r(), o;
}
function Bw(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function jw(e, t) {
  return nu(e, t.inConstruct, !0) && !nu(e, t.notInConstruct, !1);
}
function nu(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function iu(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && jw(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function _w(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function Ww(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function Uw(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function Hw(e, t, n, i) {
  const r = Uw(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (Ww(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(s, Gw);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(_w(s, r) + 1, 3)), c = n.enter("codeFenced");
  let d = a.move(l);
  if (e.lang) {
    const f = n.enter(`codeFencedLang${o}`);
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
    const f = n.enter(`codeFencedMeta${o}`);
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
`), s && (d += a.move(s + `
`)), d += a.move(l), c(), d;
}
function Gw(e, t, n) {
  return (n ? "" : "    ") + e;
}
function el(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function qw(e, t, n, i) {
  const r = el(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
  )), a(), e.title && (a = n.enter(`title${s}`), c += l.move(" " + r), c += l.move(
    n.safe(e.title, {
      before: c,
      after: r,
      ...l.current()
    })
  ), c += l.move(r), a()), o(), c;
}
function Kw(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function Vi(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Wr(e) {
  if (e === null || rt(e) || Dn(e))
    return 1;
  if (ao(e))
    return 2;
}
function Ur(e, t, n) {
  const i = Wr(e), r = Wr(t);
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
Fh.peek = Xw;
function Fh(e, t, n, i) {
  const r = Kw(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), d = Ur(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Vi(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Ur(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Vi(f));
  const m = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function Xw(e, t, n) {
  return n.options.emphasis || "*";
}
function Ih(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), Dh(e, s, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return o(l, f, d);
  }
}
const Yw = {};
function tl(e, t) {
  const n = Yw, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Oh(e, i, r);
}
function Oh(e, t, n) {
  if (Zw(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return ru(e.children, t, n);
  }
  return Array.isArray(e) ? ru(e, t, n) : "";
}
function ru(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = Oh(e[r], t, n);
  return i.join("");
}
function Zw(e) {
  return !!(e && typeof e == "object");
}
function Qw(e, t) {
  let n = !1;
  return Ih(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Mi;
  }), !!((!e.depth || e.depth < 3) && tl(e) && (t.options.setext || n));
}
function Jw(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (Qw(e, n)) {
    const d = n.enter("headingSetext"), f = n.enter("phrasing"), h = n.containerPhrasing(e, {
      ...s.current(),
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
  const o = "#".repeat(r), a = n.enter("headingAtx"), l = n.enter("phrasing");
  s.move(o + " ");
  let c = n.containerPhrasing(e, {
    before: "# ",
    after: `
`,
    ...s.current()
  });
  return /^[\t ]/.test(c) && (c = Vi(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
$h.peek = ev;
function $h(e) {
  return e.value || "";
}
function ev() {
  return "<";
}
zh.peek = tv;
function zh(e, t, n, i) {
  const r = el(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
  )), a(), e.title && (a = n.enter(`title${s}`), c += l.move(" " + r), c += l.move(
    n.safe(e.title, {
      before: c,
      after: r,
      ...l.current()
    })
  ), c += l.move(r), a()), c += l.move(")"), o(), c;
}
function tv() {
  return "!";
}
Bh.peek = nv;
function Bh(e, t, n, i) {
  const r = e.referenceType, s = n.enter("imageReference");
  let o = n.enter("label");
  const a = n.createTracker(i);
  let l = a.move("![");
  const c = n.safe(e.alt, {
    before: l,
    after: "]",
    ...a.current()
  });
  l += a.move(c + "]["), o();
  const d = n.stack;
  n.stack = [], o = n.enter("reference");
  const f = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return o(), n.stack = d, s(), r === "full" || !c || c !== f ? l += a.move(f + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function nv() {
  return "!";
}
jh.peek = iv;
function jh(e, t, n) {
  let i = e.value || "", r = "`", s = -1;
  for (; new RegExp("(^|[^`])" + r + "([^`]|$)").test(i); )
    r += "`";
  for (/[^ \r\n]/.test(i) && (/^[ \r\n]/.test(i) && /[ \r\n]$/.test(i) || /^`|`$/.test(i)) && (i = " " + i + " "); ++s < n.unsafe.length; ) {
    const o = n.unsafe[s], a = n.compilePattern(o);
    let l;
    if (o.atBreak)
      for (; l = a.exec(i); ) {
        let c = l.index;
        i.charCodeAt(c) === 10 && i.charCodeAt(c - 1) === 13 && c--, i = i.slice(0, c) + " " + i.slice(l.index + 1);
      }
  }
  return r + i + r;
}
function iv() {
  return "`";
}
function _h(e, t) {
  const n = tl(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Wh.peek = rv;
function Wh(e, t, n, i) {
  const r = el(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (_h(e, n)) {
    const d = n.stack;
    n.stack = [], a = n.enter("autolink");
    let f = o.move("<");
    return f += o.move(
      n.containerPhrasing(e, {
        before: f,
        after: ">",
        ...o.current()
      })
    ), f += o.move(">"), a(), n.stack = d, f;
  }
  a = n.enter("link"), l = n.enter("label");
  let c = o.move("[");
  return c += o.move(
    n.containerPhrasing(e, {
      before: c,
      after: "](",
      ...o.current()
    })
  ), c += o.move("]("), l(), // If there’s no url but there is a title…
  !e.url && e.title || // If there are control characters or whitespace.
  /[\0- \u007F]/.test(e.url) ? (l = n.enter("destinationLiteral"), c += o.move("<"), c += o.move(
    n.safe(e.url, { before: c, after: ">", ...o.current() })
  ), c += o.move(">")) : (l = n.enter("destinationRaw"), c += o.move(
    n.safe(e.url, {
      before: c,
      after: e.title ? " " : ")",
      ...o.current()
    })
  )), l(), e.title && (l = n.enter(`title${s}`), c += o.move(" " + r), c += o.move(
    n.safe(e.title, {
      before: c,
      after: r,
      ...o.current()
    })
  ), c += o.move(r), l()), c += o.move(")"), a(), c;
}
function rv(e, t, n) {
  return _h(e, n) ? "<" : "[";
}
Uh.peek = ov;
function Uh(e, t, n, i) {
  const r = e.referenceType, s = n.enter("linkReference");
  let o = n.enter("label");
  const a = n.createTracker(i);
  let l = a.move("[");
  const c = n.containerPhrasing(e, {
    before: l,
    after: "]",
    ...a.current()
  });
  l += a.move(c + "]["), o();
  const d = n.stack;
  n.stack = [], o = n.enter("reference");
  const f = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return o(), n.stack = d, s(), r === "full" || !c || c !== f ? l += a.move(f + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function ov() {
  return "[";
}
function nl(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function sv(e) {
  const t = nl(e), n = e.options.bulletOther;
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
function av(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Hh(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function lv(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? av(n) : nl(n);
  const a = e.ordered ? o === "." ? ")" : "." : sv(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Hh(n) === o && d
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
  l && (o = a), n.bulletCurrent = o;
  const c = n.containerFlow(e, i);
  return n.bulletLastUsed = o, n.bulletCurrent = s, r(), c;
}
function cv(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function uv(e, t, n, i) {
  const r = cv(n);
  let s = n.bulletCurrent || nl(n);
  t && t.type === "list" && t.ordered && (s = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + s);
  let o = s.length + 1;
  (r === "tab" || r === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (o = Math.ceil(o / 4) * 4);
  const a = n.createTracker(i);
  a.move(s + " ".repeat(o - s.length)), a.shift(o);
  const l = n.enter("listItem"), c = n.indentLines(
    n.containerFlow(e, a.current()),
    d
  );
  return l(), c;
  function d(f, h, m) {
    return h ? (m ? "" : " ".repeat(o)) + f : (m ? s : s + " ".repeat(o - s.length)) + f;
  }
}
function dv(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const fv = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  co([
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
function hv(e, t, n, i) {
  return (e.children.some(function(o) {
    return fv(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function pv(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Gh.peek = mv;
function Gh(e, t, n, i) {
  const r = pv(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), d = Ur(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Vi(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Ur(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Vi(f));
  const m = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + m;
}
function mv(e, t, n) {
  return n.options.strong || "*";
}
function gv(e, t, n, i) {
  return n.safe(e.value, i);
}
function xv(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function yv(e, t, n) {
  const i = (Hh(n) + (n.options.ruleSpaces ? " " : "")).repeat(xv(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const $s = {
  blockquote: zw,
  break: iu,
  code: Hw,
  definition: qw,
  emphasis: Fh,
  hardBreak: iu,
  heading: Jw,
  html: $h,
  image: zh,
  imageReference: Bh,
  inlineCode: jh,
  link: Wh,
  linkReference: Uh,
  list: lv,
  listItem: uv,
  paragraph: dv,
  root: hv,
  strong: Gh,
  text: gv,
  thematicBreak: yv
};
function bv() {
  return {
    enter: {
      table: wv,
      tableData: ou,
      tableHeader: ou,
      tableRow: kv
    },
    exit: {
      codeText: Mv,
      table: vv,
      tableData: Wo,
      tableHeader: Wo,
      tableRow: Wo
    }
  };
}
function wv(e) {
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
function vv(e) {
  this.exit(e), this.data.inTable = void 0;
}
function kv(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Wo(e) {
  this.exit(e);
}
function ou(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Mv(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Nv));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Nv(e, t) {
  return t === "|" ? t : e;
}
function Sv(e) {
  const t = e || {}, {
    tableCellPadding: n,
    tablePipeAlign: i,
    stringLength: r
  } = t, s = n ? " " : "|";
  return {
    handlers: {
      inlineCode: h,
      table: o,
      tableCell: l,
      tableRow: a
    },
    join: [Tv],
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
  function o(m, p, g, y) {
    const w = d(m, g, y), M = w[0];
    if (M) {
      let v = m.align ? m.align.length : 0, N = -1;
      if (!v)
        for (; ++N < w.length; )
          w[N].length > v && (v = w[N].length);
      for (; M.length < v; ) M.push("");
    }
    return c(w, m.align);
  }
  function a(m, p, g, y) {
    const w = f(m, g, y), M = c([w]);
    return M.slice(0, M.indexOf(`
`));
  }
  function l(m, p, g, y) {
    const w = g.enter("tableCell"), M = g.enter("phrasing"), v = g.containerPhrasing(m, {
      ...y,
      before: s,
      after: s
    });
    return M(), w(), v;
  }
  function c(m, p) {
    return Ow(m, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(m, p, g) {
    const { children: y } = m;
    let w = -1;
    const M = [], v = p.enter("table");
    for (; ++w < y.length; )
      M[w] = f(y[w], p, g);
    return v(), M;
  }
  function f(m, p, g) {
    const { children: y } = m;
    let w = -1;
    const M = [], v = p.enter("tableRow");
    for (; ++w < y.length; )
      M[w] = l(y[w], m, p, g);
    return v(), M;
  }
  function h(m, p, g) {
    const y = $s.inlineCode(m, p, g);
    if (!g.stack.includes("tableCell")) return y;
    const w = [];
    let M = 0, v = y.indexOf("|");
    for (; v !== -1; ) {
      let N = v;
      for (; N > M && y.charCodeAt(N - 1) === 92; )
        N--;
      w.push(y.slice(M, v)), (v - N) % 2 === 0 && w.push("\\"), M = v, v = y.indexOf("|", v + 1);
    }
    return w.push(y.slice(M)), w.join("");
  }
}
function Tv(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Cv(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Cv(e, t) {
  let n = !1;
  return Ih(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Mi;
  }), !!((!e.depth || e.depth < 3) && tl(e) && (t.options.setext || n));
}
function Av() {
  return {
    exit: {
      taskListCheckValueChecked: su,
      taskListCheckValueUnchecked: su,
      paragraph: Ev
    }
  };
}
function Pv() {
  return {
    handlers: { paragraph: Dv },
    join: [Rv]
  };
}
function su(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Ev(e) {
  const t = this.stack[this.stack.length - 2];
  if (t && t.type === "listItem" && typeof t.checked == "boolean") {
    const n = this.stack[this.stack.length - 1];
    n.type;
    const i = n.children[0];
    if (i && i.type === "text") {
      const r = t.children;
      let s = -1, o;
      for (; ++s < r.length; ) {
        const a = r[s];
        if (a.type === "paragraph") {
          o = a;
          break;
        }
      }
      o === n && (i.value = i.value.slice(1), i.value.length === 0 ? n.children.shift() : n.position && i.position && typeof i.position.start.offset == "number" && (i.position.start.column++, i.position.start.offset++, n.position.start = { ...i.position.start }));
    }
  }
  this.exit(e);
}
function Dv(e, t, n, i) {
  if (!t || t.type !== "listItem" || qh(t) !== e)
    return $s.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = $s.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function Rv(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = qh(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function qh(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Lv() {
  return [
    ow(),
    Tw(),
    Ew(),
    bv(),
    Av()
  ];
}
function Vv(e) {
  return {
    extensions: [
      sw(),
      Cw(e),
      Dw(),
      Sv(e),
      Pv()
    ]
  };
}
function Ar(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const au = {}.hasOwnProperty;
function Fv(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Iv(t, e[n]);
  return t;
}
function Iv(e, t) {
  let n;
  for (n in t) {
    const r = (au.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        au.call(r, o) || (r[o] = []);
        const a = s[o];
        Ov(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function Ov(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Ar(e, 0, 0, i);
}
const $v = {
  tokenize: Uv,
  partial: !0
}, Kh = {
  tokenize: Hv,
  partial: !0
}, Xh = {
  tokenize: Gv,
  partial: !0
}, Yh = {
  tokenize: qv,
  partial: !0
}, zv = {
  tokenize: Kv,
  partial: !0
}, Zh = {
  name: "wwwAutolink",
  tokenize: _v,
  previous: Jh
}, Qh = {
  name: "protocolAutolink",
  tokenize: Wv,
  previous: ep
}, Xt = {
  name: "emailAutolink",
  tokenize: jv,
  previous: tp
}, It = {};
function Bv() {
  return {
    text: It
  };
}
let hn = 48;
for (; hn < 123; )
  It[hn] = Xt, hn++, hn === 58 ? hn = 65 : hn === 91 && (hn = 97);
It[43] = Xt;
It[45] = Xt;
It[46] = Xt;
It[95] = Xt;
It[72] = [Xt, Qh];
It[104] = [Xt, Qh];
It[87] = [Xt, Zh];
It[119] = [Xt, Zh];
function jv(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(f) {
    return !zs(f) || !tp.call(i, i.previous) || il(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return zs(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(zv, d, c)(f) : f === 45 || f === 95 || Qa(f) ? (s = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return s && r && Li(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function _v(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !Jh.call(i, i.previous) || il(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check($v, e.attempt(Kh, e.attempt(Xh, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function Wv(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(f) {
    return (f === 72 || f === 104) && ep.call(i, i.previous) && !il(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (Li(f) && r.length < 5)
      return r += String.fromCodePoint(f), e.consume(f), a;
    if (f === 58) {
      const h = r.toLowerCase();
      if (h === "http" || h === "https")
        return e.consume(f), l;
    }
    return n(f);
  }
  function l(f) {
    return f === 47 ? (e.consume(f), s ? c : (s = !0, l)) : n(f);
  }
  function c(f) {
    return f === null || qb(f) || rt(f) || Dn(f) || ao(f) ? n(f) : e.attempt(Kh, e.attempt(Xh, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function Uv(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function Hv(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(Yh, l, a)(c) : c === null || rt(c) || Dn(c) || c !== 45 && ao(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function Gv(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(Yh, t, s)(o) : o === null || rt(o) || Dn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function qv(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || rt(a) || Dn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || rt(a) || Dn(a) ? t(a) : i(a);
  }
  function s(a) {
    return Li(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : Li(a) ? (e.consume(a), o) : n(a);
  }
}
function Kv(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Qa(s) ? n(s) : t(s);
  }
}
function Jh(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || rt(e);
}
function ep(e) {
  return !Li(e);
}
function tp(e) {
  return !(e === 47 || zs(e));
}
function zs(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Qa(e);
}
function il(e) {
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
function Xv(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function jt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return Bt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Bt(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Yv = {
  partial: !0,
  tokenize: Zv
};
function Zv(e, t, n) {
  return i;
  function i(s) {
    return Bt(s) ? jt(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || Yn(s) ? t(s) : n(s);
  }
}
const Qv = {
  tokenize: s2,
  partial: !0
};
function Jv() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: i2,
        continuation: {
          tokenize: r2
        },
        exit: o2
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: n2
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: e2,
        resolveTo: t2
      }
    }
  };
}
function e2(e, t, n) {
  const i = this;
  let r = i.events.length;
  const s = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o;
  for (; r--; ) {
    const l = i.events[r][1];
    if (l.type === "labelImage") {
      o = l;
      break;
    }
    if (l.type === "gfmFootnoteCall" || l.type === "labelLink" || l.type === "label" || l.type === "image" || l.type === "link")
      break;
  }
  return a;
  function a(l) {
    if (!o || !o._balanced)
      return n(l);
    const c = Ki(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function t2(e, t) {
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
  const s = {
    type: "gfmFootnoteCallString",
    start: Object.assign({}, r.end),
    end: Object.assign({}, e[e.length - 1][1].start)
  }, o = {
    type: "chunkString",
    contentType: "string",
    start: Object.assign({}, s.start),
    end: Object.assign({}, s.end)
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
    ["enter", s, t],
    ["enter", o, t],
    ["exit", o, t],
    ["exit", s, t],
    // The ending (`]`, properly parsed and labelled).
    e[e.length - 2],
    e[e.length - 1],
    ["exit", i, t]
  ];
  return e.splice(n, e.length - n + 1, ...a), e;
}
function n2(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let s = 0, o;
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
      s > 999 || // Closing brace with nothing.
      f === 93 && !o || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      f === null || f === 91 || rt(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(Ki(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return rt(f) || (o = !0), s++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), s++, c) : c(f);
  }
}
function i2(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let s, o = 0, a;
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
      o > 999 || // Closing brace with nothing.
      p === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      p === null || p === 91 || rt(p)
    )
      return n(p);
    if (p === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = Ki(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return rt(p) || (a = !0), o++, e.consume(p), p === 92 ? f : d;
  }
  function f(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), o++, d) : d(p);
  }
  function h(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(s) || r.push(s), jt(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function r2(e, t, n) {
  return e.check(Yv, t, e.attempt(Qv, t, n));
}
function o2(e) {
  e.exit("gfmFootnoteDefinition");
}
function s2(e, t, n) {
  const i = this;
  return jt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function a2(e) {
  let n = (e || {}).singleTilde;
  const i = {
    name: "strikethrough",
    tokenize: s,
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
  function r(o, a) {
    let l = -1;
    for (; ++l < o.length; )
      if (o[l][0] === "enter" && o[l][1].type === "strikethroughSequenceTemporary" && o[l][1]._close) {
        let c = l;
        for (; c--; )
          if (o[c][0] === "exit" && o[c][1].type === "strikethroughSequenceTemporary" && o[c][1]._open && // If the sizes are the same:
          o[l][1].end.offset - o[l][1].start.offset === o[c][1].end.offset - o[c][1].start.offset) {
            o[l][1].type = "strikethroughSequence", o[c][1].type = "strikethroughSequence";
            const d = {
              type: "strikethrough",
              start: Object.assign({}, o[c][1].start),
              end: Object.assign({}, o[l][1].end)
            }, f = {
              type: "strikethroughText",
              start: Object.assign({}, o[c][1].end),
              end: Object.assign({}, o[l][1].start)
            }, h = [["enter", d, a], ["enter", o[c][1], a], ["exit", o[c][1], a], ["enter", f, a]], m = a.parser.constructs.insideSpan.null;
            m && Ar(h, h.length, 0, Xv(m, o.slice(c + 1, l), a)), Ar(h, h.length, 0, [["exit", f, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", d, a]]), Ar(o, c - 1, l - c + 3, h), l = c + h.length - 2;
            break;
          }
      }
    for (l = -1; ++l < o.length; )
      o[l][1].type === "strikethroughSequenceTemporary" && (o[l][1].type = "data");
    return o;
  }
  function s(o, a, l) {
    const c = this.previous, d = this.events;
    let f = 0;
    return h;
    function h(p) {
      return c === 126 && d[d.length - 1][1].type !== "characterEscape" ? l(p) : (o.enter("strikethroughSequenceTemporary"), m(p));
    }
    function m(p) {
      const g = Wr(c);
      if (p === 126)
        return f > 1 ? l(p) : (o.consume(p), f++, m);
      if (f < 2 && !n) return l(p);
      const y = o.exit("strikethroughSequenceTemporary"), w = Wr(p);
      return y._open = !w || w === 2 && !!g, y._close = !g || g === 2 && !!w, a(p);
    }
  }
}
class l2 {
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
    c2(this, t, n, i);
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
    if (this.map.sort(function(s, o) {
      return s[0] - o[0];
    }), this.map.length === 0)
      return;
    let n = this.map.length;
    const i = [];
    for (; n > 0; )
      n -= 1, i.push(t.slice(this.map[n][0] + this.map[n][1]), this.map[n][2]), t.length = this.map[n][0];
    i.push(t.slice()), t.length = 0;
    let r = i.pop();
    for (; r; ) {
      for (const s of r)
        t.push(s);
      r = i.pop();
    }
    this.map.length = 0, this.index.clear();
  }
}
function c2(e, t, n, i) {
  if (n === 0 && i.length === 0)
    return;
  const r = e.index.get(t);
  if (r) {
    r[1] += n, r[2].push(...i);
    return;
  }
  const s = [t, n, i];
  e.map.push(s), e.index.set(t, s);
}
function u2(e, t) {
  let n = !1;
  const i = [];
  for (; t < e.length; ) {
    const r = e[t];
    if (n) {
      if (r[0] === "enter")
        r[1].type === "tableContent" && i.push(e[t + 1][1].type === "tableDelimiterMarker" ? "left" : "none");
      else if (r[1].type === "tableContent") {
        if (e[t - 1][1].type === "tableDelimiterMarker") {
          const s = i.length - 1;
          i[s] = i[s] === "left" ? "center" : "right";
        }
      } else if (r[1].type === "tableDelimiterRow")
        break;
    } else r[0] === "enter" && r[1].type === "tableDelimiterRow" && (n = !0);
    t += 1;
  }
  return i;
}
function d2() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: f2,
        resolveAll: h2
      }
    }
  };
}
function f2(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(k) {
    let z = i.events.length - 1;
    for (; z > -1; ) {
      const {
        type: oe
      } = i.events[z][1];
      if (oe === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      oe === "linePrefix")
        z--;
      else
        break;
    }
    const H = z > -1 ? i.events[z][1].type : null, B = H === "tableHead" || H === "tableRow" ? P : l;
    return B === P && i.parser.lazy[i.now().line] ? n(k) : B(k);
  }
  function l(k) {
    return e.enter("tableHead"), e.enter("tableRow"), c(k);
  }
  function c(k) {
    return k === 124 || (o = !0, s += 1), d(k);
  }
  function d(k) {
    return k === null ? n(k) : Yn(k) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(k), e.exit("lineEnding"), m) : n(k) : Bt(k) ? jt(e, d, "whitespace")(k) : (s += 1, o && (o = !1, r += 1), k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), o = !0, d) : (e.enter("data"), f(k)));
  }
  function f(k) {
    return k === null || k === 124 || rt(k) ? (e.exit("data"), d(k)) : (e.consume(k), k === 92 ? h : f);
  }
  function h(k) {
    return k === 92 || k === 124 ? (e.consume(k), f) : f(k);
  }
  function m(k) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(k) : (e.enter("tableDelimiterRow"), o = !1, Bt(k) ? jt(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(k) : p(k));
  }
  function p(k) {
    return k === 45 || k === 58 ? y(k) : k === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), g) : T(k);
  }
  function g(k) {
    return Bt(k) ? jt(e, y, "whitespace")(k) : y(k);
  }
  function y(k) {
    return k === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), w) : k === 45 ? (s += 1, w(k)) : k === null || Yn(k) ? N(k) : T(k);
  }
  function w(k) {
    return k === 45 ? (e.enter("tableDelimiterFiller"), M(k)) : T(k);
  }
  function M(k) {
    return k === 45 ? (e.consume(k), M) : k === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(k), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(k));
  }
  function v(k) {
    return Bt(k) ? jt(e, N, "whitespace")(k) : N(k);
  }
  function N(k) {
    return k === 124 ? p(k) : k === null || Yn(k) ? !o || r !== s ? T(k) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(k)) : T(k);
  }
  function T(k) {
    return n(k);
  }
  function P(k) {
    return e.enter("tableRow"), C(k);
  }
  function C(k) {
    return k === 124 ? (e.enter("tableCellDivider"), e.consume(k), e.exit("tableCellDivider"), C) : k === null || Yn(k) ? (e.exit("tableRow"), t(k)) : Bt(k) ? jt(e, C, "whitespace")(k) : (e.enter("data"), S(k));
  }
  function S(k) {
    return k === null || k === 124 || rt(k) ? (e.exit("data"), C(k)) : (e.consume(k), k === 92 ? E : S);
  }
  function E(k) {
    return k === 92 || k === 124 ? (e.consume(k), S) : S(k);
  }
}
function h2(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new l2();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (lu(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, f = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", d, t]])), r = p.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], f = fr(h, t, s, r, void 0, f), s = [0, 0, 0, 0]), o[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], f = fr(h, t, s, r, void 0, f)), s = o, o = [s[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], f = fr(h, t, s, r, n, f)) : o[1] !== 0 && (f = fr(h, t, o, r, n, f)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && lu(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = u2(t.events, n));
  }
  return e;
}
function fr(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, _n(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = _n(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = _n(t.events, n[2]), d = _n(t.events, n[3]), f = {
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
  return r !== void 0 && (s.end = Object.assign({}, _n(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function lu(e, t, n, i, r) {
  const s = [], o = _n(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function _n(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const p2 = {
  name: "tasklistCheck",
  tokenize: g2
};
function m2() {
  return {
    text: {
      91: p2
    }
  };
}
function g2(e, t, n) {
  const i = this;
  return r;
  function r(l) {
    return (
      // Exit if there’s stuff before.
      i.previous !== null || // Exit if not in the first content that is the first child of a list
      // item.
      !i._gfmTasklistFirstContentOfListItem ? n(l) : (e.enter("taskListCheck"), e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), s)
    );
  }
  function s(l) {
    return rt(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Yn(l) ? t(l) : Bt(l) ? e.check({
      tokenize: x2
    }, t, n)(l) : n(l);
  }
}
function x2(e, t, n) {
  return jt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function y2(e) {
  return Fv([
    Bv(),
    Jv(),
    a2(e),
    d2(),
    m2()
  ]);
}
const b2 = {};
function w2(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || b2, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(y2(n)), s.push(Lv()), o.push(Vv(n));
}
const v2 = ["img"], k2 = {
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
}, M2 = [w2];
function IN({ content: e, streaming: t = !1 }) {
  const n = Ee(
    () => /* @__PURE__ */ u(
      mm,
      {
        skipHtml: !0,
        remarkPlugins: M2,
        disallowedElements: v2,
        components: k2,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ u("div", { className: $(t && "md-streaming"), children: n });
}
const N2 = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function S2(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function cu({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function ON({ spec: e }) {
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ b("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(q, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ b("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ b("div", { children: [
          /* @__PURE__ */ b("dt", { className: "sr-only", children: [
            re(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ u("dd", { children: /* @__PURE__ */ b("details", { className: "group", children: [
            /* @__PURE__ */ b("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 break-words", children: re(t.name) }),
              /* @__PURE__ */ b("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ b("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ u(q, { name: "chevron-down" }) })
              ] })
            ] }),
            /* @__PURE__ */ b("figure", { className: "flex flex-col gap-1.5 py-1", children: [
              n.preview && /* @__PURE__ */ u(
                "img",
                {
                  className: "max-h-40 w-full rounded-control border border-line-soft bg-white object-contain",
                  src: `data:image/jpeg;base64,${n.preview}`,
                  alt: `Drawing detail on page ${n.page}, ${n.leader} leader`
                }
              ),
              /* @__PURE__ */ b("figcaption", { className: "text-xs leading-4 text-ink-soft", children: [
                re(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = S2(t);
        return /* @__PURE__ */ b(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: re(t.name) }),
              /* @__PURE__ */ b("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: N2[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(cu, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(cu, { children: `${e.params.length} setting${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: re(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function T2(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function $N({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = T2(e), c = e.provisional && n;
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ b("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(q, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ b("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: re(e.name) }),
        l ? /* @__PURE__ */ b("span", { className: "mono-value text-muted line-through", children: [
          e.previous_value_mm,
          " mm"
        ] }) : null,
        /* @__PURE__ */ b("span", { className: "mono-value text-ink", children: [
          e.value_mm,
          " mm"
        ] })
      ] }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      c || i ? /* @__PURE__ */ b("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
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
      a.length > 0 ? /* @__PURE__ */ b("div", { className: "mt-1 flex items-center gap-2 rounded-[6px] bg-warn-wash px-2.5 py-1.5", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-warn" }),
        /* @__PURE__ */ u("span", { className: "text-caption min-w-0 flex-1 truncate text-warn", children: a.length === 1 ? `${a[0]} is stale` : `${a.length} parts stale · ${a.join(", ")}` }),
        r ? /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: () => r(a),
            disabled: s,
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft disabled:opacity-60",
            children: s ? "Rebuilding…" : "Rebuild"
          }
        ) : null
      ] }) : null
    ] })
  ] });
}
function zN(e) {
  const t = /* @__PURE__ */ new Set();
  let n = [];
  for (const { id: i, role: r, payload: s } of e)
    if (r === "user") n = [];
    else if (s?.type === "designs") n.push({ id: i, part: s.part_name });
    else if (s?.tool === "write_part_source" || s?.tool === "edit_part_source") {
      if (s.type === "step" && s.step.status === "failed") continue;
      const o = s.type === "build" ? s.build.part_name : s.type === "step" ? s.step.object : null;
      for (const a of n) (!a.part || a.part === o) && t.add(a.id);
    }
  return t;
}
function BN({ designs: e, onChoose: t }) {
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ u("span", { className: "text-label text-ink", children: t ? "Choose a design" : "Two designs" }) }),
    /* @__PURE__ */ u("div", { className: "grid grid-cols-2 divide-x divide-line-soft", children: e.map((n, i) => /* @__PURE__ */ b("div", { className: "flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3", children: [
      /* @__PURE__ */ u(
        "img",
        {
          src: `data:image/png;base64,${n.picture}`,
          alt: n.method,
          className: "aspect-[4/3] w-full rounded-control bg-raised object-contain"
        }
      ),
      /* @__PURE__ */ b("span", { className: "text-xs leading-4 text-ink", children: [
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
const C2 = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, A2 = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, ge = ra(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ b(
    "button",
    {
      ref: c,
      type: a,
      className: $(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        C2[t],
        t !== "accent" && "disabled:opacity-50",
        A2[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(q, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ u(q, { name: r }) : null
      ]
    }
  );
});
function Xi({
  icon: e,
  label: t,
  active: n = !1,
  className: i,
  ...r
}) {
  return /* @__PURE__ */ b(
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
        /* @__PURE__ */ u(q, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const P2 = he.out;
function Bs({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  className: s
}) {
  const o = ft(), a = ye(), l = I([]), [c, d] = O(null), f = e.findIndex((y) => y.value === n), h = f < 0 && n ? 0 : f, m = c ?? Math.max(h, 0), p = (y) => {
    const w = (y + e.length) % e.length;
    l.current[w]?.focus();
  }, g = (y) => {
    y !== n && (An("toggle"), i(y));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (y) => {
        y.currentTarget.contains(y.relatedTarget) || d(null);
      },
      className: $(
        "chrome grid grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r ? "auto-cols-auto" : "auto-cols-fr",
        s
      ),
      children: e.map((y, w) => /* @__PURE__ */ b(
        "button",
        {
          ref: (M) => {
            l.current[w] = M;
          },
          type: "button",
          role: "radio",
          "aria-checked": w === h,
          tabIndex: w === m ? 0 : -1,
          onFocus: () => d(w),
          onClick: () => g(y.value),
          onKeyDown: (M) => {
            if (M.key === "ArrowRight" || M.key === "ArrowDown") p(w + 1);
            else if (M.key === "ArrowLeft" || M.key === "ArrowUp") p(w - 1);
            else if (M.key === "Home") p(0);
            else if (M.key === "End") p(e.length - 1);
            else if (M.key === "Enter" || M.key === " ") g(y.value);
            else return;
            M.preventDefault();
          },
          className: $(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            r ? "px-2" : "px-2.5",
            w === h ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            w === h ? /* @__PURE__ */ u(
              J.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: a ? 0 : te.settle, ease: P2 },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ u("span", { className: "relative", children: y.label })
          ]
        },
        y.value
      ))
    }
  );
}
const E2 = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], D2 = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function jN(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function _N({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, s] = O(""), [o, a] = O(null), [l, c] = O(""), [d, f] = O(null), [h, m] = O(null), p = e.filter((P) => P.state !== "open"), g = e.find((P) => P.state === "open"), [y, w] = O(g?.id);
  if (g && y !== g.id && (w(g.id), s(""), f(null)), !g) return null;
  const M = o ?? g.unit, v = h === g.id || !!i, N = async (P) => {
    if (!(!t || v)) {
      m(g.id), f(null);
      try {
        await t(g, P);
      } catch (C) {
        f(C instanceof Error ? C.message : String(C));
      } finally {
        m(null);
      }
    }
  }, T = (P) => {
    P.preventDefault(), r.trim() && N({ size: r.trim(), unit: M, how: l || void 0 });
  };
  return /* @__PURE__ */ b("section", { "aria-label": `Size needed: ${re(g.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: p.map((P) => /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: re(P.name) }),
      /* @__PURE__ */ b("dd", { className: "mono-value text-ink", children: [
        P.state === "guessed" ? "~" : "",
        P.value_mm,
        " mm"
      ] })
    ] }, P.id)) }) : null,
    /* @__PURE__ */ b("form", { onSubmit: T, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "text-label truncate text-ink", children: re(g.name) }),
        /* @__PURE__ */ b("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ b("span", { className: "text-caption text-muted", children: [
            p.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${re(g.name)}`,
              disabled: v,
              onClick: () => {
                N({ skip: !0 });
              },
              className: "text-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ b("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ b("div", { className: "flex flex-col gap-[3px]", children: [
          g.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${g.diagram}`, alt: `Where to measure ${re(g.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: g.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: g.why })
        ] }),
        t ? /* @__PURE__ */ b(X, { children: [
          /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ b("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${re(g.name)} in ${M === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: M === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (P) => {
                    s(P.target.value), f(null);
                  },
                  className: $(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Bs, { label: "Unit", options: E2, value: M, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Bs, { label: "Measured with", options: D2, value: l, onValueChange: c }),
          /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(ge, { type: "submit", variant: "accent", size: "md", disabled: v || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ b("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ b(ge, { className: "grow whitespace-nowrap", disabled: v, onClick: () => {
                N({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(ge, { className: "grow whitespace-nowrap", disabled: v, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
const WN = "3D printer";
function UN(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const Uo = 1e4, uu = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), du = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function R2(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(Mn.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], d = uu(n.count);
  for (let T = 0; T < n.count; T++) {
    const P = a[T] = Math.round(n.getX(T) * Uo), C = l[T] = Math.round(n.getY(T) * Uo), S = c[T] = Math.round(n.getZ(T) * Uo);
    let E = du(P, C, S) & d.length - 1;
    for (; d[E] >= 0; E = E + 1 & d.length - 1) {
      const k = d[E];
      if (a[k] === P && l[k] === C && c[k] === S) break;
    }
    d[E] < 0 && (d[E] = T), o[T] = d[E];
  }
  const f = uu(r), h = new Int32Array(r), m = new Int32Array(r), p = new Float64Array(r * 3), g = new Uint8Array(r);
  let y = 0;
  const w = (T, P) => {
    let C = du(o[T], o[P], 0) & f.length - 1;
    for (; f[C] >= 0; C = C + 1 & f.length - 1) {
      const S = f[C];
      if (o[h[S]] === o[T] && o[m[S]] === o[P]) break;
    }
    return C;
  }, M = [], v = (T, P) => M.push(n.getX(T), n.getY(T), n.getZ(T), n.getX(P), n.getY(P), n.getZ(P)), N = [0, 0, 0];
  for (let T = 0; T + 2 < r; T += 3) {
    for (let V = 0; V < 3; V++) N[V] = i ? i.getX(T + V) : T + V;
    const [P, C, S] = N;
    if (o[P] === o[C] || o[C] === o[S] || o[S] === o[P]) continue;
    const [E, k, z] = [n.getX(S) - n.getX(C), n.getY(S) - n.getY(C), n.getZ(S) - n.getZ(C)], [H, B, oe] = [n.getX(P) - n.getX(C), n.getY(P) - n.getY(C), n.getZ(P) - n.getZ(C)];
    let [j, ie, Y] = [k * oe - z * B, z * H - E * oe, E * B - k * H];
    const G = Math.sqrt(j * j + ie * ie + Y * Y);
    G > 0 && ([j, ie, Y] = [j / G, ie / G, Y / G]);
    for (let V = 0; V < 3; V++) {
      const [Z, se] = [N[V], N[(V + 1) % 3]], pe = f[w(se, Z)];
      if (pe >= 0 && g[pe]) {
        j * p[pe * 3] + ie * p[pe * 3 + 1] + Y * p[pe * 3 + 2] <= s && v(Z, se), g[pe] = 0;
        continue;
      }
      const ot = w(Z, se);
      f[ot] >= 0 || (f[ot] = y, h[y] = Z, m[y] = se, p.set([j, ie, Y], y * 3), g[y++] = 1);
    }
  }
  for (let T = 0; T < y; T++) g[T] && v(h[T], m[T]);
  return new Float32Array(M);
}
const Fi = 256, L2 = Fi * 8, fu = /* @__PURE__ */ new WeakMap();
function V2(e) {
  const t = fu.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (Fi * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + Fi * 3, i.count); o < c; o++) {
      const d = i.getX(o);
      for (let f = 0; f < 3; f++) {
        const h = n.getComponent(d, f);
        h < a[f] && (a[f] = h), h > l[f] && (l[f] = h);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return fu.set(e, r), r;
}
function hu(e, t, { origin: n, direction: i }) {
  let [r, s] = [0, 1 / 0];
  for (let o = 0; o < 3; o++) {
    const a = n.getComponent(o), l = i.getComponent(o);
    if (l === 0) {
      if (a < e[t + o] || a > e[t + 3 + o]) return !1;
      continue;
    }
    const [c, d] = [(e[t + o] - a) / l, (e[t + 3 + o] - a) / l];
    r = Math.max(r, Math.min(c, d)), s = Math.min(s, Math.max(c, d));
  }
  return r <= s;
}
function F2(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < L2 * 3) return Te.prototype.raycast.call(this, e, t);
  const r = V2(n), s = new gm().copy(e.ray).applyMatrix4(new ei().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!hu(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && hu(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * Fi * 3, count: (l / 6 + 1 - c) * Fi * 3 }, Te.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const Oe = {
  stage: 15069435,
  part: 16732720,
  // What the part is shown with: a sage no part wears, so it never reads as something to print.
  context: 11121826,
  // Text is the second filament.
  text: 16053751,
  gridMinor: 13623537,
  gridMajor: 12374760,
  gridBorder: 10467021,
  accent: 16732720,
  fail: 13570600,
  warn: 14714624,
  // A reference mesh laid over the part.
  ghost: 12158274,
  // Every other piece of a part cut to fit the bed: the accent's darker neighbour, so the
  // cuts read without any piece looking like a second filament.
  pieceAlt: 12139038,
  // An edge polish left sharp: the one cool color on the stage, so it reads against the
  // red part, the amber and red findings, and both stage grounds.
  sharp: 5088255,
  // Hardware is metal: brass inserts and dark steel screws, and an O-ring's black rubber.
  // A bulb is warm glass, drawn see-through.
  brass: 11897147,
  steel: 5988458,
  rubber: 2631724,
  bulb: 15777109
}, js = [Oe.part, 15131096, 5212803, 9202334, 5991296, 12159594], Ii = () => Pn() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Oe.stage, gridMinor: Oe.gridMinor, gridMajor: Oe.gridMajor, gridBorder: Oe.gridBorder }, I2 = { fail: 0.4, warn: 0.38 }, O2 = 0.62, $2 = 25, np = (e, t) => e === "fail" ? t.fail : t.warn, yi = (e, t) => {
  const n = new Vn();
  return n.setAttribute("position", new on(new Float32Array(e), 3)), new Si(n, t);
};
function z2([e, t], n = 10) {
  const i = e / 2, r = t / 2, s = n > 0 ? n : 10, o = s * 5, a = [], l = [];
  for (let m = s; m < i; m += s)
    (m % o === 0 ? l : a).push(m, -r, 0, m, r, 0, -m, -r, 0, -m, r, 0);
  for (let m = s; m < r; m += s)
    (m % o === 0 ? l : a).push(-i, m, 0, i, m, 0, -i, -m, 0, i, -m, 0);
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
  ], f = Ii(), h = new Ne();
  return h.add(
    yi(a, new _t({ color: f.gridMinor, toneMapped: !1 })),
    yi(l, new _t({ color: f.gridMajor, toneMapped: !1 })),
    yi(d, new _t({ color: f.gridBorder, toneMapped: !1 })),
    yi(c, new _t({ color: Oe.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), h;
}
function B2(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((d) => i / (t * d) <= 30) ?? 250), s = r / 2, o = Ii(), a = new Ne(), l = [new Wt(o.gridMinor), new Wt(o.gridMajor)].map((d) => ({ color: d, points: [], shades: [] })), c = Math.floor(i / r);
  for (let d = -c; d <= c; d++) {
    const { color: f, points: h, shades: m } = l[d % 5 === 0 ? 1 : 0], p = d * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const y = [g * s, (g + 1) * s], w = y.map((M) => Mn.clamp((i - Math.hypot(p, M)) / (i - n), 0, 1));
      if (!(!w[0] && !w[1])) {
        h.push(p, y[0], 0, p, y[1], 0, y[0], p, 0, y[1], p, 0);
        for (const M of [...w, ...w]) m.push(f.r, f.g, f.b, M);
      }
    }
  }
  for (const { points: d, shades: f } of l) {
    const h = yi(d, new _t({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    h.geometry.setAttribute("color", new on(new Float32Array(f), 4)), a.add(h);
  }
  return a;
}
function j2(e) {
  const t = new Ne(), n = new We({ color: Ii().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new Te(new Jr(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
const hr = 1.2;
function _2(e) {
  const t = new Te(
    new vd(1, hr, hr),
    new We({ color: Oe.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + hr * 2, hr / 2), t;
}
const ip = (e) => {
  const t = e.getSize(new L());
  return Math.max(t.x, t.y, t.z) || 10;
}, pu = [0.8, 0.64], W2 = new L(0.7, -0.75, 0.6);
function Oi(e, t, n, i = W2) {
  const r = n.getCenter(new L()), s = ip(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new L().setFromMatrixColumn(e.matrixWorld, 0), l = new L().setFromMatrixColumn(e.matrixWorld, 1), c = new L().setFromMatrixColumn(e.matrixWorld, 2);
  let d = s / 2;
  const f = new L();
  for (let h = 0; h < 8; h++) {
    f.set(h & 1 ? n.max.x : n.min.x, h & 2 ? n.max.y : n.min.y, h & 4 ? n.max.z : n.min.z).sub(r);
    const m = f.dot(c);
    d = Math.max(
      d,
      m + Math.abs(f.dot(a)) / (o * e.aspect * pu[0]),
      m + Math.abs(f.dot(l)) / (o * pu[1])
    );
  }
  e.position.copy(r).addScaledVector(c, d), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function U2(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function rp(e, t, n) {
  const i = ip(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function op(e, t) {
  return e.updateMatrixWorld(), new vm().setFromProjectionMatrix(
    new ei().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const H2 = /^color-([0-9a-f]{6})-/, G2 = /^piece-\d+-1$/, q2 = /^hardware-(brass|steel|rubber|bulb)$/, rl = (e) => q2.test(e), Ke = (e) => e === "context" || rl(e);
function sp(e) {
  const t = H2.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const K2 = /^body-\d+-(\d+)$/, _s = (e) => e.userData.color;
function X2(e) {
  const t = e.filter(({ paint: o }) => !Ke(o)), n = /* @__PURE__ */ new Map(), i = ({ part: o, index: a }) => o || `#${a}`, r = t.flatMap(({ piece: o }) => o ?? []).sort((o, a) => o.index - a.index);
  for (const o of r) n.has(i(o)) || n.set(i(o), n.size);
  const s = t.some(({ paint: o }) => sp(o) !== null);
  return e.map(({ paint: o, piece: a }) => {
    if (s || o === "text" || Ke(o)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % js.length : a.index % 2;
    const l = K2.exec(o);
    return l ? Number(l[1]) % js.length : null;
  });
}
const Y2 = 1.15, Z2 = (e) => new Cn().setPositions(R2(e, $2)), ap = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, km).l < 0.2, Q2 = 0.42;
function Ws(e, t = Q2) {
  const n = new Wt(e);
  return ap(n) ? n.lerp(new Wt(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function J2(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, d, f] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: f === void 0 ? void 0 : { part: d, index: Number(f) } };
  }), s = X2(r), o = new Ne(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: d, piece: f } = r[l], h = c.geometry;
    h.attributes.normal || h.computeVertexNormals();
    const m = new wd({
      // Flat and matte: printed plastic, no specular sheen over the accent.
      metalness: 0,
      roughness: 0.85,
      // Pushed back a hair so the edge overlay draws without z-fighting the surface.
      polygonOffset: !0,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      clippingPlanes: [t],
      // The shadow is of what is left standing.
      clipShadows: !0
    });
    h.attributes.color && (m.vertexColors = !0);
    const p = new Te(h, m);
    p.raycast = F2;
    for (const y of [].concat(c.material)) y.dispose();
    p.name = d, c.updateWorldMatrix(!0, !1), p.applyMatrix4(c.matrixWorld), f && (p.userData.piece = f), typeof c.userData.body == "number" && (p.userData.body = c.userData.body), o.add(p);
    const g = (y) => {
      a.has(h) || a.set(h, Z2(h)), p.add(new Nt(a.get(h), new nn({ color: y, linewidth: Y2, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (rl(d)) {
      const y = d === "hardware-bulb", w = d === "hardware-brass" ? n.brass : d === "hardware-rubber" ? n.rubber : y ? n.bulb : n.steel;
      m.color.setHex(w), m.roughness = d === "hardware-rubber" ? 0.8 : 0.45, y ? (m.transparent = !0, m.opacity = 0.45, m.depthWrite = !1, m.emissive.setHex(n.bulb), m.emissiveIntensity = 0.4) : p.castShadow = p.receiveShadow = !0, g(Ws(w));
      const M = new Te(
        h,
        new We({ color: w, transparent: !0, opacity: 0.35, depthFunc: xm, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      M.renderOrder = 2, p.add(M);
    } else if (d === "context")
      m.color.setHex(n.context), m.transparent = !0, m.opacity = ek, m.side = Ln;
    else {
      const y = s[l], w = sp(d) ?? (d === "text" ? n.text : G2.test(d) ? n.pieceAlt : y !== null ? js[y] : n.part);
      p.userData.color = w, m.color.setHex(w), p.castShadow = p.receiveShadow = !0, c.userData.sculpted || g(Ws(w));
    }
  }
  return o;
}
const ek = 0.9, tk = 0.16;
function mu(e, t) {
  for (const n of Zi(e)) {
    const { material: i } = n;
    i.transparent !== t && (i.transparent = t, i.opacity = t ? tk : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Yi = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !Ke(t.name));
function nk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Yi(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function ik(e, t) {
  for (const n of Yi(e)) n.visible = !t.includes(n.userData.piece.index);
}
const lp = (e, t) => Yi(e).filter((n) => n.visible && n.userData.piece.index === t), rk = 0.06, ok = 0.25, pr = 1e-3;
function sk(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new L();
  for (const r of e) {
    r.geometry.boundingBox || r.geometry.computeBoundingBox();
    const { min: s, max: o } = r.geometry.boundingBox, a = r.userData.piece.index, l = n.get(a) ?? { lo: [1 / 0, 1 / 0, 1 / 0], hi: [-1 / 0, -1 / 0, -1 / 0] };
    for (let c = 0; c < 8; c++)
      i.set(c & 1 ? o.x : s.x, c & 2 ? o.y : s.y, c & 4 ? o.z : s.z), t.forEach((d, f) => {
        const h = i.dot(d);
        l.lo[f] = Math.min(l.lo[f], h), l.hi[f] = Math.max(l.hi[f], h);
      });
    n.set(a, l);
  }
  return n;
}
const ak = (e, t) => e.lo[0] < t.hi[0] - pr && t.lo[0] < e.hi[0] - pr && e.lo[1] < t.hi[1] - pr && t.lo[1] < e.hi[1] - pr, gu = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function cp(e, t, n = [0, 0, 1]) {
  const i = Yi(e), r = new L(...n).normalize(), s = new L().crossVectors(r, Math.abs(r.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), o = [s, new L().crossVectors(r, s), r], a = sk(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((y) => y.lo[g]))), d = [0, 1, 2].map((g) => Math.max(...l.map((y) => y.hi[g]))), f = rk * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([g, y], [w, M]) => y.lo[2] - M.lo[2] || gu(M) - gu(y) || g - w
  ), m = /* @__PURE__ */ new Map();
  for (const [g, y] of h) {
    let w = 0;
    for (const [M, v] of m) {
      const N = a.get(M);
      ak(y, N) && (w = Math.max(w, N.hi[2] + v + f - y.lo[2]));
    }
    m.set(g, w);
  }
  const p = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const g of i) {
    const y = g.userData.piece.index, w = a.get(y), M = [0, 1].map((v) => ((w.lo[v] + w.hi[v]) / 2 - p[v]) * ok);
    g.position.copy(o[0]).multiplyScalar(M[0]).addScaledVector(o[1], M[1]).addScaledVector(r, m.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function xu(e, t, n, i) {
  const s = t.intersectObjects(Zi(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const lk = 5592405, ck = 0.75;
function uk(e, t) {
  for (const n of Yi(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? lk : 0);
    for (const r of n.children) r instanceof Nt && r.material.color.copy(Ws(_s(n), i ? ck : void 0));
  }
}
const Zi = (e) => e.children.filter((t) => t.isMesh && !Ke(t.name) && t.name !== "target");
function dk(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Tt();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Tt();
  for (const a of Zi(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new L()), s = new L(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Er()) : new Er();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function Hr(e, t = !1) {
  const n = new Tt(), i = new L();
  for (const r of Zi(e)) {
    if (!t) {
      n.expandByObject(r);
      continue;
    }
    r.updateWorldMatrix(!0, !1);
    const { geometry: s } = r, { elements: o } = r.matrixWorld;
    if (o[0] === 1 && o[5] === 1 && o[10] === 1) {
      s.boundingBox || s.computeBoundingBox(), n.union(s.boundingBox.clone().applyMatrix4(r.matrixWorld));
      continue;
    }
    const a = s.getAttribute("position");
    for (let l = 0; l < a.count; l++) n.expandByPoint(i.fromBufferAttribute(a, l).applyMatrix4(r.matrixWorld));
  }
  return n;
}
const yu = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: bm
};
function fk(e, t) {
  const n = new We({
    ...yu,
    clippingPlanes: [t],
    side: ym,
    stencilFail: xo,
    stencilZFail: xo,
    stencilZPass: xo
  }), i = new We({
    ...yu,
    clippingPlanes: [t],
    side: wm,
    stencilFail: yo,
    stencilZFail: yo,
    stencilZPass: yo
  });
  return [n, i].map((r) => new Te(e.geometry, r));
}
function hk(e, t, n, i) {
  const r = new Vn();
  r.setAttribute("position", new on(new Float32Array(e), 3));
  const s = new We({
    color: np(t, i),
    transparent: !0,
    opacity: I2[t],
    side: Ln,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new Te(r, s);
}
function pk(e, t, n) {
  const i = new Vn();
  i.setAttribute("position", new on(new Float32Array(e), 3));
  const r = new Si(
    new oa(i, 1),
    new _t({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function mk(e, t, n, i, r) {
  const s = [];
  for (let f = 0; f + 5 < e.length; f += 3) s.push(...e.slice(f, f + 6));
  const o = new Vn();
  o.setAttribute("position", new on(new Float32Array(s), 3));
  const a = new Ne(), l = new Si(o, new _t({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new Si(
    o,
    new _t({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const d = new Te(new Bi(1, 12, 8), new We({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
const Ho = { color: Oe.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function gk(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new Te(new Bi(1, 12, 8), new We({ ...Ho, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let d = 0; d < e.length; d += 9) l.push(...e.subarray(d, d + 6));
    const c = new Nt(new Cn().setPositions(l), new nn({ ...Ho, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new Vn();
  o.setAttribute("position", new on(e.slice(), 3));
  const a = new Te(o, new We({ ...Ho, opacity: s, side: Ln, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function xk(e, t, n) {
  const i = new Ne(), r = (a, l, c, d) => {
    if (!a.length) return;
    const f = new Nt(new Cn().setPositions(a), new nn({ color: l, linewidth: c, opacity: d, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    f.renderOrder = 996, i.add(f);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, Pn() ? 10135221 : 4871523, 1.75, 1), r(o, Oe.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(ol(e[a].toArray(), "fail", n, Oe));
  return i;
}
function yk(e, t, n, i) {
  const r = new Ne();
  if (e.length === 0) return r;
  const s = new Bi(1, 12, 8), o = new We({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new Te(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Vn();
    c.setAttribute("position", new on(new Float32Array([...a, ...l]), 3));
    const d = new Si(
      c,
      new _t({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function ol(e, t, n, i) {
  const r = new We({ color: np(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new Te(new Bi(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const bk = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Me(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), bk(n.material));
  });
}
function Us(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function up(e, t, n, i = new ei()) {
  if ("axis" in e) {
    const r = new L(...e.origin);
    return i.makeRotationAxis(new L(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function wk(e, t) {
  const n = new ei();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? Us(t.track, i) : -1;
    t && r >= 0 ? up(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function fo(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function vk(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(fo) ? "mm" : "°";
}
function kk(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && fo(a)) {
    const l = a[0], c = a[a.length - 1], d = new L(c[3] - l[3], c[7] - l[7], c[11] - l[11]), f = i.localToWorld(i.worldToLocal(n.clone()).add(d)).project(r), h = n.clone().project(r), m = new Mt((f.x - h.x) * s / 2, (h.y - f.y) * o / 2);
    if (m.length() > 2) return m.setLength(Math.max(48, m.length()));
  }
  return new Mt(Math.min(260, s * 0.45), 0);
}
function Mk(e, t) {
  const n = bu(e, t.children.filter((i) => !Ke(i.name)));
  return n.path.length ? n : bu(e, t.children);
}
function bu(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((m) => "axis" in e ? Us(e, m) >= 0 : Us(e, m) === o), l = a.flatMap((m) => {
      const p = m.geometry.getAttribute("position"), g = Math.ceil(p.count / 4e3);
      return Array.from({ length: Math.ceil(p.count / g) }, (y, w) => new L().fromBufferAttribute(p, w * g));
    });
    if (!l.length) continue;
    const c = l.reduce((m, p) => m.add(p), new L()).divideScalar(l.length), d = new L();
    if ("axis" in e) {
      const m = new L(...e.axis).normalize(), p = new L(...e.origin), g = (v) => v.clone().sub(p).addScaledVector(m, -v.clone().sub(p).dot(m)), y = Math.max(...l.map((v) => g(v).length()));
      let w = g(c);
      w.length() < y * 0.05 && (w = g(l.reduce((v, N) => g(N).length() > g(v).length() ? N : v)));
      const M = l.map((v) => v.clone().sub(p).dot(m));
      d.copy(p).addScaledVector(m, (Math.min(...M) + Math.max(...M)) / 2).addScaledVector(w.normalize(), y * 1.12);
    } else {
      const m = e.matrices[o], p = m[i === n ? 0 : n], g = new L(p[3] - m[i][3], p[7] - m[i][7], p[11] - m[i][11]);
      fo(m) && g.length() ? (g.normalize(), d.copy(c).addScaledVector(g, Math.max(...l.map((y) => y.clone().sub(c).dot(g))) * 1.1)) : d.copy(l.reduce((y, w) => w.distanceTo(c) > y.distanceTo(c) ? w : y)).sub(c).multiplyScalar(1.05).add(c);
    }
    const f = e.positions.map((m, p) => d.clone().applyMatrix4(up(e, p, o))), h = f.reduce((m, p, g) => g ? m + p.distanceTo(f[g - 1]) : 0, 0);
    (!r || h > r.far) && (r = { path: f, far: h, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function Nk(e, t, n, i) {
  const r = (o) => Math.hypot(e[o].x - n, e[o].y - i);
  let s = t;
  for (const o of [1, -1]) {
    let a = 0, l = r(t);
    for (let c = t + o; c >= 0 && c < e.length; c += o) {
      a += Math.hypot(e[c].x - e[c - o].x, e[c].y - e[c - o].y);
      const d = r(c);
      if (d < r(s) && (s = c), l = Math.min(l, d), d > l + 40 && a > 60) break;
    }
  }
  return s;
}
const Sk = (e) => "matrices" in e && e.matrices.every(fo);
function Tk({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = I({ handle: null, tag: null }), o = I(null), a = I(!1), [l, c] = O(!1), d = () => {
    o.current = null, c(!1);
  }, f = (y) => (w) => {
    s.current[y] = w, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, h = Sk(t), m = vk(t), p = t.positions[n] !== t.at, g = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: f("handle"),
        type: "button",
        tabIndex: -1,
        "aria-hidden": "true",
        "data-motion": t.name,
        title: h ? "Drag to slide it" : "Drag to swing it",
        className: "group absolute top-0 left-0 z-20 grid size-8 cursor-grab touch-none place-items-center rounded-full outline-none active:cursor-grabbing pointer-coarse:size-11",
        style: { visibility: "hidden" },
        onPointerDown: (y) => {
          if (a.current = !1, y.button !== 0) return;
          const w = i()[n], M = y.currentTarget.offsetParent?.getBoundingClientRect();
          !w || !M || (y.currentTarget.setPointerCapture(y.pointerId), o.current = { id: y.pointerId, dx: w.x - (y.clientX - M.left), dy: w.y - (y.clientY - M.top), frame: n }, c(!0));
        },
        onPointerMove: (y) => {
          y.stopPropagation();
          const w = o.current, M = y.currentTarget.offsetParent?.getBoundingClientRect();
          if (!w || w.id !== y.pointerId || !M) return;
          const v = Nk(i(), w.frame, y.clientX - M.left + w.dx, y.clientY - M.top + w.dy);
          v !== w.frame && (w.frame = v, a.current = !0, r(v));
        },
        onPointerUp: (y) => {
          a.current && y.stopPropagation(), d();
        },
        onWheel: (y) => y.currentTarget.parentElement?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", y.nativeEvent)),
        onLostPointerCapture: d,
        onPointerCancel: d,
        children: /* @__PURE__ */ u("span", { className: "grid size-[18px] place-items-center rounded-full border border-panel-edge bg-ground text-ink-soft shadow-[var(--shadow-control)] transition-colors group-hover:border-ink group-hover:text-ink group-active:border-ink group-active:text-ink pointer-coarse:size-6", children: /* @__PURE__ */ u("svg", { width: "12", height: "12", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ u("path", { d: h ? "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" : "M2.6 12.6C5.6 7.2 14.4 7.2 17.4 12.6M2.2 8.6L2.6 12.6L6.5 12M17.8 8.6L17.4 12.6L13.5 12" }) }) })
      }
    ),
    /* @__PURE__ */ b(
      "div",
      {
        ref: f("tag"),
        "aria-hidden": "true",
        "data-motion-at": t.name,
        hidden: !l && !p,
        className: "mono-value pointer-events-none absolute top-0 left-0 z-30 rounded-[4px] border border-ink bg-ground px-2 py-1 text-ink",
        style: { visibility: "hidden" },
        children: [
          g,
          m === "mm" ? " mm" : "°"
        ]
      }
    )
  ] });
}
const sl = 5e3, Go = 1e4, qo = /* @__PURE__ */ new WeakMap();
function ai(e) {
  if (qo.has(e)) return qo.get(e);
  const { index: t } = e;
  let n = null;
  if (t) {
    const i = Int32Array.from({ length: e.getAttribute("position").count }, (l, c) => c), r = (l) => {
      for (; i[l] !== l; ) l = i[l] = i[i[l]];
      return l;
    };
    for (let l = 0; l < t.count; l += 3) {
      const c = r(t.getX(l));
      i[r(t.getX(l + 1))] = c, i[r(t.getX(l + 2))] = c;
    }
    const s = /* @__PURE__ */ new Map(), o = new Int32Array(t.count / 3), a = [];
    for (let l = 0; l < o.length; l++) {
      const c = r(t.getX(l * 3));
      let d = s.get(c);
      d === void 0 && (s.set(c, d = a.length), a.push([])), o[l] = d, a[d].push(l);
    }
    n = { of: o, faces: a, round: /* @__PURE__ */ new Map(), border: /* @__PURE__ */ new Map() };
  }
  return qo.set(e, n), n;
}
function ni(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const Xe = (e, t) => new L(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function dp(e) {
  const t = e.length, n = e.reduce((p, g) => p + g[0], 0) / t, i = e.reduce((p, g) => p + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [p, g] of e) {
    const [y, w] = [p - n, g - i], M = y * y + w * w;
    r += y * y, s += y * w, o += w * w, a += y * M, l += w * M;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [d, f] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], h = Math.sqrt(d * d + f * f + (r + o) / t), m = Math.max(...e.map(([p, g]) => Math.abs(Math.hypot(p - n - d, g - i - f) - h)));
  return { x: d + n, y: f + i, r: h, off: m };
}
function Ck(e) {
  const t = e.length / 9;
  if (t > sl) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let N = 0; N < t; N++) {
    const [T, P, C] = [Xe(e, N * 3), Xe(e, N * 3 + 1), Xe(e, N * 3 + 2)], S = P.sub(T).cross(C.sub(T));
    r.push(S.length()), i = Math.max(i, r[N]), n.push(S.normalize());
  }
  const s = n.filter((N, T) => r[T] > i * 1e-3);
  let o = new L();
  for (const N of s) {
    const T = new L().crossVectors(s[0], N);
    T.lengthSq() > o.lengthSq() && (o = T);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((N) => Math.abs(N) > 1e-3) < 0 && o.negate(), s.some((N) => Math.abs(N.dot(o)) > 4e-3))) return null;
  const l = new L().crossVectors(o, Math.abs(o.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), c = new L().crossVectors(o, l), d = [];
  let [f, h] = [1 / 0, -1 / 0];
  for (let N = 0; N < t * 3; N++) {
    const T = Xe(e, N);
    d.push([T.dot(l), T.dot(c)]), f = Math.min(f, T.dot(o)), h = Math.max(h, T.dot(o));
  }
  const m = dp(d);
  if (!m || m.off > 5e-3 + m.r * 5e-4) return null;
  const p = [...new Set(d.map(([N, T]) => Math.round(Math.atan2(T - m.y, N - m.x) * 18e3 / Math.PI) / 100))].sort((N, T) => N - T);
  if (p.length < 4) return null;
  const g = p.map((N, T) => (p[(T + 1) % p.length] - N + 360) % 360 || 360).sort((N, T) => T - N), y = g[0] < 60 && g[0] < g[1] * 1.8, w = Xe(e, 0).add(Xe(e, 1)).add(Xe(e, 2)).divideScalar(3), M = l.clone().multiplyScalar(m.x).addScaledVector(c, m.y), v = w.sub(M);
  return v.addScaledVector(o, -v.dot(o)), { axis: o, foot: M, radius: m.r, hollow: n[0].dot(v) < 0, lo: f, hi: h, turn: y ? 360 : 360 - g[0], step: y ? g[0] : g[1] };
}
function ii(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > sl ? null : Ck(ni(e, t.faces[n]))), t.round.get(n);
}
const fp = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, nt = (e) => [e.x, e.y, e.z], kt = (e) => `${Math.round(e.x * Go)},${Math.round(e.y * Go)},${Math.round(e.z * Go)}`;
function hp(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [Xe(e, n * 3), Xe(e, n * 3 + 1), Xe(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(kt);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function Hs([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function Ak(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const h of e) for (const m of h) n.set(kt(m), [...n.get(kt(m)) ?? [], h]);
  const i = (h, m) => {
    const p = (n.get(kt(h)) ?? []).filter((w) => w !== m);
    if (p.length !== 1) return null;
    const [g, y] = p[0];
    return kt(g) === kt(h) ? [g, y] : [y, g];
  }, r = ([h, m]) => m.clone().sub(h).normalize(), s = (h, m) => Math.acos(Math.max(-1, Math.min(1, r(h).dot(r(m))))) * 180 / Math.PI, o = ([h, m]) => h.distanceTo(m), a = ([h, m]) => [m, h], l = [t, a(t)].some((h) => {
    const m = i(h[1], t);
    return !!m && s(h, m) > 0.3 && s(h, m) < 25 && o(m) < o(h) * 3 && o(h) < o(m) * 3;
  }), c = (h) => {
    const m = [];
    let p = t, g = h;
    for (let y = 0; y < e.length; y++) {
      const w = (n.get(kt(g[1])) ?? []).filter((N) => N !== p), M = i(g[1], p);
      if (!M || w[0] === t) break;
      const v = s(g, M);
      if (l ? v > 25 || o(M) > o(g) * 3 : v > 0.5) break;
      m.push(M[1]), p = w[0], g = M;
    }
    return m;
  }, d = c(t);
  return { points: l && d.length > 0 && kt(d[d.length - 1]) === kt(t[0]) ? [t[0], t[1], ...d] : [...c(a(t)).reverse(), t[0], t[1], ...d], curved: l };
}
const Wn = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...nt(e[n]), ...nt(t), ...nt(t)]) : [0, 1, 2].flatMap(() => nt(e[0]))), wu = (e) => e[0].distanceTo(e[e.length - 1]);
function $i(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: nt(n.clone().applyMatrix4(e.matrix)), normal: nt(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, d = (w) => nt(w.clone().applyMatrix4(e.matrix)), f = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: Wn([n]) }), h = ai(o);
  if (!h) return f();
  const m = h.of[t];
  if (m === void 0 || h.faces[m].length > sl) return f();
  const p = ni(o, h.faces[m]);
  if (r > 0) {
    let w = null;
    h.border.has(m) || h.border.set(m, hp(p));
    const M = h.border.get(m);
    for (const v of M) {
      const N = Hs(v, n).distanceTo(n);
      N <= r && (!w || N < w.far) && (w = { line: v, far: N });
    }
    if (w) {
      const { points: v, curved: N } = Ak(M, w.line), T = [v[0], v[v.length - 1]].find((Y) => Y.distanceTo(n) <= r), P = kt(v[0]) === kt(v[v.length - 1]);
      if (T && !P && wu(v) > r * 3)
        return { feature: { ...c, kind: "corner", at: d(T) }, mesh: e, shape: Wn([T]) };
      if (!N) return { feature: { ...c, kind: "edge", length: wu(v) }, mesh: e, shape: Wn(v) };
      const [C, S, E] = [v[0], v[Math.floor(v.length / 3)], v[Math.floor(v.length * 2 / 3)]], k = S.clone().sub(C).cross(E.clone().sub(C)).normalize(), z = S.clone().sub(C).normalize(), H = new L().crossVectors(k, z), B = k.lengthSq() ? dp(v.map((Y) => [Y.dot(z), Y.dot(H)])) : null, oe = v.every((Y) => Math.abs(Y.clone().sub(C).dot(k)) < 0.01), j = Math.max(...v.slice(1).map((Y, G) => Y.distanceTo(v[G]))), ie = v.slice(1).reduce((Y, G, V) => Y + G.distanceTo(v[V]), 0);
      if (B && oe && B.off < 5e-3 + B.r * 5e-4) {
        const Y = z.clone().multiplyScalar(B.x).addScaledVector(H, B.y).addScaledVector(k, C.dot(k)), G = B.r - Math.sqrt(Math.max(0, B.r ** 2 - (j / 2) ** 2));
        return {
          feature: { ...c, kind: P ? "rim" : "arc", across: B.r * 2, axis: nt(k.transformDirection(e.matrix)), center: d(Y), slack: G },
          mesh: e,
          shape: Wn(v)
        };
      }
      return { feature: { ...c, kind: "arc", length: ie, slack: j / 8 }, mesh: e, shape: Wn(v) };
    }
  }
  const g = ii(o, h, m);
  if (g) {
    const w = h.faces.flatMap((P, C) => {
      const S = ii(o, h, C);
      return S && fp(g, S) && S.lo < g.hi - 0.01 && S.hi > g.lo + 0.01 ? [{ i: C, other: S }] : [];
    }), v = Math.min(360, w.reduce((P, C) => P + C.other.turn, 0)) > 350, [N, T] = [Math.min(...w.map((P) => P.other.lo)), Math.max(...w.map((P) => P.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? v ? "hole" : "groove" : v ? "post" : "round",
        across: g.radius * 2,
        length: T - N,
        axis: nt(g.axis.clone().transformDirection(e.matrix)),
        center: d(g.foot.clone().addScaledVector(g.axis, (N + T) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: w.length > 1 ? ni(o, w.flatMap((P) => h.faces[P.i])) : p
    };
  }
  let y = !0;
  for (let w = 0; y && w < p.length / 3; w++) y = Math.abs(Xe(p, w).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: y ? "face" : "curved", slack: y ? 0 : 0.1 }, mesh: e, shape: p };
}
function Pk({ feature: e, mesh: t }) {
  const n = new L(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: Wn([n]) };
}
function Ek(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = ai(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, d) => {
      const f = ii(o.geometry, l, d);
      if (!f?.hollow) return;
      const h = a.direction.dot(f.axis);
      if (Math.abs(h) < 0.05) return;
      const m = h < 0 ? f.hi : f.lo, p = (m - a.origin.dot(f.axis)) / h;
      if (p <= 0 || n && p >= n.far) return;
      a.at(p, new L()).sub(f.foot).addScaledVector(f.axis, -m).length() < f.radius && (n = { mesh: o, triangle: c[0], far: p });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new L()).applyMatrix4(i.mesh.matrix.clone().invert()), s = $i(i.mesh, i.triangle, r, new L(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: nt(e.direction.clone().negate()) } }, far: i.far } : null;
}
function Dk(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = ai(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, d) => {
      const f = l.has(d) ? null : ii(o.geometry, a, d);
      if (!f || Math.abs(f.radius * 2 - i) > 0.01) return;
      const h = ni(o.geometry, c.slice(0, 1)), m = Xe(h, 0).add(Xe(h, 1)).add(Xe(h, 2)).divideScalar(3), p = $i(o, c[0], m, new L(0, 0, 1), 0);
      a.faces.forEach((y, w) => {
        const M = ii(o.geometry, a, w);
        M && fp(f, M) && M.lo < f.hi - 0.01 && M.hi > f.lo + 0.01 && l.add(w);
      });
      const g = Math.max(p.feature.length, r) < Math.min(p.feature.length, r) * 1.5;
      p.feature.kind === n && g && s.push(p);
    });
  }
  return s.length ? s : [e];
}
const Rk = new L(), Lk = new L();
function Vk(e, t, n, i) {
  const r = t.clone().sub(e), s = i.clone().sub(n), o = e.clone().sub(n), [a, l, c] = [r.lengthSq(), s.lengthSq(), s.dot(o)], d = (m) => Math.max(0, Math.min(1, m));
  let [f, h] = [0, 0];
  if (a < 1e-12) h = l < 1e-12 ? 0 : d(c / l);
  else {
    const m = r.dot(o);
    if (l < 1e-12) f = d(-m / a);
    else {
      const p = r.dot(s), g = a * l - p * p;
      f = g > 1e-12 ? d((p * c - m * l) / g) : 0, h = (p * f + c) / l, h < 0 ? (h = 0, f = d(-m / a)) : h > 1 && (h = 1, f = d((p - m) / a));
    }
  }
  return [r.multiplyScalar(f).add(e), s.multiplyScalar(h).add(n)];
}
function vu(e, t, n) {
  const i = n.getNormal(new L());
  if (!i.lengthSq()) return null;
  const [r, s] = [Rk.copy(e).sub(n.a).dot(i), Lk.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function Fk(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const d = l.distanceTo(c);
    d < (s?.far ?? n) && (s = { far: d, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let f = 0; f < 3; f++) o(...Vk(i[l], i[(l + 1) % 3], r[f], r[(f + 1) % 3]));
    const [c, d] = [vu(i[l], i[(l + 1) % 3], t), vu(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), d && o(d, d);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new L()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new L()), l);
  return s;
}
function ku(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => Xe(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new kd(r, s, o), lo: nt(a), hi: nt(l) };
  });
}
const Mu = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function Ik(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [ku(e.shape, e.mesh.matrix), ku(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Mu(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Mu(a, c) >= o.far ** 2 || (o = Fk(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: nt(o.from), to: nt(o.to) };
}
function Ok(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new L(...i.at).distanceTo(new L(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, d) => c === t.shape[d]), a = o ? { mm: s, from: i.at, to: r.at } : Ik(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new L(...i.axis);
    if (Math.abs(c.dot(new L(...r.axis))) > 0.9999) {
      const d = new L(...r.center).sub(new L(...i.center));
      l.centers = d.addScaledVector(c, -d.dot(c)).length();
    }
  }
  return l;
}
const $k = 20, zk = 40, Nu = 1.8, Bk = 60, Ko = (e) => [e.x, e.y, e.z];
function Su(e, t, n, i) {
  const r = ai(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = ii(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = ni(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new L().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function jk(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new L(), new L(), new L()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, d = l.geometry.getAttribute("position");
    if (!c) continue;
    const f = l === t ? ai(t.geometry)?.of : void 0;
    for (let h = 0; h < c.count / 3; h++) {
      if (f && f[h] === f[n]) continue;
      a.forEach((M, v) => M.fromBufferAttribute(d, c.getX(h * 3 + v)));
      const m = a.filter((M) => !o(M, r) && !o(M, s));
      if (m.length !== 1) continue;
      const p = r.clone().add(s).multiplyScalar(0.5), g = Su(t, n, i, p), y = Su(l, h, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), p);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(y.normal)))) * 180 / Math.PI >= (g.sure && y.sure ? $k : zk) && m[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function _k(e, t, n, i, r, s) {
  const o = ai(t.geometry);
  if (!o) return null;
  const a = (p, g, y, w = !1) => ({
    found: y,
    spot: { id: `${t.uuid}:${y.shape.slice(0, 9).join()}`, kind: p, at: Ko(g), normal: Ko(r), shown: Ko(g.clone().applyMatrix4(t.matrix)), tight: w }
  }), l = $i(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let p = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [y, w] = [0, 3].map((N) => new L().fromArray(l.shape, g + N)), M = Hs([y, w], i), v = M.distanceTo(i);
      (!p || v < p.far) && (p = { at: M, a: y, b: w, far: v });
    }
    if (p && jk(e, t, n, r, p.a, p.b)) return a("round", p.at, l);
  }
  const c = $i(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const d = o.faces[o.of[n]], f = hp(ni(t.geometry, d)), h = (p) => f.reduce((g, y) => Math.min(g, Hs(y, p).distanceTo(p)), 1 / 0);
  if (h(i) >= Nu) return a("hole", i.clone(), c);
  const m = Math.ceil(d.length / Bk);
  for (let p = 0; p < d.length; p += m) {
    const [g, y, w] = [0, 3, 6].map((M) => new L().fromArray(c.shape, p * 9 + M));
    if (h(g.add(y).add(w).divideScalar(3)) >= Nu) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function HN(e, t, n) {
  const i = new os().setFromQuaternion(new Er().setFromUnitVectors(new L(0, 0, 1), new L(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const Wk = 2;
function Uk(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new L(), new L(), new L()];
  for (const h of e) {
    h.updateMatrix();
    const m = h.geometry.getAttribute("position"), p = h.geometry.index, g = p ? p.count : m.count;
    for (let y = 0; y < g; y += 3) {
      let w = 0;
      for (let M = 0; M < 3; M++) {
        const v = l[M].fromBufferAttribute(m, p ? p.getX(y + M) : y + M).applyMatrix4(h.matrix).dot(r) - o;
        if (v > 0.02) return null;
        v > -0.02 && w++;
      }
      if (w === 3) for (const M of l) a.push(M.x, M.y, M.z);
    }
  }
  if (Hk(a, r)) return null;
  const c = n.matrix.clone().invert(), d = new Float32Array(a.length);
  for (let h = 0; h < a.length; h += 3) new L(a[h], a[h + 1], a[h + 2]).applyMatrix4(c).toArray(d, h);
  const { piece: f } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: f?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: d
  };
}
function Hk(e, t) {
  if (!e.length) return !0;
  const n = new L().crossVectors(t, Math.abs(t.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), i = new L().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const d = new L(e[c], e[c + 1], e[c + 2]), f = d.dot(n) * s + d.dot(i) * o;
      a = Math.min(a, f), l = Math.max(l, f);
    }
    if (l - a < Wk) return !0;
  }
  return !1;
}
function Tu(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function Gk(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let s = null, o = null, a = null;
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
    const [g, y] = p.map(([M, v]) => ({ clientX: M * innerWidth, clientY: v * innerHeight }));
    if (m) {
      if (![g, y].every((M) => document.elementFromPoint(M.clientX, M.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const w = Tu(g, y);
    a && !m && l(a, w), a = w;
  }
  window.addEventListener("nurb-touch", c, r);
  function d(h) {
    if (!t.enabled || t.hasTouchPair()) return;
    const m = h.targetTouches;
    if (m.length !== 2) {
      s = null;
      return;
    }
    h.preventDefault(), n();
    const p = Tu(m[0], m[1]);
    s && h.type === "touchmove" && l(s, p), s = p;
  }
  function f(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: m, clientY: p, scale: g } = h, y = { x: m, y: p, span: g };
    h.type === "gesturechange" && o && !s && l(o, y), o = h.type === "gestureend" ? null : y;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, d, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, f, r);
  return () => i.abort();
}
class qk extends zm {
  constructor() {
    super(...arguments), this.zoomToCursor = !0, this.enableDamping = !0, this.dampingFactor = 0.22;
  }
  connect(t) {
    super.connect(t), this.page = t.getRootNode();
  }
  // Three listens for keys on the page, and asks the canvas for that page again to stop. A stage that
  // closes has left the page by then, so the listener stayed, and kept the canvas and all it drew.
  disconnect() {
    super.disconnect(), this.page?.removeEventListener("keydown", this._interceptControlDown, { capture: !0 }), this.page?.removeEventListener("keyup", this._interceptControlUp, { capture: !0 });
  }
  // WebKit gestures bypass Three's wheel and pointer handlers, which normally set the zoom ray.
  pinchAt(t, n, i) {
    this._updateZoomParameters(t, n), this.dollyOut(i);
  }
  // A 3D mouse does all of it at once. Three's own calls for each settle the camera every time,
  // which would run the coast down three times a frame, so this leaves that to the next update().
  push(t, n, i, r, s) {
    this._pan(t, n), this._rotateLeft(i), this._rotateUp(r), this._dollyOut(s);
  }
  hasPointer() {
    return this._pointers.length > 0;
  }
  hasTouchPair() {
    return this._pointers.length >= 2;
  }
  stopMotion() {
    this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0), this._scale = 1;
  }
}
const Cu = 0.9, Au = 2.4, Kk = 1.6, Xk = 1.5, Pu = 300, Yk = 1e3, Un = [], Zk = [0, 0, 0, 0, 0, 0], pp = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let tt = null, al = -1 / 0, Eu = 0, mp = -1 / 0;
const ll = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return Un.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, cl = () => performance.now() - mp < Yk || !!document.querySelector("dialog[open], [aria-modal='true']");
function Du(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (mp = performance.now());
}
function GN({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Eu;
  Eu = t, e.some((s) => s) && (al = performance.now());
  const r = ll();
  if (!r || cl()) {
    tt = null;
    return;
  }
  tt = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** Xk * n), steps: pp, at: performance.now() } : null, tt && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function qN(e, t = 1) {
  al = performance.now();
  const n = ll();
  if (!n || cl()) return;
  const i = (s) => (tt?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  tt = { axes: Zk, steps: r, at: performance.now() }, n.wake();
}
function Qk(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  Un.length || window.addEventListener("keydown", Du, !0), Un.push(i);
  const s = (o) => {
    performance.now() - al > Pu || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!tt && !r) return !1;
      const o = performance.now();
      if (tt && (o - tt.at > Pu || cl()) && (tt = null), !tt || !t.enabled || ll() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, d, f, , h], steps: m } = tt;
      tt = { ...tt, steps: pp };
      const p = t.domElement.clientHeight;
      return t.push(
        (l * Cu * a + m.right) * p,
        (d * Cu * a + m.sink) * p,
        -(h * Au * a + m.twist),
        f * Au * a + m.tip,
        Math.exp(c * Kk * a + m.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), Un.splice(Un.indexOf(i), 1), !Un.length && (window.removeEventListener("keydown", Du, !0), tt = null);
    }
  };
}
const en = 8;
function Jk(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (m) => Math.max(en, Math.min(m, n.width - en - t.width)), a = e.top - s - en, l = n.height - e.bottom - s - en, [c, d] = r ? [a, l] : [l, a], f = t.height > c && d > c ? !r : r, h = f ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...f ? { bottom: Math.max(en, n.height - e.top + s) } : { top: Math.max(en, e.bottom + s) },
    maxWidth: n.width - 2 * en,
    maxHeight: Math.max(0, Math.min(h, n.height - 2 * en))
  };
}
function gp(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  qe(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, d = t.current?.getBoundingClientRect();
      if (!c || !d) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const f = getComputedStyle(c), [h, m] = [f.maxWidth, f.maxHeight].map((y) => parseFloat(y) || 1 / 0), p = Jk(
        d,
        // offsetWidth, because a panel fading in is drawn a few pixels off its place.
        { width: c.offsetWidth, height: c.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
        { align: i, above: r, gap: s }
      ), g = (y) => y === void 0 ? "auto" : `${y}px`;
      Object.assign(c.style, {
        left: g(p.left),
        right: g(p.right),
        top: g(p.top),
        bottom: g(p.bottom),
        maxWidth: g(Math.min(h, p.maxWidth)),
        maxHeight: g(Math.min(m, p.maxHeight))
      });
    }, l = (c) => {
      e.current?.contains(c.target) || a();
    };
    return a(), window.addEventListener("resize", a), window.addEventListener("scroll", l, !0), () => {
      window.removeEventListener("resize", a), window.removeEventListener("scroll", l, !0);
    };
  }, [e, t, n, i, r, s, o]);
}
const e5 = he.out;
function ho({
  label: e,
  items: t,
  align: n = "right",
  above: i,
  gap: r,
  className: s,
  menuClassName: o,
  trigger: a,
  footer: l,
  pinned: c,
  disabled: d,
  triggerClassName: f,
  onOpenChange: h,
  filter: m
}) {
  const [p, g] = O(!1), [y, w] = O(""), M = I(null), v = I(null), N = I(null), T = ft(), P = I(h);
  P.current = h, _(() => {
    P.current?.(p), p || w("");
  }, [p]);
  const C = y.trim().toLowerCase(), S = C ? t.filter((E) => typeof E.label == "string" && E.label.toLowerCase().includes(C)) : t;
  return gp(v, N, p, { align: n, above: i, gap: r }), qe(() => {
    const E = v.current, k = p && m ? E?.querySelector("[aria-checked=true]") : null;
    E && k && k.offsetTop + 3 * k.offsetHeight > E.clientHeight && (E.scrollTop = k.offsetTop - (E.clientHeight - k.offsetHeight) / 2);
  }, [p]), _(() => {
    if (!p) return;
    const E = (z) => {
      const H = z.target;
      !M.current?.contains(H) && !v.current?.contains(H) && g(!1);
    }, k = (z) => {
      z.key === "Escape" && (g(!1), N.current?.focus());
    };
    return document.addEventListener("pointerdown", E), document.addEventListener("keydown", k), () => {
      document.removeEventListener("pointerdown", E), document.removeEventListener("keydown", k);
    };
  }, [p]), /* @__PURE__ */ b("div", { ref: M, className: $("relative", s), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: N,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": T,
        disabled: d,
        onClick: (E) => {
          E.preventDefault(), E.stopPropagation(), g((k) => !k);
        },
        onKeyDown: (E) => {
          if ((E.key !== "Escape" || p) && E.stopPropagation(), E.key === "Escape" && g(!1), E.key === "Tab" && !E.shiftKey && p) {
            const k = Ru(v.current)[0];
            if (!k) return;
            E.preventDefault(), k.focus({ preventScroll: !0 });
          }
        },
        className: $(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          f ?? (a ? "rounded-full" : "size-5"),
          !a && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(p) : /* @__PURE__ */ u(q, { name: "dots" })
      }
    ),
    bp(
      /* @__PURE__ */ u(ze, { children: p ? /* @__PURE__ */ b(
        yp,
        {
          id: T,
          ref: v,
          onKeyDown: (E) => {
            const k = Ru(v.current);
            if (E.key === "ArrowDown" || E.key === "ArrowUp") {
              E.preventDefault();
              const z = k.indexOf(document.activeElement);
              return k[(z + (E.key === "ArrowDown" ? 1 : -1) + k.length) % k.length]?.focus();
            }
            E.key === "Tab" && document.activeElement === (E.shiftKey ? k[0] : k[k.length - 1]) && (N.current?.focus({ preventScroll: !0 }), E.shiftKey ? E.preventDefault() : g(!1));
          },
          className: $(
            "fixed z-30 min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            m ? l || c ? null : "pb-1" : l || c ? "pt-1" : "py-1",
            o
          ),
          children: [
            m ? /* @__PURE__ */ b("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(q, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: t5,
                  value: y,
                  onChange: (E) => w(E.target.value),
                  onKeyDown: (E) => {
                    E.key === "Enter" && S[0] && (S[0].onSelect(), g(!1));
                  },
                  placeholder: m,
                  "aria-label": m,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            m && S.length === 0 ? /* @__PURE__ */ u("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              Gs,
              {
                items: S,
                onPick: (E) => {
                  E.onSelect(), E.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ u("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ u(
              Gs,
              {
                items: c,
                onPick: (E) => {
                  E.onSelect(), g(!1);
                }
              }
            ) }) : null,
            l ? /* @__PURE__ */ u("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-raised px-3 py-2 text-caption text-muted", children: l }) : null
          ]
        }
      ) : null })
    )
  ] });
}
function xp() {
  const [e, t] = O(null), [n, i] = O(), r = I(null), s = ft();
  qe(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), _(() => {
    if (!e) return;
    const l = (f) => {
      r.current?.contains(f.target) || t(null);
    }, c = (f) => f.key === "Escape" && t(null), d = () => t(null);
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), window.addEventListener("blur", d), window.addEventListener("scroll", d, !0), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c), window.removeEventListener("blur", d), window.removeEventListener("scroll", d, !0);
    };
  }, [e]);
  const o = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = bp(
    /* @__PURE__ */ u(ze, { children: e ? /* @__PURE__ */ u(
      yp,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          Gs,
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
  return { open: o, menu: a };
}
function Gs({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(X, { children: e.map((i, r) => /* @__PURE__ */ b(ia, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ b(X, { children: [
      r > 0 ? /* @__PURE__ */ u("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ u("div", { className: "flex h-6 items-center px-3 text-caption font-medium text-faint", children: i.section })
    ] }) : null,
    /* @__PURE__ */ b(
      "button",
      {
        type: "button",
        role: i.checkbox ? "menuitemcheckbox" : n ? "menuitemradio" : "menuitem",
        "aria-checked": n ? !!i.checked : void 0,
        disabled: i.disabled,
        title: i.title,
        onClick: (s) => {
          s.preventDefault(), s.stopPropagation(), t(i);
        },
        className: $(
          "chrome text-label flex h-[30px] w-full items-center gap-2 px-3 text-left font-normal transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(q, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(q, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function yp({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = uy();
  return /* @__PURE__ */ u(
    J.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: te.tick, ease: e5 },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function t5(e) {
  e?.focus({ preventScroll: !0 });
}
const Ru = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function bp(e) {
  return typeof document < "u" ? Sd(e, document.body) : e;
}
const je = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, wp = Object.keys(je);
function zn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = je[e].map((f, h) => f + a * n[h] + l * i[h]), d = wp.filter((f) => je[f].some((h, m) => h && h === c[m])).join(" ");
    return { direction: c, label: d, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const n5 = [
  zn("Front", "rotateY(0deg)", je.Right, je.Top),
  zn("Right", "rotateY(90deg)", je.Back, je.Top),
  zn("Back", "rotateY(180deg)", je.Left, je.Top),
  zn("Left", "rotateY(-90deg)", je.Front, je.Top),
  zn("Top", "rotateX(90deg)", je.Right, je.Back),
  zn("Bottom", "rotateX(-90deg)", je.Right, je.Front)
];
function i5(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function r5({ onSave: e, onClose: t }) {
  const [n, i] = O(""), [r, s] = O(!1), [o, a] = O(null);
  return /* @__PURE__ */ b(
    "form",
    {
      onSubmit: async (c) => {
        if (c.preventDefault(), !!n.trim()) {
          s(!0);
          try {
            await e(n.trim()), t();
          } catch (d) {
            a(d instanceof Error ? d.message : "The view did not save."), s(!1);
          }
        }
      },
      onKeyDown: (c) => c.key === "Escape" && t(),
      className: "absolute bottom-full left-0 z-30 mb-1 flex w-64 flex-col gap-2.5 rounded-[6px] border border-panel-edge bg-ground p-3 shadow-[var(--shadow-panel)]",
      children: [
        /* @__PURE__ */ u("label", { htmlFor: "view-name", className: "text-caption text-muted", children: "Name this view" }),
        /* @__PURE__ */ u(
          "input",
          {
            id: "view-name",
            ref: o5,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ u("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ b("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ u(ge, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ u(ge, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const o5 = (e) => e?.focus({ preventScroll: !0 });
function s5({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = O(""), [c, d] = O(!1), f = n.find((h) => h.name === i);
  return /* @__PURE__ */ b(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (h) => h.stopPropagation(),
      onPointerUp: (h) => h.stopPropagation(),
      onPointerMove: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: n5.map(({ name: h, rotation: m, cells: p }) => /* @__PURE__ */ u(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${m} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: p.map(({ label: g, direction: y, center: w }) => /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                tabIndex: -1,
                "aria-label": `${g} view`,
                title: `${g} view`,
                className: `pointer-events-auto flex min-w-0 cursor-pointer items-center justify-center group-hover:ring-1 group-hover:ring-inset group-hover:ring-panel-edge/40 ${a === g ? "bg-accent text-white" : ""}`,
                onPointerEnter: () => l(g),
                onPointerLeave: () => l(""),
                onClick: () => {
                  l(""), t(y);
                },
                children: w && /* @__PURE__ */ u("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: h })
              },
              g
            ))
          },
          h
        )) }) }),
        /* @__PURE__ */ b("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ u("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ u(
            ho,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(q, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64",
              items: [
                ...n.map((h) => ({ label: h.name, section: "Saved views", checked: h === f, onSelect: () => r?.(h) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => d(!0) }] : [],
                ...f && o ? [{ label: `Remove ${f.name}`, onSelect: () => {
                  o(f.name);
                } }] : [],
                ...wp.map((h, m) => ({ label: h, separated: m === 0 && (n.length > 0 || !!s), onSelect: () => t(je[h]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ u(r5, { onSave: s, onClose: () => d(!1) }) : null
      ]
    }
  );
}
const vp = (e, t) => Math.min(e / 5, t / 110);
function a5(e, t, n) {
  const i = e.diameter / 2, r = vp(i, n);
  return [-1, 1].map((s) => {
    const o = new L().setComponent(e.axis, s), a = new Te(
      new Mm(i - r / 2, i + r / 2, 96),
      new We({
        toneMapped: !1,
        color: 1517367,
        side: Ln,
        clippingPlanes: [t],
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        depthWrite: !1
      })
    );
    return a.position.set(...e.center).addScaledVector(o, e.depth / 2), a.quaternion.setFromUnitVectors(new L(0, 0, 1), o), a;
  });
}
function l5(e, t, n, i) {
  const r = e.filter(({ axis: s, center: o, depth: a, diameter: l }) => {
    const c = t.clone().sub(new L(...o)), d = Math.abs(c.getComponent(s)), f = c.setComponent(s, 0), h = l / 2, m = vp(h, i);
    return Math.abs(f.length() - h) > m ? !1 : Math.abs(n.getComponent(s)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= m && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const c5 = 5088255, qs = () => Pn() ? 7189503 : 2847945, Ks = 9226495, Lu = 1.5, pn = Math.PI / 180, u5 = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function d5({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Bi(t / 2, 24, 16);
  if (e === "cylinder") return new Nm(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, d]) => new Mt(c, d));
    return new Sm(l, 40).rotateX(Math.PI / 2);
  }
  return new vd(t, n, i);
}
function kp(e) {
  let t = [new L()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new L(...i), o)));
  return t;
}
function Xs(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new Ne(), r = new Ne(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new We({ color: c5, opacity: n, ...s }), a = new nn({ color: t ? Ks : qs(), linewidth: Lu, ...s }), l = new nn({ color: t ? Ks : qs(), linewidth: Lu, ...s, opacity: 0.4 }), { motion: c } = e, d = new Ne();
  if (c?.kind === "hinge") {
    const f = new Er().setFromAxisAngle(new L(...u5[c.axis]), c.angle * pn), h = new L(...c.at);
    d.quaternion.copy(f), d.position.copy(h).sub(h.clone().applyQuaternion(f));
  } else c && d.position.set(...c.travel);
  for (const f of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[f.axis], m = new ei().makeRotationFromEuler(new os(f.rotate[0] * pn, f.rotate[1] * pn, f.rotate[2] * pn, "XYZ")).multiply(new ei().makeRotationFromEuler(new os(h[0] * pn, h[1] * pn, h[2] * pn))).setPosition(...f.at), p = d5(f).applyMatrix4(m), g = new Cn().fromEdgesGeometry(new oa(p, 25));
    for (const y of kp(f)) {
      const w = new Te(p, o), M = new Nt(g, a);
      if (w.position.copy(y), M.position.copy(y), w.renderOrder = 3, M.renderOrder = 4, r.add(w, M), c?.moves.includes(f.label)) {
        const v = new Nt(g, l);
        v.position.copy(y), v.renderOrder = 4, d.add(v);
      }
    }
  }
  return i.add(r, d), i;
}
function Gr(e) {
  return e.updateWorldMatrix(!0, !0), new Tt().setFromObject(e.children[0]);
}
function f5(e) {
  e.traverse((t) => {
    t instanceof Nt && t.material.color.getHex() !== Ks && t.material.color.setHex(qs());
  });
}
function h5(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => kp(o).map((a) => a.add(new L(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new L()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const p5 = ["x", "y", "z"], m5 = 0.25;
function Mp(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new L());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function g5(e, t) {
  const n = [], i = new kd(), r = new L();
  for (const s of e.children) {
    if (!s.isMesh || Ke(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const d = (h) => a ? a.getX(c + h) : c + h;
      i.setFromAttributeAndIndices(o.position, d(0), d(1), d(2));
      const f = [i.a, i.b, i.c];
      if (!f.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of f) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new Vn().setAttribute("position", new on(new Float32Array(n), 3)) : null;
}
function x5(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Mp(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new L()).toArray(),
      at: l.getCenter(new L()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: p5[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new Ne().add(
    Xs({ shapes: i, motion: null }, !1, m5),
    Xs({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const d = g5(t, l);
    if (!d) continue;
    const f = new Te(d, new We({ color: 5088255, opacity: 0.45, side: Ln, ...a })), h = new Nt(
      new Cn().fromEdgesGeometry(new oa(d)),
      new nn({ color: 9226495, linewidth: 1.5, ...a })
    );
    f.renderOrder = 3, h.renderOrder = 4;
    for (const m of [f, h]) m.position.setComponent(l.axis, c * l.travel);
    o.add(f, h);
  }
  return o;
}
const Vu = 2.25;
class y5 {
  constructor() {
    this.mask = new Tm(1, 1, { samples: 4 }), this.flat = new We({ color: 16777215 }), this.pieces = new ss(), this.screen = new ss(), this.eye = new Cm(-1, 1, 1, -1, 0, 1), this.ink = new Md({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new Mt() }, color: { value: new Wt() } },
      vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `
      uniform sampler2D mask; uniform vec2 reach; uniform vec3 color; varying vec2 at;
      void main() {
        float near = 0.0;
        for (int i = 0; i < 16; i++) {
          float turn = float(i) * 0.3926991;
          near = max(near, texture2D(mask, at + vec2(cos(turn), sin(turn)) * reach).r);
        }
        float line = near * (1.0 - texture2D(mask, at).r);
        if (line < 0.01) discard;
        gl_FragColor = vec4(color, line);
        #include <colorspace_fragment>
      }`
    }), this.screen.add(new Te(new Jr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new Mt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(Vu * t.getPixelRatio() / s.x, Vu * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const o of i) {
      const a = new Te(o.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(o.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const b5 = 0.42, w5 = 1.75, v5 = new L(0.4, -0.9, 2.9).normalize();
class k5 {
  constructor(t) {
    this.scene = t, this.lamp = new Am(16777215, w5), this.ground = new Te(
      new Jr(1, 1),
      new Pm({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = b5, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = Em, t.shadowMap.enabled = !0, t.shadowMap.type = Dm, t.shadowMap.autoUpdate = !1;
    const n = new Rm(t), i = new Bm();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new L()), r = n.getSize(new L()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(v5, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(Pn() ? 0 : 2046556), this.ground.material.opacity = Pn() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let qr = null;
function M5() {
  const e = qr;
  if (qr = null, e && !e.getContext().isContextLost()) return e;
  e && Np(e);
  const t = document.createElement("canvas");
  t.addEventListener("webglcontextrestored", (i) => {
    n.getContext().isContextLost() && i.stopImmediatePropagation();
  });
  const n = new Lm({ canvas: t, antialias: !0, stencil: !0 });
  return n;
}
function N5(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), qr ? Np(e) : qr = e;
}
function Np(e) {
  e.forceContextLoss(), e.dispose();
}
const Fu = { x: new L(1, 0, 0), y: new L(0, 1, 0), z: new L(0, 0, 1) }, S5 = 0.07, T5 = 0.32, Iu = 2e-3;
function C5(e, t, n) {
  const i = new Wt(e), r = ap(i), s = new Te(
    new Jr(1, 1),
    new Md({
      side: Ln,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new Wt(r ? 16777215 : 0), r ? 0.22 : 0.5) },
        pitch: { value: 1 },
        turn: { value: n }
      },
      vertexShader: `
        uniform float pitch; varying vec2 at;
        void main() {
          at = position.xy * length(modelMatrix[0].xyz) / pitch;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 base; uniform vec3 line; uniform float turn; varying vec2 at;
        void main() {
          float across = (at.x + turn * at.y) * 0.70711;
          float soft = fwidth(across);
          float off = abs(fract(across) - 0.5);
          gl_FragColor = vec4(mix(base, line, 1.0 - smoothstep(0.11 - soft, 0.11 + soft, off)), 1.0);
          #include <colorspace_fragment>
        }`,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: Vm,
      stencilFail: bo,
      stencilZFail: bo,
      stencilZPass: bo
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class A5 {
  constructor(t) {
    this.plane = t, this.group = new Ne(), this.on = !1, this.away = new Nd(), this.caps = [], this.drawn = [], this.frame = new Nt(new Cn(), new nn({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(_s(o), [...n.get(_s(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const f of fk(c, this.plane)) this.follow(f, c, r);
        this.follow(new Te(c.geometry, new We({ color: o, opacity: S5, ...i })), c, 3);
        const d = c.children.find((f) => f instanceof Nt);
        d && this.follow(new Nt(d.geometry, new nn({ color: d.material.color, linewidth: 1, opacity: T5, ...i })), c, 3);
      }
      const l = C5(o, r + 5e-3, s);
      this.caps.push(l), this.group.add(l), r += 0.01, s = -s;
    }
  }
  // Both share the mesh's world matrix, so a posed joint drags them (v1:1044-1060).
  follow(t, n, i) {
    t.matrixAutoUpdate = !1, t.matrix = n.matrixWorld, t.renderOrder = i, this.drawn.push({ of: n, mesh: t }), this.group.add(t);
  }
  /** Take the drawing away. The geometry belongs to the part. */
  detach() {
    for (const { mesh: t } of this.drawn) t.material.dispose();
    for (const t of this.caps)
      t.geometry.dispose(), t.material.dispose();
    this.group.clear(), this.group.add(this.frame), this.drawn = [], this.caps = [];
  }
  get attached() {
    return this.caps.length > 0;
  }
  /** Cut `box` at `section`. The half that goes is chosen once, from where the camera stood as the cut opened or
   * turned to another axis: one that followed the camera would swap halves in the middle of an orbit (v1:1068-1073). */
  apply(t, n, i) {
    const { axis: r } = t, s = n.min[r], o = n.max[r] - s;
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - Iu, Math.max(Iu, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(Fu[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: f, mesh: h } of this.drawn) h.visible = f.visible;
    const l = n.getSize(new L()).length(), c = n.getCenter(new L());
    for (const f of this.caps)
      f.scale.set(l, l, 1), f.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, f.position), f.lookAt(f.position.clone().sub(this.plane.normal));
    const d = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new Cn().setPositions(d.flatMap((f, h) => [...f.toArray(), ...d[(h + 1) % 4].toArray()]));
  }
  /** Which half a cut takes away, to give back once another cut has stood in for it. */
  keep() {
    if (!this.on) return null;
    const { side: t, axis: n } = this;
    return () => {
      this.on = !0, this.side = t, this.axis = n;
    };
  }
  /** Put the plane where it cuts nothing, without changing the clipping array's length and recompiling shaders (v1:960). */
  park(t) {
    this.on = !1, this.box = null, this.group.visible = !1, this.plane.constant = t;
  }
  /** The cut plane as a rectangle, a little larger than the part. */
  corners() {
    const t = this.box, n = t.getSize(new L()).length() * 0.03, [i, r] = ["x", "y", "z"].filter((s) => s !== this.axis);
    return [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, o]) => {
      const a = new L();
      return a[this.axis] = this.at, a[i] = s ? t.max[i] + n : t.min[i] - n, a[r] = o ? t.max[r] + n : t.min[r] - n, a;
    });
  }
  /** Where the handle stands on screen, the way a drag moves the cut toward the high end, and how much of the part a pixel is. */
  handle(t, n, i) {
    if (!this.on || !this.box) return null;
    const r = this.box.max[this.axis] - this.box.min[this.axis] || 1, s = (h) => {
      const m = h.clone().project(t);
      return { x: (m.x + 1) / 2 * n, y: (1 - m.y) / 2 * i, z: m.z };
    }, o = this.corners(), a = o.map((h, m) => h.clone().lerp(o[(m + 1) % 4], 0.5)).map((h) => ({ p: h, at: s(h) })).filter(({ at: h }) => h.z <= 1).sort((h, m) => m.at.x - m.at.y / 2 - (h.at.x - h.at.y / 2))[0];
    if (!a) return null;
    const l = s(a.p.clone().addScaledVector(Fu[this.axis], r / 100)), [c, d] = [l.x - a.at.x, l.y - a.at.y], f = Math.hypot(c, d);
    return f * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / f, d / f], perPx: 0.01 / f };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function P5({ ref: e, section: t, onSection: n, spot: i }) {
  const r = I(null), s = () => {
    r.current = null;
  };
  return /* @__PURE__ */ u(
    "button",
    {
      ref: e,
      type: "button",
      tabIndex: -1,
      "aria-hidden": "true",
      title: "Drag to move the cut",
      className: "absolute top-0 left-0 z-20 grid size-9 cursor-grab touch-none place-items-center rounded-full border-[1.5px] border-ink bg-ground text-ink shadow-[var(--shadow-panel)] hover:bg-raised active:cursor-grabbing pointer-coarse:size-11",
      style: { visibility: "hidden" },
      onPointerDown: (o) => {
        o.stopPropagation();
        const a = o.button === 0 ? i() : null;
        a && (o.currentTarget.setPointerCapture(o.pointerId), r.current = { x: o.clientX, y: o.clientY, t: t.t, dir: a.dir, perPx: a.perPx });
      },
      onPointerMove: (o) => {
        o.stopPropagation();
        const a = r.current;
        if (!a) return;
        const l = (o.clientX - a.x) * a.dir[0] + (o.clientY - a.y) * a.dir[1];
        n({ ...t, t: Math.max(0, Math.min(1, a.t + l * a.perPx)) });
      },
      onPointerUp: (o) => {
        o.stopPropagation(), s();
      },
      onLostPointerCapture: s,
      onPointerCancel: s,
      children: /* @__PURE__ */ u("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ u("path", { d: "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" }) })
    }
  );
}
const Sp = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function E5(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * Sp(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function Tp(e, t, n) {
  const i = new L(...e.at), r = new L(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Sp(n))), target: t.localToWorld(i) };
}
const Cp = 1e6, Ou = 10, D5 = 42, R5 = 4e3, L5 = Math.PI / 12, $u = 1.8, V5 = 2, zu = 0.9, F5 = 320, Qi = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function po(e, t) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  const [n, i, r, s] = t, o = (l, c, d) => 3 * (1 - l) ** 2 * l * c + 3 * (1 - l) * l ** 2 * d + l ** 3;
  let a = e;
  for (let l = 0; l < 8; l++) {
    const c = o(a, n, r) - e;
    if (Math.abs(c) < 1e-4) break;
    const d = 3 * (1 - a) ** 2 * n + 6 * (1 - a) * a * (r - n) + 3 * a ** 2 * (1 - r);
    if (Math.abs(d) < 1e-6) break;
    a -= c / d;
  }
  return o(a, i, s);
}
const Bu = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, ju = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function I5(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), s = n.unschedule ?? ((m) => cancelAnimationFrame(m)), o = t ? Bu(t) : [], a = e ? Bu(e) : [];
  for (const m of o)
    m.material.transparent = !0, m.material.opacity = 0;
  for (const m of a)
    m.material.transparent = !0, m.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let d = 0, f = !0;
  const h = () => {
    if (d = 0, !f) return;
    const m = Math.min(1, (i() - l) / c);
    for (const p of o) p.material.opacity = p.opacity * m;
    for (const p of a) p.material.opacity = p.opacity * (1 - m);
    if (n.render(), m < 1) {
      d = r(h);
      return;
    }
    f = !1, ju(o), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && s(d), ju(o));
  };
}
const O5 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), $5 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function ul(e, t, n) {
  if (!e.controls) return !1;
  const i = new L().fromArray(t.position), r = new L().fromArray(t.target);
  if (!rp(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new L()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), op(e.camera, n);
}
function Ap(e, t) {
  return !e.controls || !rp(e.camera.position, e.controls.target, t) ? !1 : op(e.camera, t);
}
function mn(e, t) {
  e.plate && (e.scene.remove(e.plate), Me(e.plate), e.plate = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? B5(e) : null, i = e.floorGrid && n === null ? t ?? j5(e) : null;
  e.plateSize = i, n !== null && (e.plate = B2(n, e.pitch), e.plate.position.z = e.part ? z5(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = z2(i, e.pitch), e.keptClear && e.plate.add(j2(e.keptClear)), e.scene.add(e.plate));
}
function z5(e) {
  const t = new Tt();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function B5(e) {
  const { min: t, max: n } = e.part ? new Tt().setFromObject(e.part) : Gr(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function j5(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new Tt().setFromObject(e.part) : Gr(e.sketch)).getSize(new L()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Xo(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && cp(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, li(e), Ys(e);
}
function Yo(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Hr(e.part, e.previewing) : null;
  wk(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  li(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = Hr(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    bn(e, l), n.onSection?.(l);
  }
  e.render();
}
function Pr(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (Me(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = dl(e, i);
  o.length && e.trail.add(xk(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], d = (i.marks ?? []).filter((f) => f.kind === l).sort((f, h) => Math.abs(f.at - c) - Math.abs(h.at - c))[0];
    d && e.trail.add(ol(d.where, a === "catch" ? "warn" : "fail", s * 1.2, Oe));
  }
  e.render(!0);
}
function dl(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, Mk(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function Pp(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), dl(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Kr = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function _u(e, t) {
  !e.controls || !e.part || (e.leaving = Kr(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Kr(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function Wu(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Kr(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? Tp(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new L(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), Xr(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const fl = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new Ne();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(gk(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function Ep(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (Me(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(fl(e, i));
      const n = t?.gap;
      n && e.ruler.add(yk([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Oe));
    }
    e.render(!0);
  }
}
function Dp(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (Me(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(fl(e, n));
    }
    e.render(!0);
  }
}
function yn(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, Me(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(fl(e, t, !0))), e.render(!0));
}
function Uu(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, Ep(e, null), Dp(e, null), yn(e, null), Pr(e, void 0, !1);
}
const _5 = 1.1;
function Ni(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new L(), added: 0 };
}
function Ys(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, Ni(e), e.explode) {
    const t = Hr(e.part), n = t.getCenter(new L()).sub(e.box.getCenter(new L())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new $m()).radius / Math.sin(r) * _5, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function hl(e) {
  e.controls && (e.keptClear && e.plateSize ? U2(e.camera, e.controls, e.plateSize) : Oi(e.camera, e.controls, e.box));
}
function Hu(e, t) {
  if (!e.part) return;
  Ni(e), e.explode && cp(e.part, 0), e.box = dk(e.part, !!e.keptClear), e.size = e.box.getSize(new L()).length(), e.quiet = !0, (e.framed ? Ap(e, e.box) : t && ul(e, t, e.box)) || hl(e), e.quiet = !1, e.framed = !0;
}
function Gu(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Oi(e.camera, e.controls, new Tt(new L(-50, -50, 0), new L(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function W5(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), li(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Gr(e.sketch), i = n.getCenter(new L());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Gr(e.sketch), e.size = e.box.getSize(new L()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? Ap(e, e.box) : t ? ul(e, t, e.box) : !1;
  o || Oi(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && Xr(e, r);
}
function Zo(e, t, n) {
  e.sketch = t ? Xs(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), W5(e, n);
}
function hi(e, t) {
  e.change && (e.root.remove(e.change), Me(e.change)), e.change = t && e.part ? x5(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Mp(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), li(e));
}
function U5(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function H5(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (d) => r[d] + (t[d] - r[d]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, U5(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, hl(e), e.quiet = !1), e.render();
  };
  if (i || Qi()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (te.settle * 1e3));
    s(po(l, he.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const qu = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function Xr(e, t, n) {
  const i = e.controls;
  if (!i || Qi()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = qu(t.position, t.target), o = qu(r.position, r.target), a = Mn.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const d = Math.min(1, (performance.now() - l) / (te.arrive * 1e3)), f = po(d, he.out);
    if (i.target.lerpVectors(t.target, r.target, f), d >= 1) e.camera.position.copy(r.position);
    else {
      const h = s.turn + a * f, m = Mn.lerp(s.tilt, o.tilt, f), p = new L(Math.cos(h) * Math.cos(m), Math.sin(h) * Math.cos(m), Math.sin(m));
      e.camera.position.copy(i.target).addScaledVector(p, Mn.lerp(s.away, o.away, f));
    }
    i.update(), d >= 1 && (e.quiet = !1), e.render(!0), d < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function Qo(e, t, n, i) {
  if (i || Qi()) {
    if (!t) return;
    e.root.remove(t), Me(t);
    return;
  }
  const r = t ?? new Ne();
  e.fading = {
    group: r,
    cancel: I5(t, n, {
      seconds: te.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Me(r), e.render();
      }
    })
  };
}
function mr(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Me(t.group));
}
function G5(e) {
  const t = e.controls;
  if (!t || Qi()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new L(0, 0, 1), s = performance.now(), o = te.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, L5 * po(l, he.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Zs(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Me(e.purge), e.purge = null);
}
function q5(e) {
  if (!e.plate || !e.plateSize || Qi()) return !1;
  const [t, n] = e.plateSize, i = _2(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * po(a / $u, he.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - $u - V5;
    if (r.opacity = c <= 0 ? zu : zu * (1 - Math.min(1, c / te.settle)), e.render(), c < te.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    Zs(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function Ku(e, t, n) {
  !t || n.current || (n.current = q5(e));
}
function K5(e, t, n, i) {
  return (e.localToWorld(new L().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function bn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Zi(e.part)));
    const n = Hr(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: K5(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(Cp);
  e.render();
}
function Jo(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Me(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...a5(r, e.plane, e.size));
    }
    e.render();
  }
}
function pi(e, t, n, i) {
  for (const o of e.marks.children) Me(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = hk(o.face, o.severity, e.plane, Oe);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = O2, c.add(pk(o.face, e.plane, Oe))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = ol(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Oe
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = mk(o.line, o.at, s, e.plane, Oe);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function Xu(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Yu(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function li(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) rl(n.name) && (n.visible = t);
}
function Zu(e, t, n) {
  ik(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, li(e);
}
function X5(e) {
  const t = new Tt();
  for (const n of e.children) {
    if (!n.isMesh || Ke(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const Y5 = 10;
function mo(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, d = a + 8 - n;
    if (l <= 0 || c <= 0 || d <= 0) continue;
    const f = Math.min(l, c, d);
    f === l ? t -= l : n += f === c ? -c : d;
  }
  return [t, n];
}
function Z5(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((N) => N !== o), l = t.min.toArray(), c = t.max.toArray(), d = (N) => {
    const T = e.localToWorld(new L(N[0], N[1], N[2])).project(i);
    return { x: (T.x + 1) / 2 * r, y: (1 - T.y) / 2 * s, z: T.z, world: e.localToWorld(new L(N[0], N[1], N[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const N of [l, c])
    for (const T of [l, c]) {
      const P = (z) => {
        const H = [0, 0, 0];
        return H[o] = z[o], H[a[0]] = N[a[0]], H[a[1]] = T[a[1]], H;
      }, C = d(P(l)), S = d(P(c)), E = d(P(l.map((z, H) => (z + c[H]) / 2)));
      if (E.z > 1) continue;
      const k = n === "z" ? E.x : T === l ? -E.world.distanceTo(i.position) : -1 / 0;
      (!h || k > h.score) && (h = { a: C, b: S, mid: E, score: k });
    }
  if (!h) return null;
  const m = c[o] - l[o];
  let p = h.b.x - h.a.x, g = h.b.y - h.a.y;
  const y = Math.hypot(p, g);
  if (!m || y < 1) return null;
  p /= y, g /= y, (p < -0.2 || Math.abs(p) <= 0.2 && g > 0) && (p = -p, g = -g);
  let w = h.mid.x - f.x, M = h.mid.y - f.y;
  const v = Math.hypot(w, M) || 1;
  return w /= v, M /= v, {
    edge: [h.mid.x, h.mid.y],
    out: [w, M],
    dir: [p, g],
    pxPerMm: y / m
  };
}
const gr = 14, Rp = 800;
function Qu(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new L();
  for (const p of lp(e.part, t)) {
    const g = p.geometry.getAttribute("position");
    for (let y = 0; y < g.count; y += Math.ceil(g.count / Rp))
      p.localToWorld(a.fromBufferAttribute(g, y)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (p, g, y) => Math.max(g, Math.min(p, y)), d = l.left + l.width - n.offsetWidth, f = r + gr <= d ? r + gr : i - gr - n.offsetWidth >= l.left ? i - gr - n.offsetWidth : d, h = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const m = mo(e.covers, c(f, l.left, d), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(m[0])}px, ${Math.round(m[1])}px)`;
}
function Q5(e) {
  const t = new Tt();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function J5(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = mo(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const e3 = 4;
function t3(e, t, n, i) {
  const r = [], s = new L(), o = Math.ceil(t.reduce((f, h) => f + h.geometry.getAttribute("position").count, 0) / Rp);
  for (const f of t) {
    const h = f.geometry.getAttribute("position");
    for (let m = 0; m < h.count; m += o)
      f.localToWorld(s.fromBufferAttribute(h, m)).project(e.camera), r.push(new Mt((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new Om().setFromPoints(r).getCenter(new Mt()), l = new Mt(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const d = Math.max(...r.map((f) => f.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, d + i / 2 + e3));
}
function n3(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], d = c && !e.explode && !e.hiding && e.loaded === e.generation ? Pp(e, c) : [], f = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, h = d[f];
    for (const k of [l.handle, l.tag]) k && (k.style.visibility = h ? "visible" : "hidden");
    if (!h) continue;
    const { left: m, top: p, width: g, height: y } = e.free, w = (k, z, H, B) => mo(e.covers, Math.max(m, Math.min(k, m + g - H)), Math.max(p, Math.min(z, p + y - B)), H, B), M = l.handle.offsetWidth, v = l.handle.firstElementChild?.offsetWidth ?? M, N = t3(e, dl(e, c).meshes, h, v);
    let [T, P] = w(N.x - M / 2, N.y - M / 2, M, M);
    r && Math.hypot(T + M / 2 - r[0], P + M / 2 - r[1]) < M / 2 + 12 && (T = r[0] - M - 14);
    for (let k = 0; k < 6 && s.some(([z, H]) => Math.hypot(z - T, H - P) < M); k++) T += 12;
    s.push([T, P]);
    const C = d[Math.max(0, f - 1)], S = d[Math.min(d.length - 1, f + 1)], E = Math.atan2(S.y - C.y, S.x - C.x);
    if (l.handle.style.transform = `translate(${T}px, ${P}px) rotate(${Math.abs(E) > Math.PI / 2 ? E + Math.PI : E}rad)`, l.tag) {
      const k = P - l.tag.offsetHeight - 8, z = w(T + M / 2 - l.tag.offsetWidth / 2, k < p ? P + M + 8 : k, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(z[0])}px, ${Math.round(z[1])}px)`;
    }
  }
}
const Ju = ({ scenery: e = !0, explode: t }) => e && !t;
function KN(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: d, settleKey: f, purge: h, explode: m, className: p } = e, g = Ju(e), [y, w] = O(!1), M = y || !!e.gridfinity, v = I(null), N = I(null), T = I(null), P = I(!1), C = I(null), S = I(null), E = I(null), k = I(e);
  k.current = e;
  const z = I(!1), H = I([]), B = I([]), oe = I(null), j = I(null), ie = I(null), Y = I([]), [G, V] = O(null), Z = I([]), se = Ee(() => h5(e.sketch), [e.sketch?.id]), pe = I(se);
  pe.current = se;
  const ot = e.anchors ?? [], Ze = e.sizes ?? [], $e = [...ot.map((x) => `${x.key}@${x.point.join(",")}`), ...Ze.map((x) => `${x.key}@${x.axis}`)].join("|");
  qe(() => {
    e.anchors?.length && T.current?.place();
  }, [e.anchors]), _(() => {
    T.current?.render();
  }, [$e]), _(() => {
    const x = N.current;
    if (!x) return;
    const D = new ss();
    D.background = new Wt(Ii().stage);
    const R = new Fm(45, 1, 0.1, 1e4);
    R.up.set(0, 0, 1);
    const K = new Ne(), ee = new Ne(), [U, ne, ae, fe] = [new Ne(), new Ne(), new Ne(), new Ne()];
    K.add(ee, U, ne, ae, fe), D.add(K);
    const xe = new Nd(new L(0, 0, -1), Cp), He = new A5(xe);
    D.add(He.group);
    const Qe = new k5(D), A = {
      renderer: null,
      scene: D,
      camera: R,
      controls: null,
      plane: xe,
      studio: Qe,
      cut: He,
      shade: !0,
      root: K,
      rims: new Ne(),
      marks: ee,
      ruler: U,
      picks: ne,
      hover: ae,
      over: "",
      measured: [],
      chosen: null,
      trail: fe,
      paths: /* @__PURE__ */ new Map(),
      posed: "",
      part: null,
      fading: null,
      ghost: null,
      sketch: null,
      change: null,
      changeBox: null,
      plate: null,
      floorGrid: e.floorGrid ?? !0,
      openFloor: !!e.openFloor,
      keptClear: e.keptClear,
      plateSize: null,
      pitch: Ou,
      purge: null,
      glows: [],
      previewing: !1,
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new L(), added: 0 },
      free: { left: 0, top: 0, width: 0, height: 0 },
      freeRaf: 0,
      outline: null,
      box: new Tt(),
      size: 0,
      framed: !1,
      generation: 0,
      loaded: 0,
      targetGeneration: 0,
      quiet: !1,
      touched: !1,
      covers: [],
      hiding: !1,
      lastW: 0,
      lastH: 0,
      raf: 0,
      nudgeRaf: 0,
      purgeRaf: 0,
      camTimer: null,
      before: null,
      recut: null,
      leaving: null,
      hand: !1,
      render: () => {
      },
      report: () => {
      },
      place: () => {
      },
      localBox: null
    };
    T.current = A, x.__nurbViewer = A;
    try {
      A.renderer = M5();
    } catch {
      x.setAttribute("data-nogl", "");
    }
    const yt = A.renderer?.domElement ?? null;
    let Be, ln;
    const Jt = () => {
      Qe.furnish(A.renderer), A.render();
    };
    if (A.renderer && yt) {
      A.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), A.renderer.localClippingEnabled = !0, yt.className = "block h-full w-full";
      const { renderer: ke } = A;
      Qe.furnish(ke), yt.addEventListener("webglcontextrestored", Jt), x.appendChild(yt), A.controls = new qk(R, yt), Be = Gk(yt, A.controls, () => {
        C.current = S.current = null;
      }), ln = Qk(x, A.controls, { wake: () => A.render(!0), whole: nr });
    }
    const ui = () => {
      if (A.raf = 0, !A.renderer || !A.controls) return;
      const ke = ln.push(), be = A.controls.update() || ke;
      be || A.controls.stopMotion(), A.shade && (A.shade = !1, Qe.cast(A.renderer, Q5(A))), A.renderer.render(D, R);
      const Ge = k.current.piece;
      Ge && A.part && A.loaded === A.generation && (A.outline ??= new y5(), A.outline.draw(A.renderer, R, lp(A.part, Ge.index), Pn() ? 15593974 : 1185825)), v.current && i5(v.current, R), A.place(), be && A.render(!0);
    };
    A.place = () => {
      const ke = x.getBoundingClientRect();
      A.covers = (k.current.covers ?? []).flatMap(({ current: Et }) => {
        const Je = Et?.getBoundingClientRect();
        return Je?.width ? [[Je.left - ke.left, Je.top - ke.top, Je.bottom - ke.top]] : [];
      });
      const be = A.part?.children.find((Et) => Et.isMesh && !Ke(Et.name));
      let Ge = null;
      for (const [Et, Je] of (k.current.anchors ?? []).entries()) {
        const ue = H.current[Et];
        if (!ue) continue;
        const Pe = Je.asShown ? A.part : be, gt = Pe ? Pe.localToWorld(new L(...Je.point)).project(R) : null;
        if (!gt || gt.z > 1 || !Je.asShown && (A.explode || A.previewing) || A.loaded !== A.generation) {
          ue.style.visibility = "hidden";
          continue;
        }
        const xt = (gt.x + 1) / 2 * A.lastW, lt = A.free.left + A.free.width, et = xt > lt - F5;
        ue.toggleAttribute("data-flip", et), ue.style.visibility = "visible";
        const bt = (1 - gt.y) / 2 * A.lastH;
        if (Je.asShown && (Ge = [xt, bt]), Je.keepVisible) {
          const cn = xt - (et ? ue.offsetWidth : 0), un = Math.max(A.free.left + 10, Math.min(cn, lt - ue.offsetWidth - 10)), dn = A.free.top + A.free.height, $n = bt + ue.offsetHeight + 24 < dn, go = cn === un ? 0 : $n ? 20 : -ue.offsetHeight - 10, or = Math.max(A.free.top + 12, Math.min(bt + go, dn - ue.offsetHeight - 10));
          ue.style.setProperty("--pin-x", `${cn - un}px`), ue.style.setProperty("--pin-y", `${bt - or}px`), ue.style.transform = `translate(${un}px, ${or}px)`;
        } else
          ue.style.transform = `translate(${xt}px, ${bt}px)${et ? " translateX(-100%)" : ""}`;
      }
      for (const [Et, Je] of (k.current.sizes ?? []).entries()) {
        const ue = B.current[Et];
        if (!ue) continue;
        const Pe = !be || !A.localBox || A.explode ? null : Z5(be, A.changeBox ?? A.localBox, Je.axis, R, A.lastW, A.lastH);
        if (!Pe || Pe.edge[0] < 0 || Pe.edge[0] > A.lastW || Pe.edge[1] < 0 || Pe.edge[1] > A.lastH) {
          ue.style.visibility = "hidden";
          continue;
        }
        ue.style.visibility = "visible", ue.dataset.dx = String(Pe.dir[0]), ue.dataset.dy = String(Pe.dir[1]), ue.dataset.pxMm = String(Pe.pxPerMm);
        const [gt, xt] = Pe.out, lt = ue.offsetWidth / 2, et = ue.offsetHeight / 2, bt = Y5 + Math.min(gt ? lt / Math.abs(gt) : 1 / 0, xt ? et / Math.abs(xt) : 1 / 0), cn = Pe.edge[0] + gt * bt - lt, un = Pe.edge[1] + xt * bt - et, { left: dn, top: $n, width: go, height: or } = A.free, kl = mo(A.covers, Math.max(dn + 4, Math.min(cn, dn + go - 2 * lt - 4)), Math.max($n + 4, Math.min(un, $n + or - 2 * et - 4)), 2 * lt, 2 * et);
        ue.style.transform = `translate(${kl[0]}px, ${kl[1]}px)`;
      }
      Qu(A, k.current.piece?.index, j.current), J5(A, ie.current), n3(A, k.current.playback, Y.current, ie.current, Ge);
      const mt = [];
      for (const [Et, Je] of pe.current.entries()) {
        const ue = Z.current[Et];
        if (!ue) continue;
        const Pe = A.sketch?.visible ? A.sketch.localToWorld(Je.point.clone()).project(R) : null, [gt, xt] = [ue.offsetWidth, ue.offsetHeight], lt = Pe ? (Pe.x + 1) / 2 * A.lastW - gt / 2 : 0, et = Pe ? (1 - Pe.y) / 2 * A.lastH - xt / 2 : 0, bt = !!Pe && Pe.z <= 1 && mt.every(([cn, un, dn, $n]) => lt > dn || lt + gt < cn || et > $n || et + xt < un);
        ue.style.visibility = bt ? "visible" : "hidden", bt && (ue.style.transform = `translate(${lt}px, ${et}px)`, mt.push([lt - 4, et - 4, lt + gt + 4, et + xt + 4]));
      }
    }, A.render = (ke) => {
      ke || (A.shade = !0), !(!A.renderer || A.raf) && (A.raf = requestAnimationFrame(ui));
    };
    const In = (ke, be) => {
      const Ge = Math.floor(ke), mt = Math.floor(be);
      !Ge || !mt || Ge === A.lastW && mt === A.lastH || (A.lastW = Ge, A.lastH = mt, A.renderer?.setSize(Ge, mt, !1), di(!0));
    }, di = (ke) => {
      const be = k.current.free?.current?.getBoundingClientRect(), Ge = x.getBoundingClientRect(), mt = be?.width && be.height ? { left: be.left - Ge.left, top: be.top - Ge.top, width: be.width, height: be.height } : { left: 0, top: 0, width: A.lastW, height: A.lastH };
      be && (x.style.setProperty("--free-left", `${mt.left}px`), x.style.setProperty("--free-bottom", `${A.lastH - mt.top - mt.height}px`)), H5(A, mt, !!k.current.camera || A.touched || !!A.nudgeRaf || !!A.before, ke || !A.free.width);
    }, Ae = new ResizeObserver((ke) => {
      const be = ke[ke.length - 1].contentRect;
      In(be.width, be.height);
    });
    Ae.observe(x), In(x.clientWidth, x.clientHeight);
    const pt = k.current.free?.current, at = pt ? new ResizeObserver(() => {
      x.clientWidth === A.lastW && x.clientHeight === A.lastH && di(!1);
    }) : null;
    pt && at?.observe(pt);
    const Pt = A.report = () => {
      A.camTimer = null, A.controls && k.current.onCamera?.({
        position: A.camera.position.toArray(),
        target: A.controls.target.toArray()
      });
    }, Ie = () => {
      A.before && (A.before = null, k.current.onTurned?.());
    }, $t = () => {
      A.render(!0), !(A.quiet || !A.part && !A.sketch) && (A.touched = !0, V(null), Ie(), A.camTimer && clearTimeout(A.camTimer), A.camTimer = setTimeout(Pt, 250));
    };
    A.controls?.addEventListener("change", $t);
    function nr(ke) {
      if (!A.controls || !(A.part || A.sketch)) return;
      const be = Kr(A), Ge = be.position.clone().sub(be.target);
      A.controls.stopMotion(), A.quiet = !0, Ni(A), ke && !A.keptClear ? Oi(A.camera, A.controls, A.box, Ge) : hl(A), Ys(A), A.quiet = !1, A.touched = !0, V(null), Ie(), Xr(A, be, A.report);
    }
    const On = () => {
      A.hand = !0, A.nudgeRaf && (cancelAnimationFrame(A.nudgeRaf), A.nudgeRaf = 0, A.quiet = !1, Ie());
    }, ir = () => {
      A.hand = !!A.controls?.hasPointer() || !!ln?.holds();
    };
    A.controls?.addEventListener("start", On), A.controls?.addEventListener("end", ir);
    const rr = new MutationObserver(() => {
      D.background = new Wt(Ii().stage), A.plate && mn(A, A.plateSize), A.sketch && f5(A.sketch), Pr(A, A.previewing || k.current.trail ? k.current.playback : void 0, k.current.trail), Qe.tint(), A.render();
    });
    return rr.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      rr.disconnect(), Ae.disconnect(), at?.disconnect(), A.freeRaf && cancelAnimationFrame(A.freeRaf), A.outline?.dispose(), A.raf && cancelAnimationFrame(A.raf), A.nudgeRaf && cancelAnimationFrame(A.nudgeRaf), A.camTimer && (clearTimeout(A.camTimer), Pt()), A.generation++, A.targetGeneration++;
      for (const ke of [A.rims, A.ruler, A.picks, A.hover, A.trail]) Me(ke);
      A.controls?.removeEventListener("change", $t), A.controls?.removeEventListener("start", On), A.controls?.removeEventListener("end", ir), Be?.(), ln?.leave(), A.controls?.dispose(), He.dispose(), Qe.dispose(), Zs(A);
      for (const ke of ee.children) Me(ke);
      mr(A), A.part && Me(A.part), A.sketch && Me(A.sketch), A.change && Me(A.change), A.ghost && (A.ghost.geometry.dispose(), A.ghost.material.dispose()), A.plate && Me(A.plate), yt?.removeEventListener("webglcontextrestored", Jt), A.renderer && N5(A.renderer), delete x.__nurbViewer, T.current = null;
    };
  }, []), _(() => {
    const x = T.current;
    if (!x || !x.controls) return;
    const D = ++x.generation;
    mr(x);
    const R = () => {
      x.part && (x.root.remove(x.part), x.ghost && x.part.remove(x.ghost), Me(x.part), x.part = null, x.localBox = null);
    };
    if (!t && !e.comparison) {
      Uu(x), R(), hi(x, null), Qt(x, null), x.pieces = 0, k.current.onPieces?.([]), mn(x, k.current.bed), Gu(x), x.cut.detach(), pi(x, [], null, null), bn(x, k.current.section);
      return;
    }
    const K = new Ml();
    (e.comparison ? K.parseAsync(Uint8Array.from(atob(e.comparison.glb), (U) => U.charCodeAt(0)).buffer, "") : K.loadAsync(t)).then((U) => {
      if (D !== x.generation) {
        Me(U.scene);
        return;
      }
      const ne = J2(U.scene, x.plane, Oe);
      if (x.loaded = D, x.loadedUrl = t ?? void 0, !ne.children.length) {
        R(), Me(ne), x.cut.detach(), pi(x, [], null, null), bn(x, k.current.section);
        return;
      }
      Uu(x);
      const ae = x.part;
      ae && x.ghost && ae.remove(x.ghost), x.ghost && ne.add(x.ghost), Yu(ne, Ju(k.current)), k.current.comparison && Xu(ne, k.current.comparison.layer), x.hardware = k.current.hardware ?? !0, k.current.seeThrough && mu(ne, !0), x.root.add(ne, x.rims), x.part = ne, x.localBox = X5(ne), hi(x, null), Qt(x, null);
      const fe = nk(ne);
      x.pieces = fe.length, Zu(x, ne, k.current.hiddenPieces ?? []), Hu(x, k.current.camera), Xo(x, k.current.explode ?? 0, k.current.up), x.posed = "", Yo(x, k.current.playback, { ...k.current, section: null }), Pr(x, k.current.playback, k.current.trail), k.current.onPieces?.(fe), mn(x, k.current.bed), Ku(x, k.current.purge, z), E.current = k.current.camera ?? null, hi(x, k.current.change), x.cut.detach(), bn(x, k.current.section), Jo(x, k.current), pi(x, k.current.findings ?? [], k.current.highlight, k.current.sharpEdges);
      const xe = x.sketch;
      Zo(x, k.current.sketch, null);
      const He = ae && xe ? new Ne().add(ae, xe) : ae ?? xe;
      He && (x.root.add(He), Qo(x, He, ne, !!k.current.instantSwap)), k.current.follow && (_u(x, !0), Wu(x, k.current.follow, k.current.onTurned)), x.render();
    }).catch((U) => {
      if (D !== x.generation) return;
      hi(x, k.current.change), k.current.comparison?.failed();
      const ne = x.sketch;
      Zo(x, k.current.sketch, null), Qo(x, ne, x.sketch, !0), x.render(), console.warn(`ViewerIsland: could not load ${t}`, U);
    });
  }, [t, e.comparison?.glb]), _(() => {
    const x = T.current;
    !x || !e.comparison || (Xu(x.part, e.comparison.layer), x.render());
  }, [e.comparison?.layer]), _(() => {
    const x = T.current;
    if (!x) return;
    const { sketch: D } = k.current;
    if (t && x.loaded !== x.generation || !D && !x.sketch) return;
    mr(x);
    const R = x.sketch;
    Zo(x, D, k.current.camera), x.part || mn(x, k.current.bed), Qo(x, R, x.sketch, !1), x.render();
  }, [e.sketch?.id]);
  const Ue = JSON.stringify(e.change ?? null);
  _(() => {
    const x = T.current;
    !x || t && x.loaded !== x.generation || !e.change && !x.change || (hi(x, e.change), x.render());
  }, [Ue]);
  const At = (i ?? [0, 0, 0]).join(",");
  _(() => {
    const x = T.current;
    if (!x || !x.controls) return;
    const D = ++x.targetGeneration;
    if (x.ghost && (x.ghost.parent?.remove(x.ghost), x.ghost.geometry.dispose(), x.ghost.material.dispose(), x.ghost = null), !n) {
      x.render();
      return;
    }
    new Ml().loadAsync(n).then((R) => {
      if (D !== x.targetGeneration) {
        Me(R.scene);
        return;
      }
      const K = $5(R.scene);
      if (!K) return;
      K.attributes.normal || K.computeVertexNormals();
      const ee = new Te(
        K,
        new wd({
          color: Oe.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Ln,
          clippingPlanes: [x.plane]
        })
      );
      ee.name = "target";
      const U = At.split(",").map(Number);
      ee.position.set(U[0], U[1], U[2]), x.ghost = ee, x.part?.add(ee), x.render();
    }).catch(() => {
    });
  }, [n, At]), qe(() => {
    const x = T.current;
    x && Jo(x, k.current);
  }, [t, e.holes, e.activeSize]), qe(() => {
    C.current = S.current = null, N.current && (N.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Ce = e.follow?.id;
  qe(() => {
    const x = T.current;
    x && _u(x, !!Ce);
  }, [Ce]);
  const Yt = I(e.posedBy);
  qe(() => {
    const x = T.current;
    if (!x) return;
    const D = x.loadedUrl === t ? e.playback : void 0, R = Yt.current !== e.posedBy;
    R && !Yt.current && (x.recut = x.cut.keep()), R && !e.posedBy && (x.recut?.(), x.recut = null), Yt.current = e.posedBy, Yo(x, D, R ? { ...k.current, section: null } : k.current), Pr(x, D, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), qe(() => {
    const x = T.current;
    x && Ep(x, e.measurement);
  }, [e.measurement]), qe(() => {
    const x = T.current;
    x && Dp(x, e.selected);
  }, [e.selected]), _(() => {
    const x = T.current;
    x && !e.measuring && yn(x, null);
  }, [e.measuring]), _(() => {
    const x = T.current;
    !x || x.loaded !== x.generation || pi(x, r ?? [], s, o);
  }, [r, s, o]), _(() => {
    const x = T.current;
    x && (Yu(x.part, g), x.render());
  }, [g]), _(() => T.current?.render(!0), [e.motionHandles]), _(() => {
    const x = T.current;
    x && (x.hardware = e.hardware ?? !0, li(x), x.render());
  }, [e.hardware]), _(() => {
    const x = T.current;
    x && (x.floorGrid = e.floorGrid ?? !0, x.openFloor = !!e.openFloor, x.keptClear = e.keptClear, x.floorGrid || Zs(x), mn(x, a), Gu(x), x.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear)]);
  const an = !!e.seeThrough;
  _(() => {
    const x = T.current;
    x?.part && (mr(x), mu(x.part, an), x.render());
  }, [an]);
  const Ot = I(f);
  _(() => {
    const x = T.current, D = Ot.current;
    Ot.current = f, !(!x || f === void 0 || f === D || x.before) && G5(x);
  }, [f]), _(() => {
    const x = T.current;
    x && Ku(x, h, z);
  }, [h, a?.[0], a?.[1]]), _(() => {
    let x = null;
    const D = () => {
      w(!0), x && clearTimeout(x), x = setTimeout(() => w(!1), R5);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), x && clearTimeout(x);
    };
  }, []), _(() => {
    const x = T.current;
    x && (x.pitch = M ? D5 : Ou, mn(x, k.current.bed), x.render());
  }, [M]);
  const st = (l ?? [0, 0, 1]).join(",");
  _(() => {
    const x = T.current;
    if (!x) return;
    const D = new L(...st.split(",").map(Number)).normalize();
    x.root.quaternion.setFromUnitVectors(D, new L(0, 0, 1)), x.root.updateMatrixWorld(!0), x.part && (Hu(x, k.current.camera), Xo(x, x.explode, k.current.up), mn(x, k.current.bed), bn(x, k.current.section), Jo(x, k.current), pi(x, k.current.findings ?? [], k.current.highlight, k.current.sharpEdges)), x.render();
  }, [st]), _(() => {
    const x = T.current;
    if (x) {
      x.measured.length && x.explode !== (m ?? 0) && k.current.onMeasure?.(null), Xo(x, m ?? 0, k.current.up), !m && x.loadedUrl === t && Yo(x, k.current.playback, { ...k.current, section: null });
      for (const D of x.picks.children) D.matrixWorldNeedsUpdate = !0;
    }
  }, [m]), _(() => {
    const x = T.current;
    x && bn(x, c);
  }, [c]);
  const Zt = (e.hiddenPieces ?? []).join(",");
  _(() => {
    const x = T.current;
    x?.part && (Zu(x, x.part, k.current.hiddenPieces ?? []), bn(x, k.current.section));
  }, [Zt]), _(() => {
    const x = T.current;
    x && Wu(x, k.current.follow, k.current.onTurned);
  }, [Ce]), qe(() => {
    const x = T.current;
    x && (Qu(x, e.piece?.index, j.current), x.render());
  }, [e.piece]);
  const F = !!e.onPick || !!e.measuring;
  _(() => {
    const x = T.current;
    x && F && Qt(x, null);
  }, [F]), _(() => {
    const x = T.current;
    if (!x || !(x.part || x.sketch) || !d || O5(d, E.current) || (E.current = d, x.before)) return;
    x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !0;
    const D = ul(x, d, x.box);
    x.quiet = !1, D && x.render();
  }, [d]);
  function Q(x) {
    const D = T.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), Ni(D), x === "home")
        Oi(D.camera, D.controls, D.box);
      else {
        const R = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(x), x[0] === 0 && x[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(R).add(D.controls.target), D.controls.update();
      }
      Ys(D);
    }
  }
  function le(x) {
    const D = T.current;
    if (!D?.controls || !D.part) return;
    const R = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), Ni(D);
    const { position: K, target: ee } = Tp(x, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(K), D.controls.target.copy(ee), D.controls.update(), D.quiet = !1, D.touched = !0, D.before && (D.before = null, k.current.onTurned?.()), Xr(D, R, () => {
      V(x.name), D.report();
    }), D.render(!0);
  }
  function ve() {
    const x = T.current;
    x?.before && (x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !1, x.before = null, k.current.onTurned?.());
  }
  const me = (x, D) => {
    const R = N.current?.getBoundingClientRect();
    if (!R?.width || !R.height) return null;
    const K = new Im();
    return K.setFromCamera(
      new Mt((x.clientX - R.left) / R.width * 2 - 1, -((x.clientY - R.top) / R.height) * 2 + 1),
      D.camera
    ), K;
  };
  function ht(x, D, R, K = !1, ee = R) {
    const U = (x.part?.children ?? []).filter((A) => A.isMesh && A.visible), ne = (A) => !x.cut.on || x.plane.distanceToPoint(A.point) >= 0, ae = D.intersectObjects(U.filter((A) => !Ke(A.name)), !1).find(ne), fe = ee ? D.intersectObjects(U.filter((A) => A.name === "context"), !1).find(ne) : void 0, xe = fe && (!ae || fe.distance < ae.distance) ? fe : ae, He = (A) => 2 * Math.tan(Mn.degToRad(x.camera.fov / 2)) * A / (x.free.height || x.lastH || 1);
    if (x.part && !x.cut.on) {
      const A = Ek(D.ray.clone().applyMatrix4(x.part.matrixWorld.clone().invert()), U.filter((Be) => !Ke(Be.name)));
      if (A && (!xe || xe.distance > A.far && A.found.feature.across < He(A.far) * 40)) return A.found;
    }
    if (!xe?.face || xe.faceIndex == null) return null;
    const Qe = He(x.camera.position.distanceTo(xe.point));
    return $i(xe.object, xe.faceIndex, xe.object.worldToLocal(xe.point.clone()), xe.face.normal, R ? Qe * (K ? 14 : 7) : 0, xe === ae ? "part" : "object");
  }
  function bl(x, D, R) {
    const K = R ?? ht(x, D, !1, !1, !0);
    if (!K) return null;
    const ee = K.feature.on === "object" || ["spot", "curved"].includes(K.feature.kind), U = ee ? Pk(K) : K, ne = ee ? [U] : Dk(U, x.part.children.filter((fe) => fe.isMesh && !Ke(fe.name))), ae = `${U.mesh.uuid}:${U.shape.slice(0, 9).join()}`;
    return x.chosen = { id: ae, found: ne }, { ...U.feature, id: ae, count: ne.length };
  }
  function cm(x, D, R) {
    if (ht(x, D, !1)?.feature.kind === "hole") return null;
    const K = (x.part?.children ?? []).filter((ae) => ae.isMesh && ae.visible && !Ke(ae.name)), ee = (x.part?.children ?? []).filter((ae) => ae.isMesh && ae.visible && ae.name === "context"), U = D.intersectObjects([...K, ...ee], !1).find((ae) => !x.cut.on || x.plane.distanceToPoint(ae.point) >= 0);
    if (!U?.face || U.faceIndex == null || U.object.name === "context") return null;
    const ne = 2 * Math.tan(Mn.degToRad(x.camera.fov / 2)) * x.camera.position.distanceTo(U.point) / (x.free.height || x.lastH || 1);
    return _k(K, U.object, U.faceIndex, U.object.worldToLocal(U.point.clone()), U.face.normal, ne * (R ? 14 : 7));
  }
  function wl(x, D) {
    const R = (x.part?.children ?? []).filter((U) => U.isMesh && U.visible && !Ke(U.name)), K = D.intersectObjects(R, !1)[0];
    if (!K?.face) return;
    const ee = K.object.userData.piece?.index;
    return Uk(R.filter((U) => U.userData.piece?.index === ee), {
      mesh: K.object,
      point: K.object.worldToLocal(K.point.clone()),
      normal: K.face.normal
    });
  }
  function vl(x, D) {
    const R = k.current.playback;
    if (!R || !D || !x.part || x.loadedUrl !== t || x.loaded !== x.generation) return;
    const K = D.intersectObjects(x.part.children.filter((ne) => ne.visible && ne.isMesh), !1).find((ne) => !x.cut.on || x.plane.distanceToPoint(ne.point) >= 0), ee = K?.object.userData.piece;
    if (!K || !ee) return;
    const U = R.tracks.findIndex((ne) => ne.pieces.includes(ee.index));
    if (U >= 0) return { index: U, piece: ee, point: K.point };
  }
  const Qt = (x, D, R, K = "") => {
    const ee = oe.current, U = N.current?.getBoundingClientRect();
    if (ee && U && D && R) {
      ee.textContent = re(D) + K;
      const ne = Math.min(R.clientX - U.left + 14, U.width - ee.offsetWidth - 8), ae = Math.min(R.clientY - U.top + 14, U.height - ee.offsetHeight - 8);
      ee.style.transform = `translate(${ne}px, ${ae}px)`, ee.style.visibility = "visible";
    } else ee && (ee.style.visibility = "hidden");
    N.current && (N.current.style.cursor = D ? "pointer" : ""), !(D === x.lit || !x.part) && (x.lit = D, uk(x.part, D), x.render(!0));
  };
  return /* @__PURE__ */ b(
    "div",
    {
      ref: N,
      className: $("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", p),
      onMouseDown: (x) => {
        P.current && x.preventDefault();
      },
      onPointerDown: (x) => {
        P.current = !1;
        const D = T.current, R = k.current.playback;
        if (C.current = null, S.current = x.isPrimary === !1 || D?.controls?.enabled === !1 ? null : [x.clientX, x.clientY], !S.current || !R || !D?.part || x.target !== D.renderer?.domElement || x.button !== 0 || x.shiftKey || x.ctrlKey || x.metaKey) return;
        const K = vl(D, me(x, D));
        if (!K) return;
        D.controls?.stopMotion();
        const ee = R.tracks[K.index], { width: U, height: ne } = x.currentTarget.getBoundingClientRect();
        C.current = {
          id: x.pointerId,
          origin: new Mt(x.clientX, x.clientY),
          index: K.index,
          active: !1,
          start: ee === R.track ? R.frame : ee.positions.indexOf(ee.at),
          path: kk(ee, K.piece.index, K.point, D.part, D.camera, U, ne)
        };
      },
      onLostPointerCapture: () => {
        C.current = null;
      },
      onPointerCancel: () => {
        C.current = S.current = null;
      },
      onPointerMove: (x) => {
        const D = T.current, R = C.current, { onPiece: K, onPick: ee, playback: U } = k.current;
        if (R && U && R.id === x.pointerId) {
          const fe = new Mt(x.clientX, x.clientY).sub(R.origin);
          if (!R.active) {
            if (fe.length() <= 5) return x.stopPropagation();
            if (S.current = null, D && Qt(D, null), Math.abs(fe.cross(R.path)) > Math.abs(fe.dot(R.path))) {
              C.current = null;
              return;
            }
            R.active = !0, x.currentTarget.style.cursor = "grabbing";
          }
          x.stopPropagation();
          const xe = U.tracks[R.index], He = xe.positions.length - 1, Qe = Math.round(fe.dot(R.path) / R.path.lengthSq() * He);
          ve(), U.seek(xe, Math.max(0, Math.min(He, R.start + Qe)), !0);
          return;
        }
        if (k.current.onSide) {
          if (!D?.part || x.buttons || x.target !== D.renderer?.domElement) return;
          const fe = me(x, D);
          return yn(D, fe && wl(D, fe) || null);
        }
        if (k.current.measuring) {
          if (!D?.part || x.buttons || x.target !== D.renderer?.domElement) return;
          const fe = me(x, D);
          return yn(D, fe && ht(D, fe, !0));
        }
        if (!D?.part || !D.pieces || !K && !U || ee || x.buttons) return;
        const ne = me(x, D), ae = vl(D, ne);
        ae ? (Qt(D, ae.piece.part || null, x, " · Drag to move"), x.currentTarget.style.cursor = "grab") : Qt(D, ne && K && xu(D.part, ne, D.plane, D.cut.on)?.part || null, x);
      },
      onPointerLeave: () => {
        const x = T.current;
        x && (Qt(x, null), yn(x, null));
      },
      onPointerUp: (x) => {
        C.current && (x.currentTarget.style.cursor = ""), C.current = null;
        const D = S.current;
        S.current = null;
        const R = T.current, { onHighlight: K, onPick: ee, onPiece: U, holes: ne, faces: ae, onFeature: fe, measuring: xe, onMeasure: He, onSelect: Qe, onSide: A, onHand: yt } = k.current;
        if (!D || !R || !K && !ee && !U && !fe && !xe && !Qe && !A || Math.hypot(x.clientX - D[0], x.clientY - D[1]) > 5) return;
        const Be = me(x, R);
        if (!Be) return;
        if (A) {
          if (x.button !== 0 || R.loaded !== R.generation) return;
          const Ae = wl(R, Be);
          return Ae === void 0 ? void 0 : (yn(R, null), A(Ae && { normal: Ae.feature.normal, piece: Ae.feature.piece }));
        }
        if (xe) {
          if (x.button !== 0 || R.loaded !== R.generation) return;
          const Ae = ht(R, Be, !0, x.pointerType === "touch");
          if (!Ae) return;
          R.measured = R.measured.length === 1 ? [R.measured[0], Ae] : [Ae], yn(R, null), He?.(Ok(R.measured[0], R.measured[1], R.explode > 0 || R.previewing));
          return;
        }
        if (ee) {
          if (x.button !== 0 || R.loaded !== R.generation) return;
          const Ae = (R.part?.children ?? []).filter((Ie) => Ie.isMesh && Ie.visible), pt = (Ie) => !R.cut.on || R.plane.distanceToPoint(Ie.point) >= 0, at = Be.intersectObjects(Ae.filter((Ie) => !Ke(Ie.name)), !1).find(pt), Pt = at ?? Be.intersectObjects(Ae.filter((Ie) => Ie.name === "context"), !1).find(pt);
          if (Pt?.face) {
            const Ie = Pt.object.worldToLocal(Pt.point.clone()), $t = Pt.face.normal;
            ee({ point: [Ie.x, Ie.y, Ie.z], normal: [$t.x, $t.y, $t.z], on: at ? "part" : "object" });
          }
          return;
        }
        const ln = R.marks.visible ? Be.intersectObjects(R.glows, !1).find((Ae) => !R.cut.on || R.plane.distanceToPoint(Ae.point) >= 0) : void 0, Jt = x.shiftKey;
        if (ln && !Jt) {
          K?.(ln.object.userData.finding);
          return;
        }
        const ui = U && R.part ? xu(R.part, Be, R.plane, R.cut.on) : null, In = yt && x.button === 0 && R.loaded === R.generation ? cm(R, Be, x.pointerType === "touch") : null;
        yt?.(!Jt && In?.spot || null, ui);
        const di = In?.spot.kind === "round" ? In.found : void 0;
        if (ui && U && !Jt) {
          Qt(R, null), U(ui, R.loaded === R.generation ? bl(R, Be, di) : null);
          return;
        }
        if (U?.(null), Qe && x.button === 0 && R.loaded === R.generation) {
          const Ae = bl(R, Be, di);
          (Ae || !Jt) && Qe(Ae, Jt);
        }
        if (fe && (ne?.length || ae?.length) && R.part && R.loadedUrl === t && R.loaded === R.generation && !R.explode && x.button === 0) {
          const Ae = R.part.children.filter((at) => at.isMesh && at.visible), pt = Be.intersectObjects(Ae, !1).find((at) => !R.cut.on || R.plane.distanceToPoint(at.point) >= 0);
          if (pt?.face && !Ke(pt.object.name)) {
            const at = pt.object.worldToLocal(pt.point.clone()), Pt = pt.face.normal, Ie = l5(ne ?? [], at, Pt, R.size), $t = ae?.filter(({ axis: On, center: ir, sign: rr }) => rr * Pt.getComponent(On) > 0.999 && Math.abs(at.getComponent(On) - ir[On]) < 1e-3), nr = Ie ?? ($t?.length === 1 ? $t[0] : null);
            if (nr) {
              P.current = x.pointerType === "touch", fe(nr);
              return;
            }
          }
        }
        fe?.(null), K?.(null);
      },
      children: [
        ot.map((x, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (R) => {
              H.current[D] = R;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (R) => R.stopPropagation(),
            onPointerUp: (R) => R.stopPropagation(),
            children: x.node
          },
          x.key
        )),
        Ze.map((x, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (R) => {
              B.current[D] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (R) => {
              P.current = !1, R.stopPropagation();
            },
            onPointerUp: (R) => R.stopPropagation(),
            onWheel: (R) => N.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", R.nativeEvent)),
            children: x.node
          },
          x.key
        )),
        e.piece ? /* @__PURE__ */ u(
          "div",
          {
            ref: j,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (x) => x.stopPropagation(),
            onPointerUp: (x) => x.stopPropagation(),
            onPointerMove: (x) => x.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        se.map(({ text: x }, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (R) => {
              Z.current[D] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: x
          },
          x
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((x, D) => /* @__PURE__ */ u(
          Tk,
          {
            ref: (R) => {
              Y.current[D] = R;
            },
            track: x,
            frame: x === e.playback.track ? e.playback.frame : x.positions.indexOf(x.at),
            path: () => T.current ? Pp(T.current, x) : [],
            onSeek: (R) => {
              ve(), k.current.playback?.seek(x, R, !0);
            }
          },
          D
        )),
        c && e.onSection ? /* @__PURE__ */ u(
          P5,
          {
            ref: ie,
            section: c,
            onSection: e.onSection,
            spot: () => {
              const x = T.current;
              return x ? x.cut.handle(x.camera, x.lastW, x.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ u(
          "div",
          {
            ref: oe,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ b(
          "div",
          {
            className: $("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              M && e.floorGrid !== !1 && /* @__PURE__ */ u("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ b("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ u("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ u(
                s5,
                {
                  cube: v,
                  snap: Q,
                  views: e.views,
                  at: G,
                  onView: le,
                  onSave: e.onSaveView && t ? async (x) => {
                    const D = T.current;
                    !D?.controls || !D.part || (await e.onSaveView?.(E5(x, D.part, D.camera, D.controls.target)), V(x));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (x) => {
                    await e.onRemoveView?.(x), V(null);
                  })
                }
              )
            ]
          }
        )
      ]
    }
  );
}
const i3 = he.out, r3 = { duration: te.settle, ease: i3 }, o3 = { duration: 0 };
function s3({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = O("idle"), r = I("idle"), s = I(0), o = I(null), a = I(!0), l = I(e);
  l.current = e;
  const c = Se(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), d = Se(() => {
    if (r.current === "pending") return;
    c();
    const f = ++s.current;
    r.current = "pending", i("pending");
    const h = (m) => {
      !a.current || f !== s.current || (r.current = m, i(m), o.current = setTimeout(() => {
        !a.current || f !== s.current || (r.current = "idle", i("idle"));
      }, t));
    };
    Promise.resolve().then(() => l.current()).then(
      () => h("success"),
      () => h("error")
    );
  }, [c, t]);
  return _(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: d, pending: n === "pending" };
}
function a3({ still: e }) {
  return /* @__PURE__ */ b(
    J.svg,
    {
      width: "11",
      height: "11",
      viewBox: "0 0 12 12",
      fill: "none",
      "aria-hidden": "true",
      className: "shrink-0",
      animate: e ? void 0 : { rotate: 360 },
      transition: e ? void 0 : { duration: te.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function ed({ d: e, extra: t }) {
  return /* @__PURE__ */ b(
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
function l3({
  label: e,
  pendingLabel: t = e,
  successLabel: n = "Done",
  errorLabel: i = "Try again",
  onAction: r,
  resetAfter: s = 1400,
  variant: o = "outline",
  disabled: a = !1,
  className: l
}) {
  const c = ye(), { status: d, run: f, pending: h } = s3({ action: r, resetAfter: s }), m = c ? o3 : r3, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(a3, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(ed, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(ed, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = p.find((y) => y.key === d) ?? p[0];
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(
      ge,
      {
        variant: o,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (An("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((y) => /* @__PURE__ */ b(
          J.span,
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
const c3 = 9, es = /* @__PURE__ */ new Set();
function Lp(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function Vp(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: Lp(e) };
}
function u3({ name: e, font: t, className: n, children: i }) {
  const r = I(null), [s, o] = O(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return _(() => {
    if (s || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && o(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [s]), /* @__PURE__ */ u("span", { ref: r, className: n, style: s ? Vp(e, t) : void 0, children: i });
}
function d3(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || es.has(t.name) || (es.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(Lp(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => es.delete(t.name)));
}
function f3({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: s
}) {
  const [o, a] = O(!1), [l, c] = O(null), [d, f] = O(""), h = I(null), m = I(null), p = Ee(() => n.filter((S) => t.includes(S.name) || S.kind === "installed"), [n, t]), g = Ee(() => [...new Set(p.map((S) => S.kind))], [p]), y = p.length >= c3 && g.length > 1, w = d.trim().toLowerCase(), M = p.filter((S) => (!y || !l || S.kind === l) && (!w || S.name.toLowerCase().includes(w))), v = n.find((S) => S.name === i), N = n.length > 0 && !v;
  _(() => d3(p), [p]), _(() => {
    if (!o) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), m.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const S = (E) => {
      h.current?.contains(E.target) || a(!1);
    };
    return document.addEventListener("pointerdown", S), () => document.removeEventListener("pointerdown", S);
  }, [o]);
  const T = (S) => r.trim() || S, P = (S) => {
    S.error || (s(S.name), a(!1), h.current?.querySelector("button")?.focus());
  }, C = (S) => {
    const E = [...m.current?.querySelectorAll('[role="option"]') ?? []], k = E.indexOf(document.activeElement);
    if (S.key === "ArrowDown" || S.key === "ArrowUp") {
      S.preventDefault();
      const z = S.key === "ArrowDown" ? Math.min(k + 1, E.length - 1) : Math.max(k - 1, 0);
      E[z]?.focus();
    } else S.key === "Escape" && (S.preventDefault(), a(!1), h.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ b("div", { ref: h, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ b(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": o,
        onClick: () => a((S) => !S),
        className: $(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          o ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: Vp(N ? "Standard" : i, v), children: T(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: N ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(q, { name: o ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    o ? /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: C, children: [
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
      y ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...g].map((S) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === S,
          onClick: () => c(S),
          className: $(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === S ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: S ? S[0].toUpperCase() + S.slice(1) : "All"
        },
        S ?? "all"
      )) }) : null,
      /* @__PURE__ */ b("div", { ref: m, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        M.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        M.map((S, E) => {
          const k = S.name === i, z = S.kind === "installed" && M[E - 1]?.kind !== "installed" && E > 0;
          return /* @__PURE__ */ b("div", { role: "presentation", className: "flex flex-col", children: [
            z ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ b(
              "div",
              {
                role: "option",
                "aria-selected": k,
                "aria-disabled": S.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => P(S),
                onKeyDown: (H) => {
                  (H.key === "Enter" || H.key === " ") && (H.preventDefault(), P(S));
                },
                className: $(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  S.error ? "cursor-default" : "cursor-pointer",
                  k ? "bg-raised" : !S.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ b("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(u3, { name: S.name, font: S, className: $("truncate text-xl leading-8", S.error ? "text-muted" : "text-ink"), children: T(S.name) }),
                    /* @__PURE__ */ u("span", { className: $("text-xs leading-4", k ? "font-medium text-ink-soft" : "text-muted"), children: S.error ? `${S.name} · can't be used: ${S.error}` : S.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: k ? /* @__PURE__ */ u(q, { name: "check" }) : null })
                ]
              }
            )
          ] }, S.name);
        })
      ] })
    ] }) : null
  ] });
}
const Fp = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", pl = 12;
function h3(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !Fp.includes(i)) ? null : Ji(n).every((i) => m3(i).every(([r, s]) => n[s][r] === i.name)) ? n : null;
}
const p3 = (e) => e.map((t) => t.join("")).join("/");
function Ji(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, s) => {
      const o = t.get(r);
      t.set(r, o ? { c0: Math.min(o.c0, s), r0: Math.min(o.r0, i), c1: Math.max(o.c1, s), r1: Math.max(o.r1, i) } : { c0: s, r0: i, c1: s, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function m3(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function Ip(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = Ji(e);
  for (; ; ) {
    const r = i.filter((o) => o.col <= n.c1 && o.col + o.cols - 1 >= n.c0 && o.row <= n.r1 && o.row + o.rows - 1 >= n.r0), s = {
      c0: Math.min(n.c0, ...r.map((o) => o.col)),
      r0: Math.min(n.r0, ...r.map((o) => o.row)),
      c1: Math.max(n.c1, ...r.map((o) => o.col + o.cols - 1)),
      r1: Math.max(n.r1, ...r.map((o) => o.row + o.rows - 1))
    };
    if (s.c0 === n.c0 && s.r0 === n.r0 && s.c1 === n.c1 && s.r1 === n.r1) return n;
    n = s;
  }
}
function g3(e, t) {
  return Ji(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function x3(e, t) {
  const n = Ip(e, t), i = e[n.r0][n.c0];
  return e.map((r, s) => r.map((o, a) => s >= n.r0 && s <= n.r1 && a >= n.c0 && a <= n.c1 ? i : o));
}
function ml(e, t) {
  const n = new Set(e.flat()), i = [...Fp].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function y3(e, t) {
  const n = Ji(e).find((s) => s.name === t);
  if (!n) return e;
  const i = ml(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (s, o) => s.map((a, l) => a === t && !(o === n.row && l === n.col) ? i[r++] : a)
  );
}
function b3(e, t) {
  const n = e[0].length;
  if (t < 1 || t > pl) return null;
  if (t <= n) return e.map((s) => s.slice(0, t));
  const i = ml(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((s) => [...s, ...Array.from({ length: t - n }, () => i[r++])]);
}
function w3(e, t) {
  const n = e.length;
  if (t < 1 || t > pl) return null;
  if (t <= n) return e.slice(0, t);
  const i = ml(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const v3 = 256, k3 = 220, Dt = 4;
function M3({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: s,
  onValue: o
}) {
  const a = Ee(() => h3(t), [t]), [l, c] = O(null), d = I(null), f = I(null);
  if (_(() => c(null), [t]), !a)
    return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: re(e.name) }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, m = a.length, [p, g] = r && r[0] > 0 && r[1] > 0 ? r : [h, m], y = Math.min(v3 / p, k3 / g), w = Math.round(p * y), M = Math.round(g * y), v = (w - Dt) / h, N = (M - Dt) / m, T = Ji(a), P = l ? Ip(a, l) : null, C = P ? g3(a, P) : [], S = C.length > 1, E = C.length === 1 && C[0].cols * C[0].rows > 1 ? C[0] : null, k = (V) => C.some((Z) => Z.name === V), z = (V) => {
    const Z = s?.[V];
    return Z ? `${Math.round(Z[0])} × ${Math.round(Z[1])}` : null;
  }, H = C.length === 1 ? z(C[0].name) : null, B = (V) => {
    if (!V) return;
    c(null);
    const Z = p3(V);
    Z !== t && o(Z);
  }, oe = (V) => {
    const Z = f.current.getBoundingClientRect(), se = Math.min(h - 1, Math.max(0, Math.floor((V.clientX - Z.left - Dt / 2) / v))), pe = Math.min(m - 1, Math.max(0, Math.floor((V.clientY - Z.top - Dt / 2) / N)));
    return { col: se, row: pe };
  }, j = (V) => {
    if (V.button !== 0) return;
    const Z = oe(V), se = V.shiftKey && l ? { col: l.c0, row: l.r0 } : Z;
    d.current = se, c({ c0: se.col, r0: se.row, c1: Z.col, r1: Z.row }), V.currentTarget.setPointerCapture?.(V.pointerId);
  }, ie = (V) => {
    if (!d.current || !V.buttons) return;
    const Z = oe(V);
    c({ c0: d.current.col, r0: d.current.row, c1: Z.col, r1: Z.row });
  }, Y = () => {
    d.current = null;
  }, G = (V, Z, se) => /* @__PURE__ */ b("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${V}`,
        disabled: Z <= 1,
        onClick: () => B(se(Z - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ b("span", { className: "tabular-nums", children: [
      Z,
      " ",
      V
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${V}`,
        disabled: Z >= pl,
        onClick: () => B(se(Z + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ b("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${re(e.name)}: ${T.length} compartments`, children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ b("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: $("text-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: re(e.name) }),
        i
      ] }),
      /* @__PURE__ */ b("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        T.length,
        " ",
        T.length === 1 ? "compartment" : "compartments"
      ] })
    ] }),
    /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Back" }),
      /* @__PURE__ */ u(
        "div",
        {
          ref: f,
          "data-testid": "layout-plan",
          onPointerDown: j,
          onPointerMove: ie,
          onPointerUp: Y,
          onPointerCancel: Y,
          onKeyDown: (V) => {
            V.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: w + 3, height: M + 3 },
          children: T.map((V) => {
            const Z = V.cols * v - Dt, se = V.rows * N - Dt, pe = z(V.name), ot = pe && Z >= pe.length * 6 + 8 && se >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": k(V.name),
                "aria-label": pe ? `Compartment ${pe} mm` : `Compartment ${V.cols} by ${V.rows} ${V.cols * V.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (Ze) => {
                  if (Ze.key !== "Enter" && Ze.key !== " ") return;
                  Ze.preventDefault();
                  const $e = { c0: V.col, r0: V.row, c1: V.col + V.cols - 1, r1: V.row + V.rows - 1 };
                  c(Ze.shiftKey && l ? { c0: Math.min(l.c0, $e.c0), r0: Math.min(l.r0, $e.r0), c1: Math.max(l.c1, $e.c1), r1: Math.max(l.r1, $e.r1) } : $e);
                },
                className: $(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  k(V.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: Dt / 2 + V.col * v + Dt / 2,
                  top: Dt / 2 + V.row * N + Dt / 2,
                  width: Z,
                  height: se
                },
                children: ot ? pe : null
              },
              V.name
            );
          })
        }
      ),
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Front" })
    ] }),
    /* @__PURE__ */ b("div", { className: "flex gap-1.5", children: [
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !S,
          onClick: () => P && B(x3(a, P)),
          className: $(
            "flex-1 rounded-control py-1.5 text-sm font-medium transition-colors",
            S ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: S ? `Join ${C.length}` : "Join"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !E,
          onClick: () => E && B(y3(a, E.name)),
          className: $(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            E ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ b("div", { className: "flex gap-1.5", children: [
      G("across", h, (V) => b3(a, V)),
      G("deep", m, (V) => w3(a, V))
    ] }),
    H ? /* @__PURE__ */ b("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      H,
      " mm inside"
    ] }) : null,
    P ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const Op = he.out, $p = 2.5, xr = 20, N3 = 10;
function S3({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = O(0), [s, o] = O("idle"), a = I("idle"), l = I(!1), c = I(0), d = I(0), f = I(0), h = I(null), m = I(e);
  m.current = e;
  const p = Se((v) => {
    a.current = v, o(v);
  }, []), g = Se(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), y = Se(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = v ?? null, l.current = !0, p("holding"), An("press"), f.current)) return;
      d.current = performance.now();
      const N = (T) => {
        const P = Math.max(0, Math.min(64, T - d.current));
        if (d.current = T, c.current += l.current ? P : -P * $p, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(xr), p("committed"), m.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          f.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const C = Math.min(xr, Math.floor(c.current / t * xr));
        r((S) => S === C ? S : C), f.current = requestAnimationFrame(N);
      };
      f.current = requestAnimationFrame(N);
    },
    [n, t, p]
  ), w = Se(() => {
    a.current === "holding" && (l.current = !1, h.current = null, p("releasing"));
  }, [p]);
  return _(() => {
    const v = () => w(), N = () => {
      document.hidden && w();
    };
    return window.addEventListener("blur", v), document.addEventListener("visibilitychange", N), () => {
      window.removeEventListener("blur", v), document.removeEventListener("visibilitychange", N), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [w]), { bind: {
    onPointerDown: (v) => {
      v.pointerType === "mouse" && v.button !== 0 || (v.currentTarget.setPointerCapture?.(v.pointerId), y({ x: v.clientX, y: v.clientY }));
    },
    onPointerMove: (v) => {
      const N = h.current;
      a.current !== "holding" || !N || Math.hypot(v.clientX - N.x, v.clientY - N.y) > N3 && w();
    },
    onPointerUp: w,
    onPointerCancel: w,
    onPointerLeave: w,
    onKeyDown: (v) => {
      if (v.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (v.preventDefault(), g());
        return;
      }
      v.repeat || (v.key === " " || v.key === "Enter") && (v.preventDefault(), y());
    },
    onKeyUp: (v) => {
      (v.key === " " || v.key === "Enter") && w();
    },
    onBlur: w,
    onClick: (v) => v.preventDefault(),
    onContextMenu: (v) => v.preventDefault()
  }, phase: s, progress: i / xr, reset: g };
}
function T3({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = S3({ onConfirm: i, holdMs: n, disabled: s }), d = ye(), f = ft(), h = l === "committed", m = Math.round(n / 100) / 10, p = wh(0), g = vb(p, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
  return _(() => {
    if (!h) return;
    const y = setTimeout(c, 1600);
    return () => clearTimeout(y);
  }, [h, c]), _(() => {
    if (d) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const M = zo(p, 1, { duration: te.tick, ease: "linear" });
      return () => M.stop();
    }
    const y = p.get();
    if (l === "holding") {
      const M = zo(p, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => M.stop();
    }
    const w = zo(p, 0, { duration: n * y / $p / 1e3, ease: Op });
    return () => w.stop();
  }, [l, n, d, p]), /* @__PURE__ */ b(
    ge,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(td, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          J.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(td, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ b("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          m,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function td({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: te.settle, ease: Op };
  return /* @__PURE__ */ b("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      J.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ b(
      J.span,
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
const C3 = he.out;
function A3({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = I(null), a = I(null);
  return _(() => {
    o.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ b(
    J.dialog,
    {
      ref: o,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: te.settle, ease: C3 },
      onCancel: (l) => {
        l.preventDefault(), s();
      },
      onClick: (l) => {
        l.target === l.currentTarget && s();
      },
      "data-tauri-drag-region": "false",
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ u("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ b("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ u(ge, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ u(T3, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ u(ge, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function XN({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [s, o] = O(null);
  if (e.length === 0) return null;
  const a = t?.name ?? (n ? "Not saved" : "Defaults"), l = [
    { label: "Defaults", checked: !t && !n, onSelect: () => i(null) },
    ...e.map((c) => ({
      label: c.name,
      checked: t?.name === c.name,
      title: c.dropped.length ? `Saved with ${c.dropped.join(", ")}, which this part no longer has` : void 0,
      onSelect: () => i(c)
    })),
    ...t ? [{ label: `Delete ${t.name}`, tone: "danger", separated: !0, onSelect: () => o(t.name) }] : []
  ];
  return /* @__PURE__ */ b(X, { children: [
    s ? /* @__PURE__ */ u(
      A3,
      {
        title: `Delete ${s}?`,
        onCancel: () => o(null),
        onConfirm: () => {
          r(s), o(null);
        },
        children: "Its saved values are gone for good. The part and its other variants stay as they are."
      }
    ) : null,
    /* @__PURE__ */ u(
      ho,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ b(X, { children: [
          /* @__PURE__ */ u("span", { className: $("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(q, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function P3({ variants: e, onSave: t, onDone: n }) {
  const i = I(null), [r, s] = O(""), [o, a] = O(!1), [l, c] = O(null), d = r.trim(), f = e.some((m) => m.name === d);
  _(() => {
    l && i.current?.scrollIntoView?.({ block: "nearest" });
  }, [l]);
  const h = async (m) => {
    if (m.preventDefault(), !(!d || o)) {
      a(!0), c(null);
      try {
        await t(d), n();
      } catch (p) {
        c(p instanceof Error ? p.message : "That variant did not save."), a(!1);
      }
    }
  };
  return /* @__PURE__ */ b("form", { ref: i, className: "flex flex-col gap-1.5", onSubmit: (m) => {
    h(m);
  }, children: [
    /* @__PURE__ */ u("label", { htmlFor: "variant-name", className: "text-caption text-accent-ink", children: "Save these values as" }),
    /* @__PURE__ */ b("div", { className: "flex items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "input",
        {
          id: "variant-name",
          autoFocus: !0,
          value: r,
          maxLength: 40,
          placeholder: "0.6 nozzle, Large, PETG",
          onChange: (m) => s(m.target.value),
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
          "aria-disabled": o || void 0,
          "aria-busy": o || void 0,
          className: "text-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
          children: o ? "Saving" : f ? "Replace" : "Save"
        }
      )
    ] }),
    /* @__PURE__ */ b("div", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u("p", { role: "status", className: $("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (f ? `${d} gets these values in place of the ones it has.` : "Pick it at the top of Part settings later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "text-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function E3(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -jp(e));
  return { lo: Yr(Math.floor(n / r) * r, r), hi: Yr(Math.ceil(i / r) * r, r), step: r };
}
function D3(e, t) {
  const n = E3(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function zp(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const Qs = 25.4;
function ts(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? zp(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : Qs);
}
function er(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < Qs, s = i === "int" ? 1 : (t === "mm" ? 1 : Qs / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? Ya(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: s,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && ts(l, t) === ts(a(c), t),
    read: (l) => {
      const c = o(ts(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
function Bp(e, t) {
  const n = e && er(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function jp(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Yr(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const R3 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function zi(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : R3.has(e.kind);
}
const Js = 200;
function L3(e, t) {
  const n = {};
  for (const i of e) {
    if (!zi(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function YN(e, t, n, i) {
  const r = e.filter(zi), s = n.filter((o) => r.every((a) => (t[a.name] ?? a.default) === (o.values[a.name] ?? a.default)));
  return s.find((o) => o.name === i) ?? s[0] ?? null;
}
const nd = "More";
function V3(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(nd, [...t.get(nd) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const F3 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, tr = (e) => e.kind === "int" && !F3.test(e.name);
function I3(e) {
  const t = (i) => i.main || !i.group && (i.kind === "int" ? tr(i) : i.kind !== "float"), n = e.filter(zi);
  return { choices: n.filter(t), rest: n.filter((i) => !t(i)) };
}
function O3(e) {
  const t = e.every((n) => n.kind === "float" || n.kind === "int" && !tr(n));
  return `${e.length} ${t ? "size" : "setting"}${e.length === 1 ? "" : "s"}`;
}
function _p(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
function $3(e) {
  const t = [];
  for (const n of e) {
    const i = t[t.length - 1];
    i && !Array.isArray(i) && i.kind === "int" && n.kind === "int" && i.name.endsWith("_x") && n.name === `${i.name.slice(0, -1)}y` ? t[t.length - 1] = [i, n] : t.push(n);
  }
  return t;
}
const z3 = /* @__PURE__ */ new Set(["str", "bool", "int", "float"]);
function ns(e) {
  const t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const s of e) {
    if (Array.isArray(s) || !z3.has(s.kind)) continue;
    const [, o, a] = /^(\D*[^\d_])_?(\d+)$/.exec(Up(s)) ?? [];
    if (!o) continue;
    const l = [o, s.kind, tr(s), Wp(s)].join(), c = t.get(l) ?? { label: re(o), items: [] };
    t.set(l, c), c.items.push({ number: a, param: s }), n.set(s, c);
  }
  for (const s of t.values()) s.items.sort((o, a) => Number(o.number) - Number(a.number));
  const i = ({ items: s }) => {
    const o = Number(s[0].number);
    return s.length > 1 && o <= 1 && s.every((a, l) => Number(a.number) === o + l);
  }, r = /* @__PURE__ */ new Set();
  return e.flatMap((s) => {
    const o = n.get(s);
    return !o || !i(o) ? [s] : r.has(o) ? [] : (r.add(o), [o]);
  });
}
const B3 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, j3 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, _3 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function Wp(e) {
  const t = er(e);
  return t ? t.unit : _3.test(e.name) || e.name.endsWith("_mm") ? "mm" : B3.test(e.name) ? "°" : j3.test(e.name) ? "" : "mm";
}
const Up = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, Hp = (e) => re(Up(e)), W3 = he.out, id = 4, U3 = 60;
function H3(e, t) {
  return `${Th(e, t)} ${t ?? "mm"}`;
}
function G3(e, t, n) {
  return String(t ? Math.round(e) : Yr(e, n));
}
function q3(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function K3({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function X3({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const s = ye(), o = ft();
  return /* @__PURE__ */ b("div", { className: "border-t border-line-soft last:border-b", children: [
    /* @__PURE__ */ b(
      "button",
      {
        type: "button",
        "aria-expanded": t,
        "aria-controls": o,
        onClick: i,
        className: "chrome flex h-9 w-full items-center gap-2 px-3.5 text-left transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { className: "text-caption min-w-0 truncate text-ink-soft", children: e.name }),
          n && !t ? /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent", children: /* @__PURE__ */ u("span", { className: "sr-only", children: ", has changes" }) }) : null,
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "text-caption text-faint tabular-nums", children: e.params.length }),
          /* @__PURE__ */ u("span", { className: $("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(q, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(ze, { initial: !1, children: t ? /* @__PURE__ */ u(
      J.div,
      {
        id: o,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        onAnimationComplete: () => {
          const a = document.activeElement;
          a?.matches("input[aria-describedby]") && document.getElementById(o)?.contains(a) && a.scrollIntoView?.({ block: "nearest" });
        },
        exit: { height: 0, opacity: 0 },
        transition: { duration: s ? 0 : te.settle, ease: W3 },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function ci({ param: e, onReset: t }) {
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
function Gp({ value: e, int: t, step: n, param: i, floor: r = -1 / 0, onValue: s }) {
  const o = i ? er(i) : null, a = () => o ? o.text(e) : G3(e, t, n), [l, c] = O(a), d = I(!1);
  if (!d.current) {
    const v = a();
    v !== l && c(v);
  }
  const f = (v) => Math.min(i?.max ?? 1 / 0, Math.max(i?.min ?? -1 / 0, v)), h = () => {
    if (d.current = !1, o?.same(l, e)) return c(a());
    const v = o ? o.read(l) : zp(l), N = f(t ? Math.round(v) : v);
    if (!Number.isFinite(v) || N === e) {
      c(a());
      return;
    }
    s(N);
  }, m = (v, N, T) => {
    const P = f(Math.max(Math.min(r, e), t ? Math.round(v + N * T) : o ? o.snap(v + N * T) : Yr(v + N * T, T)));
    return P !== e && s(P), P;
  }, p = I(null), g = I(0), y = (v) => {
    v.button === 0 && (p.current = { x: v.clientX, from: e, step: n, scrubbing: !1 });
  }, w = (v) => {
    const N = p.current;
    if (!N) return;
    const T = v.clientX - N.x;
    if (!N.scrubbing) {
      if (Math.abs(T) < id) return;
      N.scrubbing = !0, v.currentTarget.setPointerCapture?.(v.pointerId);
    }
    const P = e, C = Math.round(T / id);
    if (o && C === 0) {
      P !== N.from && s(N.from);
      return;
    }
    if (m(N.from, C, N.step) === P) return;
    const E = Date.now();
    E - g.current >= U3 && (g.current = E, An("tick"));
  }, M = (v) => {
    const N = p.current;
    p.current = null, N?.scrubbing && v.currentTarget.hasPointerCapture?.(v.pointerId) && v.currentTarget.releasePointerCapture(v.pointerId);
  };
  return {
    value: l,
    onChange: (v) => {
      d.current = !0, c(v.target.value);
    },
    onBlur: h,
    onPointerDown: y,
    onPointerMove: w,
    onPointerUp: M,
    onPointerCancel: M,
    onKeyDown: (v) => {
      if (v.key === "Enter" && h(), v.key === "Escape") {
        const N = p.current;
        p.current = null, d.current = !1, N?.scrubbing ? s(N.from) : c(a());
      }
      (v.key === "ArrowUp" || v.key === "ArrowDown") && (v.preventDefault(), m(e, (v.key === "ArrowUp" ? 1 : -1) * (v.shiftKey ? 10 : 1), n));
    }
  };
}
function qp({ param: e, onValue: t }) {
  return /* @__PURE__ */ b(
    "button",
    {
      type: "button",
      title: `Back to ${Bp(e, e.default) ?? e.default}`,
      "aria-label": `Reset ${e.name} to default`,
      onClick: () => t(e.default),
      className: "text-caption shrink-0 rounded-[2px] text-muted decoration-line underline-offset-2 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
      children: [
        "was ",
        er(e)?.text(e.default) ?? e.default
      ]
    }
  );
}
const ea = "mono-value shrink-0 font-normal text-muted", Kp = (e) => $("text-label min-w-0 flex-1 truncate", e ? "font-semibold text-ink" : "font-normal text-ink-soft"), Xp = (e, t) => ({
  onFocus: () => t?.("focus", e),
  onBlur: (n) => {
    n.currentTarget.contains(n.relatedTarget) || t?.("focus");
  },
  onPointerEnter: (n) => {
    n.pointerType !== "touch" && t?.("hover", e);
  },
  onPointerLeave: (n) => {
    n.pointerType !== "touch" && t?.("hover");
  }
});
function Yp({ id: e, param: t, value: n, dirty: i, unit: r = Wp(t), invalid: s, holeCount: o, number: a, className: l, onValue: c }) {
  const d = t.kind === "int", f = d ? 1 : er(t)?.step ?? Math.min(D3(t, d).step, 10 ** -jp(n)), h = Gp({ value: n, int: d, step: f, param: t, floor: t.default > 0 ? 0 : void 0, onValue: c }), m = o ? `${e}-holes` : void 0;
  return /* @__PURE__ */ b("span", { className: $("flex items-center gap-1 rounded-[4px] border px-[7px] focus-within:border-accent", s ? "border-fail" : a && i ? "border-accent/60" : "border-line", l), children: [
    m ? /* @__PURE__ */ b("span", { className: "sr-only", id: m, children: [
      "Sizes ",
      o === 1 ? "one through hole" : `${o} through holes`,
      "."
    ] }) : null,
    a ? /* @__PURE__ */ u("label", { htmlFor: e, className: ea, children: a }) : null,
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        ...h,
        inputMode: d ? "numeric" : "decimal",
        "aria-label": `${t.name} value`,
        "aria-invalid": s,
        "aria-describedby": $(m, r && `${e}-unit`) || void 0,
        className: $("mono-value min-w-0 flex-1 cursor-ew-resize border-0 bg-transparent p-0 text-right text-ink outline-none", i && "font-bold")
      }
    ),
    r ? /* @__PURE__ */ u("span", { id: `${e}-unit`, "aria-hidden": "true", className: "mono-value font-normal text-muted", children: r }) : null
  ] });
}
function Y3(e) {
  const { id: t, param: n, dirty: i, invalid: r, onSizeHighlight: s, onValue: o } = e;
  return /* @__PURE__ */ b("div", { className: "flex h-[30px] items-center gap-2 px-3.5", ...Xp(n.name, s), children: [
    /* @__PURE__ */ u("label", { htmlFor: t, title: n.description, className: $(Kp(i), r && "text-fail!"), children: Hp(n) }),
    i ? /* @__PURE__ */ u(qp, { param: n, onValue: o }) : null,
    /* @__PURE__ */ u(Yp, { ...e, className: "h-6 w-[76px] shrink-0" })
  ] });
}
function Zr({ id: e, param: t, value: n, narrow: i, onValue: r }) {
  const s = t.min ?? (t.default >= 1 ? 1 : t.default >= 0 ? 0 : -1 / 0), o = t.max ?? 1 / 0, a = Gp({ value: n, int: !0, step: 1, param: t, floor: s, onValue: r }), l = (c) => /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-label": `${c < 0 ? "Fewer" : "More"} ${re(_p(t.name)).toLowerCase()}`,
      title: c < 0 ? "One less" : "One more",
      disabled: c < 0 ? n <= s : n >= o,
      onClick: () => r(n + c),
      className: "flex h-full w-[22px] shrink-0 items-center justify-center rounded-[3px] text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:text-faint disabled:opacity-40 disabled:hover:bg-transparent",
      children: /* @__PURE__ */ u(q, { name: c < 0 ? "minus" : "plus" })
    }
  );
  return /* @__PURE__ */ b("span", { className: $("flex h-7 shrink-0 items-center rounded-[4px] border border-line focus-within:border-accent", i ? "w-[66px]" : "w-[74px]"), children: [
    l(-1),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        ...a,
        inputMode: "numeric",
        "aria-label": `${t.name} value`,
        className: "mono-value min-w-0 flex-1 cursor-ew-resize border-0 bg-transparent p-0 text-center text-ink outline-none"
      }
    ),
    l(1)
  ] });
}
function Z3({ id: e, param: t, value: n, dirty: i, onValue: r }) {
  return /* @__PURE__ */ b("div", { className: "flex h-8 items-center gap-2 px-3.5", children: [
    /* @__PURE__ */ u("label", { htmlFor: e, title: t.description, className: Kp(i), children: re(_p(t.name)) }),
    i ? /* @__PURE__ */ u(qp, { param: t, onValue: r }) : null,
    /* @__PURE__ */ u(Zr, { id: e, param: t, value: n, onValue: r })
  ] });
}
function Q3({ label: e, open: t, onOpen: n }) {
  return /* @__PURE__ */ b(
    "button",
    {
      type: "button",
      "aria-expanded": t,
      onClick: () => n(!t),
      className: $(
        "text-label chrome flex h-9 w-full shrink-0 items-center gap-2 px-3.5 text-left transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        t ? "font-semibold text-ink" : "font-normal text-ink-soft"
      ),
      children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: e }),
        /* @__PURE__ */ u(q, { name: t ? "chevron-up" : "chevron-down", className: "text-ink-soft" })
      ]
    }
  );
}
function J3({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ b("div", { className: "flex items-center gap-2 px-3.5 py-1", children: [
    /* @__PURE__ */ u(
      "label",
      {
        htmlFor: e,
        title: t.description,
        className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
        children: re(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(ci, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": re(t.name),
        onClick: () => r(!n),
        className: $(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-ink" : "bg-line"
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
function eM({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ b("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: re(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(ci, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > Js * 0.8 ? /* @__PURE__ */ b("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        Js
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      Zp,
      {
        id: e,
        value: n,
        onValue: r,
        className: $(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function Zp({ id: e, value: t, label: n, className: i, onValue: r }) {
  const s = I(t);
  return /* @__PURE__ */ u(
    "input",
    {
      id: e,
      type: "text",
      value: t,
      "aria-label": n,
      maxLength: Js,
      spellCheck: !1,
      autoComplete: "off",
      onFocus: () => {
        s.current = t;
      },
      onChange: (o) => r(o.target.value),
      onKeyDown: (o) => {
        o.key === "Escape" && r(s.current);
      },
      className: i
    }
  );
}
function tM({ run: e, prefix: t, values: n, dirty: i, holes: r, onSizeHighlight: s, onValue: o, onReset: a }) {
  const { label: l, items: c } = e, d = c.filter(({ param: p }) => p.name in i).map(({ param: p }) => p), [{ param: f }] = c, h = f.kind === "bool", m = f.kind === "str" && c.some(({ param: p }) => String(p.default).length > 8);
  return /* @__PURE__ */ b("div", { role: "group", "aria-label": l, className: $("flex px-3.5 py-1", h ? "flex-wrap items-center justify-between gap-x-3 gap-y-1.5" : "flex-col gap-1.5"), children: [
    /* @__PURE__ */ b("span", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u("span", { className: $("text-label min-w-0 truncate", d.length ? "font-semibold text-ink" : "font-normal text-ink-soft"), children: l }),
      d.length ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          title: `Back to default: ${d.map((p) => Hp(p).toLowerCase()).join(", ")}`,
          "aria-label": `Reset ${l.toLowerCase()} to default`,
          onClick: () => a(d),
          className: "size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        }
      ) : null
    ] }),
    /* @__PURE__ */ u("div", { className: h ? "flex flex-wrap gap-1" : $("grid gap-1.5", m ? "grid-cols-1" : "grid-cols-2"), children: c.map(({ number: p, param: g }) => {
      const y = t + g.name, w = n[g.name] ?? g.default, M = g.name in i;
      if (h)
        return /* @__PURE__ */ u(
          "button",
          {
            id: y,
            type: "button",
            role: "switch",
            "aria-checked": w,
            "aria-label": re(g.name),
            title: `${re(g.name)}: ${w ? "on" : "off"}${g.description ? `
${g.description}` : ""}`,
            onClick: () => o(g.name, !w),
            className: $(
              "mono-value h-6 min-w-[26px] rounded-[4px] border px-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
              w ? "border-ink bg-ink text-ground" : "border-line font-normal text-muted hover:text-ink"
            ),
            children: p
          },
          y
        );
      if (g.kind === "str")
        return /* @__PURE__ */ b("span", { title: g.description, className: $("flex h-7 min-w-0 items-center gap-1.5 rounded-[4px] border px-[7px] focus-within:border-accent", M ? "border-accent/60" : "border-line"), children: [
          /* @__PURE__ */ u("label", { htmlFor: y, className: ea, children: p }),
          /* @__PURE__ */ u(Zp, { id: y, label: re(g.name), value: String(w), onValue: (N) => o(g.name, N), className: "min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none" })
        ] }, y);
      if (tr(g))
        return /* @__PURE__ */ b("span", { title: g.description, className: "flex min-w-0 items-center justify-between gap-1", children: [
          /* @__PURE__ */ u("label", { htmlFor: y, className: ea, children: p }),
          /* @__PURE__ */ u(Zr, { narrow: !0, id: y, param: g, value: w, onValue: (N) => o(g.name, N) })
        ] }, y);
      const v = r?.filter((N) => N.param === g.name).length;
      return /* @__PURE__ */ u("span", { title: g.description, className: "flex min-w-0", ...Xp(g.name, v ? s : void 0), children: /* @__PURE__ */ u(Yp, { id: y, param: g, number: p, value: w, dirty: M, holeCount: v, onValue: (N) => o(g.name, N), className: "h-7 min-w-0 flex-1" }) }, y);
    }) })
  ] });
}
function nM({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: s,
  sample: o = ""
}) {
  const a = t.options ?? [], l = !!(t.font && s?.length), c = a.length <= 3 && a.every((d) => d.length <= 10);
  return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ b("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
          children: re(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(ci, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(f3, { id: e, options: a, fonts: s ?? [], value: n, sample: o, onValue: r }) : c ? /* @__PURE__ */ u(
      "div",
      {
        id: e,
        role: "radiogroup",
        "aria-labelledby": `${e}-label`,
        className: "grid overflow-hidden rounded-control border border-line",
        style: { gridTemplateColumns: `repeat(${a.length}, auto)` },
        children: a.map((d, f) => /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": d === n,
            onClick: () => r(d),
            className: $(
              "truncate px-1.5 py-1.5 text-xs capitalize transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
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
const rd = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function iM({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const s = n.toLowerCase(), o = rd.some((a) => a.hex === s);
  return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ b("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: re(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(ci, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: $("mono-value shrink-0 uppercase", i ? "font-semibold text-ink" : "text-ink"), children: s })
    ] }),
    /* @__PURE__ */ b("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      rd.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === s,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: $(
            "size-[18px] shrink-0 rounded-control border border-line transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            a.hex === s && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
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
            "relative size-[18px] shrink-0 cursor-pointer overflow-hidden rounded-control border border-line focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            !o && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          style: {
            background: o ? "conic-gradient(#e53935, #fdd835, #43a047, #1e88e5, #8e24aa, #e53935)" : s
          },
          children: /* @__PURE__ */ u(
            "input",
            {
              id: e,
              type: "color",
              value: s,
              onChange: (a) => r(a.target.value),
              "aria-label": `${re(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function rM({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: s
}) {
  const [o, a] = O(!1), [l, c] = O(null), d = r?.kept ?? [], f = I(s);
  f.current = s;
  const h = I(!0);
  _(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const m = async (g) => {
    const y = g.target.files?.[0];
    if (g.target.value = "", !(!y || !r)) {
      a(!0), c(null);
      try {
        const w = await r.onAdd(y);
        h.current && f.current(w);
      } catch (w) {
        h.current && c(`${y.name} was not added: ${w instanceof Error ? w.message : String(w)}`);
      } finally {
        h.current && a(!1);
      }
    }
  }, p = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ b("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: re(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(ci, { param: t, onReset: () => s(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "text-ink"), children: re(n) })
    ] }),
    /* @__PURE__ */ b("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((g) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": g.name === n,
          "aria-label": re(g.name),
          title: re(g.name),
          onClick: () => {
            c(null), s(g.name);
          },
          className: $(
            p,
            // The outlines are black on white paper in either theme, like a printout.
            "border-line bg-white p-1.5",
            g.name === n && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          children: /* @__PURE__ */ u("img", { src: g.picture, alt: "", className: "size-full object-contain", draggable: !1 })
        },
        g.name
      )),
      r ? /* @__PURE__ */ b(
        "label",
        {
          title: "Add a logo or drawing: an SVG, PNG or JPG",
          className: $(
            p,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            o && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ u(q, { name: "plus" }),
            /* @__PURE__ */ u(
              "input",
              {
                id: e,
                type: "file",
                accept: ".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg",
                disabled: o,
                onChange: (g) => {
                  m(g);
                },
                "aria-label": `${re(t.name)}, add a logo or drawing`,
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
const oM = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function ZN({
  holes: e,
  revealSize: t,
  onSizeHighlight: n,
  params: i,
  folded: r = !1,
  variant: s,
  open: o = !0,
  onOpen: a,
  top: l,
  details: c,
  values: d,
  onChange: f,
  onHold: h,
  onApply: m,
  stats: p,
  error: g,
  note: y,
  artwork: w,
  variants: M = [],
  onSaveVariant: v,
  fonts: N
}) {
  const T = I(h);
  T.current = h;
  const P = Ee(() => i.filter(zi), [i]), C = Ee(() => i.filter((F) => !zi(F)), [i]), { choices: S, rest: E } = Ee(() => I3(P), [P]), k = Ee(() => {
    const F = (Q) => Q.kind === "layout" || Q.kind === "artwork" || Q.kind === "str";
    return ns($3([...S.filter(F), ...S.filter((Q) => !F(Q))]));
  }, [S]), { lead: z, folds: H } = Ee(() => V3(E), [E]), [B, oe] = O({}), j = (F) => B[F] ?? S.length === 0, ie = P.find((F) => F.kind === "str" && F.name === "text") ?? P.find((F) => F.kind === "str"), Y = ie ? String(d[ie.name] ?? ie.default) : "", G = Ee(() => L3(i, d), [i, d]), V = Object.keys(G).length, Z = !S.some((F) => F.name in G) && E.every((F) => !(F.name in G) || F.kind === "int" || F.kind === "float"), [se, pe] = O(!1), ot = se ? null : y, Ze = I(null), $e = Se((F) => {
    if (F)
      return () => {
        F.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && Ze.current?.textContent && Ze.current.focus();
        });
      };
  }, []);
  se && V === 0 && pe(!1);
  const Ue = ft(), At = I(void 0);
  qe(() => {
    if (!t || At.current === t) return;
    const F = H.find((le) => le.params.some((ve) => ve.name === t.param));
    if (F && !j(F.name)) {
      oe((le) => ({ ...le, [F.name]: !0 }));
      return;
    }
    At.current = t;
    const Q = document.getElementById(Ue + t.param);
    Q?.focus({ preventScroll: !0 }), Q?.scrollIntoView?.({ block: "nearest" });
  }, [t, H, B, Ue]);
  const Ce = (F, Q) => {
    f({ ...d, [F]: Q });
  }, Yt = p?.size_mm ? [p.size_mm[0], p.size_mm[1]] : null, an = (F, Q) => {
    const le = String(d[F.name] ?? F.default);
    return /* @__PURE__ */ u(
      M3,
      {
        param: F,
        value: le,
        dirty: Q,
        footprint: Yt,
        sizes: p?.compartments?.find((ve) => ve.layout === le)?.cells ?? null,
        reset: Q ? /* @__PURE__ */ u(ci, { param: F, onReset: () => Ce(F.name, F.default) }) : null,
        onValue: (ve) => Ce(F.name, ve)
      },
      F.name
    );
  }, Ot = (F) => d[F.name] ?? F.default, st = (F) => {
    const Q = { id: `${Ue}${F.name}`, param: F, dirty: F.name in G }, le = d[F.name] ?? F.default;
    if (F.kind === "bool") return /* @__PURE__ */ u(J3, { ...Q, value: le, onValue: (me) => Ce(F.name, me) }, F.name);
    if (tr(F)) return /* @__PURE__ */ u(Z3, { ...Q, value: Ot(F), onValue: (me) => Ce(F.name, me) }, F.name);
    if (F.kind === "int" || F.kind === "float") {
      const me = e?.filter((ht) => ht.param === F.name).length;
      return /* @__PURE__ */ u(
        Y3,
        {
          ...Q,
          holeCount: me,
          onSizeHighlight: me ? n : void 0,
          value: le,
          onValue: (ht) => Ce(F.name, ht)
        },
        F.name
      );
    }
    if (F.kind === "choice")
      return /* @__PURE__ */ u(nM, { ...Q, value: String(le), onValue: (me) => Ce(F.name, me), fonts: N, sample: Y }, F.name);
    if (F.kind === "artwork")
      return /* @__PURE__ */ u(rM, { ...Q, value: String(le), source: w, onValue: (me) => Ce(F.name, me) }, F.name);
    if (F.kind === "layout") return an(F, Q.dirty);
    const ve = F.kind === "str" ? eM : iM;
    return /* @__PURE__ */ u(ve, { ...Q, value: String(le), onValue: (me) => Ce(F.name, me) }, F.name);
  }, Zt = (F) => {
    if ("items" in F)
      return /* @__PURE__ */ u(
        tM,
        {
          run: F,
          prefix: Ue,
          values: d,
          dirty: G,
          holes: e,
          onSizeHighlight: n,
          onValue: Ce,
          onReset: (Q) => f({ ...d, ...Object.fromEntries(Q.map((le) => [le.name, le.default])) })
        },
        F.items[0].param.name
      );
    if (Array.isArray(F)) {
      const [Q, le] = F, ve = Q.name in G || le.name in G, me = re(Q.name.slice(0, -2));
      return /* @__PURE__ */ b("div", { role: "group", "aria-label": me, className: "flex h-8 items-center gap-1.5 px-3.5", children: [
        /* @__PURE__ */ u("span", { title: [Q.description, le.description].filter(Boolean).join(`
`), className: $("text-label min-w-0 truncate", ve ? "font-semibold text-ink" : "font-normal text-ink-soft"), children: me }),
        ve ? /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: `Back to ${Q.default} × ${le.default}`,
            "aria-label": `Reset ${me.toLowerCase()} to default`,
            onClick: () => f({ ...d, [Q.name]: Q.default, [le.name]: le.default }),
            className: "size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ) : null,
        /* @__PURE__ */ u("span", { className: "flex-1" }),
        /* @__PURE__ */ u(Zr, { narrow: !0, id: Ue + Q.name, param: Q, value: Ot(Q), onValue: (ht) => Ce(Q.name, ht) }),
        /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "text-label font-normal text-muted", children: "×" }),
        /* @__PURE__ */ u(Zr, { narrow: !0, id: Ue + le.name, param: le, value: Ot(le), onValue: (ht) => Ce(le.name, ht) })
      ] }, Q.name);
    }
    return st(F);
  };
  return P.length === 0 && !a && !c ? null : /* @__PURE__ */ b("div", { className: "flex shrink-0 flex-col", role: "group", "aria-label": "Part sizes", children: [
    /* @__PURE__ */ b(
      "div",
      {
        hidden: r,
        className: r ? void 0 : "flex flex-col",
        onPointerDown: (F) => {
          const Q = F.target;
          if (!h || F.button || !(Q instanceof HTMLInputElement) || Q.type !== "range" && !["numeric", "decimal"].includes(Q.inputMode)) return;
          h(!0);
          const le = ["pointerup", "pointercancel", "blur"], ve = () => {
            for (const me of le) window.removeEventListener(me, ve);
            T.current?.(!1);
          };
          for (const me of le) window.addEventListener(me, ve);
        },
        children: [
          g ? /* @__PURE__ */ b("div", { className: "border-b border-line-soft bg-fail-wash px-3.5 py-2.5", children: [
            /* @__PURE__ */ b("p", { className: "text-label flex items-center gap-2 text-fail", children: [
              /* @__PURE__ */ u(q, { name: "warning" }),
              "Build failed at these values"
            ] }),
            /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: g }),
            /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
          ] }) : null,
          l,
          k.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-2 py-2", children: k.map(Zt) }) : null,
          /* @__PURE__ */ b("div", { className: "flex flex-col not-first:border-t not-first:border-line-soft has-[>[data-rest]:empty]:hidden", children: [
            a ? /* @__PURE__ */ u(Q3, { label: E.length > 0 ? O3(E) : "More", open: o, onOpen: a }) : null,
            /* @__PURE__ */ b("div", { "data-rest": !0, hidden: !o, className: o ? "flex flex-col empty:hidden" : void 0, children: [
              C.length > 0 ? /* @__PURE__ */ b(X, { children: [
                /* @__PURE__ */ u(K3, { children: "Set by the plan" }),
                /* @__PURE__ */ u("dl", { className: "flex flex-col", children: C.map((F) => /* @__PURE__ */ b("div", { className: "flex items-center gap-[9px] px-3.5 py-1.5", title: F.description, children: [
                  /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(q, { name: "lock" }) }),
                  /* @__PURE__ */ u("dt", { className: "text-caption min-w-0 flex-1 truncate text-muted", children: re(F.name) }),
                  /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: Bp(F, d[F.name] ?? F.default) ?? String(d[F.name] ?? F.default) })
                ] }, F.name)) })
              ] }) : null,
              z.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col pb-2", children: ns(z).map(Zt) }) : null,
              H.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col", children: H.map((F) => /* @__PURE__ */ u(
                X3,
                {
                  fold: F,
                  open: j(F.name),
                  changed: F.params.some((Q) => Q.name in G),
                  onToggle: () => oe((Q) => ({ ...Q, [F.name]: !j(F.name) })),
                  children: ns(F.params).map(Zt)
                },
                F.name
              )) }) : null,
              c
            ] })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ u(
      "p",
      {
        ref: Ze,
        tabIndex: -1,
        role: "status",
        className: ot ? "mx-3.5 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: ot
      }
    ),
    V > 0 && se && v ? /* @__PURE__ */ u("div", { ref: $e, className: "chrome sticky bottom-0 z-10 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: /* @__PURE__ */ u(
      P3,
      {
        variants: M,
        onSave: v,
        onDone: () => pe(!1)
      }
    ) }) : V > 0 && !(r && s) ? /* @__PURE__ */ b("div", { ref: $e, className: "chrome sticky bottom-0 z-10 flex flex-col gap-1.5 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: [
      /* @__PURE__ */ b("div", { className: "flex h-[22px] items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "text-label min-w-0 flex-1 truncate text-ink-soft", children: s ? "Saved variant" : `${V} unsaved ${Z ? "size" : "change"}${V === 1 ? "" : "s"}` }),
        /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: "Put every setting back to the part's default",
            onClick: () => f({}),
            className: "text-label shrink-0 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: s ? "Use default" : "Undo"
          }
        )
      ] }),
      /* @__PURE__ */ b("div", { className: "flex gap-1.5 [&_button]:h-[30px] [&_button]:px-1 [&_button]:text-xs", children: [
        /* @__PURE__ */ u("span", { className: "flex min-w-0 flex-1 [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ u(
          l3,
          {
            label: "Save as default",
            pendingLabel: "Saving",
            successLabel: "Saved",
            errorLabel: "Try again",
            resetAfter: 1400,
            variant: "ink",
            onAction: () => m(G)
          }
        ) }),
        v && !s ? /* @__PURE__ */ u(
          ge,
          {
            title: "Keep these values under a name, and switch between them at the top of Part settings.",
            onClick: () => pe(!0),
            className: "min-w-0 flex-1 text-ink",
            children: "Save as variant"
          }
        ) : null
      ] })
    ] }) : null
  ] });
}
function QN({ stats: e, unit: t, building: n, now: i, room: r, onChooseJoint: s }) {
  if (!e?.size_mm) return null;
  const o = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ b("div", { className: "chrome flex flex-col gap-0.5 border-b border-line-soft px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ u(od, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    /* @__PURE__ */ u(od, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ u("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    o ? /* @__PURE__ */ b("span", { className: "text-caption", children: [
      "Prints in ",
      o,
      " pieces",
      e.joint ? `, ${oM[e.joint]}` : null
    ] }) : null,
    o && e.joint && s ? /* @__PURE__ */ u(ge, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: s, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ b("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        q3(e.meshes)
      ] })
    ) : null
  ] });
}
function od({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ b("span", { className: $("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ u("span", { className: "mono-value font-normal", children: H3(t, n) })
  ] });
}
const Qp = ra(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = I(null);
  return bd(l, () => c.current), gp(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Sd(
    /* @__PURE__ */ u(
      "div",
      {
        ref: c,
        style: { width: n },
        className: $("fixed overflow-y-auto", s),
        ...a,
        children: o
      }
    ),
    document.body
  );
}), Jp = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], em = "nurb.exportFormat";
function sM() {
  try {
    const e = localStorage.getItem(em);
    if (Jp.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function JN({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = O(sM), [c, d] = O(!1), [f, h] = O(null), [m, p] = O(null), g = I(null), y = I(null), w = I(null), M = I(null), v = I(0);
  bd(e, () => ({
    open: () => {
      d(!0), requestAnimationFrame(() => w.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const N = I({ partId: t, revision: r, runId: s });
  _(() => {
    const S = N.current;
    S.partId === t && Object.is(S.revision, r) && Object.is(S.runId, s) || (N.current = { partId: t, revision: r, runId: s }, v.current += 1, h(null), p(null));
  }, [t, r, s]), _(() => {
    if (!c) return;
    const S = (k) => {
      const z = k.target;
      g.current?.contains(z) || M.current?.contains(z) || d(!1);
    }, E = (k) => {
      if (k.key === "Escape") {
        d(!1), y.current?.focus();
        return;
      }
      if (k.key !== "ArrowDown" && k.key !== "ArrowUp") return;
      const z = Array.from(w.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (z.length === 0) return;
      k.preventDefault();
      const H = k.key === "ArrowDown" ? 1 : -1, B = z.indexOf(document.activeElement), oe = B === -1 ? H === 1 ? 0 : z.length - 1 : (B + H + z.length) % z.length;
      z[oe].focus();
    };
    return document.addEventListener("pointerdown", S), document.addEventListener("keydown", E), () => {
      document.removeEventListener("pointerdown", S), document.removeEventListener("keydown", E);
    };
  }, [c]);
  const T = async (S, E) => {
    const k = ++v.current;
    h(S), p(null);
    try {
      await E(), k === v.current && d(!1);
    } catch (z) {
      if (k !== v.current) return;
      p(z instanceof Error ? z.message : "The download did not finish."), d(!0);
    } finally {
      k === v.current && h(null);
    }
  }, P = (S) => T(S, () => n(S)), C = (S) => {
    l(S);
    try {
      localStorage.setItem(em, S);
    } catch {
    }
    P(S);
  };
  return /* @__PURE__ */ b("div", { ref: g, className: "relative flex-1", children: [
    /* @__PURE__ */ b("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-on-accent has-[button:disabled:last-child]:bg-raised has-[button:disabled:last-child]:text-muted", children: [
      /* @__PURE__ */ b(
        "button",
        {
          type: "button",
          disabled: i || f !== null,
          title: o ? `Saves a 3MF to Downloads and opens it in ${o.name}` : void 0,
          onClick: () => {
            o ? T("slicer", o.open) : P(a);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: [
            o ? null : /* @__PURE__ */ u(q, { name: "download" }),
            f ? "Preparing…" : o ? `Open in ${o.name}` : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: y,
          type: "button",
          disabled: i,
          "aria-haspopup": "menu",
          "aria-expanded": c,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => d((S) => !S),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-on-accent/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: /* @__PURE__ */ u(q, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ b(
      Qp,
      {
        ref: M,
        anchor: y,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "text-label text-muted", children: o ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: Ri(r) }) : null
          ] }),
          m ? /* @__PURE__ */ b("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: m })
          ] }) : null,
          /* @__PURE__ */ b(
            "div",
            {
              ref: w,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Jp.map((S) => {
                  const E = f === S.format, k = !o && a === S.format;
                  return /* @__PURE__ */ b(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: f !== null,
                      "aria-current": k || void 0,
                      onClick: () => C(S.format),
                      className: $(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        k && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ b("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "text-label text-ink", children: S.format.toUpperCase() }),
                          k ? /* @__PURE__ */ u(q, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          E ? /* @__PURE__ */ b("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "Preparing"
                          ] }) : S.recommended ? /* @__PURE__ */ u("span", { className: "text-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: S.caption })
                      ]
                    },
                    S.format
                  );
                }),
                /* @__PURE__ */ b(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: f !== null,
                    onClick: () => {
                      P("gif");
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ b("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ u("span", { className: "text-label text-ink", children: "Turntable GIF" }),
                        f === "gif" ? /* @__PURE__ */ b("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "Preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "The part turning on a loop, to post with your print." })
                    ]
                  }
                )
              ]
            }
          )
        ]
      }
    ) : null
  ] });
}
function e4({
  folder: e,
  printers: t,
  current: n,
  defaultName: i,
  onPick: r,
  onAdd: s,
  onManage: o,
  triggerRef: a,
  onClose: l
}) {
  const c = I(null);
  return _(() => {
    const d = (h) => {
      const m = h.target;
      c.current?.contains(m) || a.current?.contains(m) || l();
    }, f = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", d), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", d), document.removeEventListener("keydown", f);
    };
  }, [l, a]), /* @__PURE__ */ b(
    Qp,
    {
      ref: c,
      anchor: a,
      width: 254,
      align: "right",
      gap: 6,
      role: "menu",
      "aria-label": "Print on",
      className: "z-30 rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
      children: [
        /* @__PURE__ */ b("div", { className: "flex h-6 items-center justify-between px-3 text-caption font-medium text-faint", children: [
          /* @__PURE__ */ u("span", { children: "Print on" }),
          /* @__PURE__ */ u("span", { children: e ? "Whole project" : "This part" })
        ] }),
        t.map((d) => {
          const f = d.name === n;
          return /* @__PURE__ */ b(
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
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ u(q, { name: "check" }) : null }),
                /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: d.label }),
                d.name === i ? /* @__PURE__ */ u("span", { className: "shrink-0 rounded-[2px] border border-line px-1 text-caption text-muted", children: "Default" }) : null
              ]
            },
            d.name
          );
        }),
        /* @__PURE__ */ u("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ b(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: s,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
            ]
          }
        ),
        o ? /* @__PURE__ */ b(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left text-caption text-muted transition-colors hover:text-ink focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(q, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function gl({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ b(
    "div",
    {
      className: `chrome flex h-10 shrink-0 items-center justify-between border-b border-line-soft ${n === 14 ? "px-3.5" : "px-[18px]"}`,
      children: [
        /* @__PURE__ */ u("div", { className: "text-label shrink-0 font-semibold text-ink", children: e }),
        t ? /* @__PURE__ */ u("div", { className: "text-caption min-w-0 text-muted tabular-nums", children: t }) : null
      ]
    }
  );
}
const ta = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Bn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", yr = "text-caption text-muted";
function t4({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const [a, l] = O("catalog"), [c, d] = O(""), [f, h] = O(null), [m, p] = O(""), [g, y] = O("256"), [w, M] = O("256"), [v, N] = O("256"), [T, P] = O(""), [C, S] = O(""), [E, k] = O(null);
  _(() => {
    const j = (ie) => {
      ie.key === "Escape" && o();
    };
    return window.addEventListener("keydown", j), () => window.removeEventListener("keydown", j);
  }, [o]);
  const z = Ee(() => {
    const j = c.trim().toLowerCase(), ie = j ? e.filter(
      (V) => V.label.toLowerCase().includes(j) || V.brand.toLowerCase().includes(j) || ta(V.bed).toLowerCase().includes(j)
    ) : e, Y = [], G = /* @__PURE__ */ new Map();
    for (const V of ie)
      G.has(V.brand) || (G.set(V.brand, []), Y.push(V.brand)), G.get(V.brand).push(V);
    return Y.map((V) => ({ brand: V, rows: G.get(V) }));
  }, [e, c]), H = (j) => {
    j && !m.trim() && p(j.trim()), k(null), l("custom");
  }, B = () => {
    if (!s) return;
    const j = m.trim();
    if (!j) {
      k("Give this printer a name.");
      return;
    }
    const ie = [Number(g), Number(w), Number(v)];
    if (ie.some((Y) => !Number.isFinite(Y) || Y < 10 || Y > 2e3)) {
      k("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    k(null), s({
      label: j,
      bed: [ie[0], ie[1], ie[2]],
      ...T.trim() ? { slicer: T.trim() } : {},
      ...C ? { slicer_app: C } : {}
    });
  }, oe = E || i;
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (j) => j.target === j.currentTarget && o(),
      children: /* @__PURE__ */ b(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              gl,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(Xi, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ b("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ b("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                s ? /* @__PURE__ */ u(
                  Bs,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (j) => {
                      k(null), l(j);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ b("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(q, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "Search printers or bed size",
                    value: c,
                    onChange: (j) => d(j.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ b(X, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: z.length === 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                s ? /* @__PURE__ */ b(
                  "button",
                  {
                    type: "button",
                    onClick: () => H(c),
                    className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : z.map((j) => /* @__PURE__ */ b("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: j.brand }),
                j.rows.map((ie) => {
                  const Y = f === ie.name;
                  return /* @__PURE__ */ b(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": Y,
                      onClick: () => h(ie.name),
                      className: $(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        Y ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: Y ? /* @__PURE__ */ u(q, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: ie.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: ta(ie.bed) })
                      ]
                    },
                    ie.name
                  );
                })
              ] }, j.brand)) }),
              oe ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: oe }) : null,
              /* @__PURE__ */ b("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                s ? /* @__PURE__ */ b("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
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
                /* @__PURE__ */ u(ge, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                /* @__PURE__ */ u(
                  ge,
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
            ] }) : /* @__PURE__ */ b(
              "form",
              {
                className: "flex min-h-0 flex-1 flex-col",
                onSubmit: (j) => {
                  j.preventDefault(), B();
                },
                children: [
                  /* @__PURE__ */ b("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: yr, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: Bn,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: m,
                          onChange: (j) => p(j.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ b("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: yr, children: "Build volume (mm)" }),
                      /* @__PURE__ */ b("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${Bn} font-mono tabular-nums`,
                              value: g,
                              onChange: (j) => y(j.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-y",
                              inputMode: "decimal",
                              className: `${Bn} font-mono tabular-nums`,
                              value: w,
                              onChange: (j) => M(j.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-z",
                              inputMode: "decimal",
                              className: `${Bn} font-mono tabular-nums`,
                              value: v,
                              onChange: (j) => N(j.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: yr, children: "Preferred slicer" }),
                      /* @__PURE__ */ b(
                        "select",
                        {
                          name: "slicer-app",
                          className: Bn,
                          value: C,
                          onChange: (j) => S(j.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((j) => /* @__PURE__ */ u("option", { value: j.name, children: j.label }, j.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: yr, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: Bn,
                          placeholder: "e.g. Voron 2.4 300",
                          value: T,
                          onChange: (j) => P(j.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  oe ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: oe }) : null,
                  /* @__PURE__ */ b("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(ge, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                    /* @__PURE__ */ u(ge, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const gn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", mi = "text-caption text-muted";
function n4({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: s,
  onReset: o,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = O(l), [f, h] = O(e.nozzle), [m, p] = O(String(e.bed[0] ?? 256)), [g, y] = O(String(e.bed[1] ?? 256)), [w, M] = O(String(e.bed[2] ?? 256)), [v, N] = O(e.slicer ?? ""), [T, P] = O(e.slicer_app ?? ""), [C, S] = O(null), [E, k] = O(l);
  _(() => {
    const B = (oe) => {
      oe.key === "Escape" && a();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [a]);
  const z = () => {
    const B = c.trim();
    if (!B) {
      S("Give this printer a name.");
      return;
    }
    const oe = [Number(m), Number(g), Number(w)];
    if (oe.some((j) => !Number.isFinite(j) || j < 10 || j > 2e3)) {
      S("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    S(null), k(c), s({
      ...e.id ? { name: B, nozzle: f } : { label: B },
      bed: [oe[0], oe[1], oe[2]],
      slicer: v.trim(),
      slicer_app: T
    });
  }, H = C || (E === c ? r : null);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (B) => B.target === B.currentTarget && a(),
      children: /* @__PURE__ */ b(
        "div",
        {
          className: "panel flex max-h-full w-[480px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": `Edit ${l}`,
          children: [
            /* @__PURE__ */ u(
              gl,
              {
                label: "Edit printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(Xi, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ b(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: (B) => {
                  B.preventDefault(), z();
                },
                children: [
                  /* @__PURE__ */ b("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ b("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ b("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: mi, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: gn,
                            value: c,
                            maxLength: 80,
                            onChange: (B) => {
                              d(B.target.value), S(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ b("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: mi, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: gn, value: f, onChange: (B) => h(B.target.value), children: e.nozzles.map((B) => /* @__PURE__ */ b("option", { value: B, children: [
                          B,
                          " mm"
                        ] }, B)) })
                      ] })
                    ] }),
                    t && /* @__PURE__ */ b("p", { className: "border-t border-line-soft pt-3 text-[12px] leading-4 text-muted", children: [
                      "Build volume and slicer settings apply to all your ",
                      e.label,
                      " printers."
                    ] }),
                    /* @__PURE__ */ b("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ b("div", { className: "flex items-center justify-between gap-2", children: [
                        /* @__PURE__ */ u("span", { className: mi, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ b("span", { className: "text-caption text-faint tabular-nums", children: [
                          "Default ",
                          ta(e.default_bed),
                          " mm"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ b("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-x",
                              inputMode: "decimal",
                              className: `${gn} font-mono tabular-nums`,
                              value: m,
                              onChange: (B) => p(B.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-y",
                              inputMode: "decimal",
                              className: `${gn} font-mono tabular-nums`,
                              value: g,
                              onChange: (B) => y(B.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-z",
                              inputMode: "decimal",
                              className: `${gn} font-mono tabular-nums`,
                              value: w,
                              onChange: (B) => M(B.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: mi, children: "Preferred slicer" }),
                      /* @__PURE__ */ b(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: gn,
                          value: T,
                          onChange: (B) => P(B.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map((B) => /* @__PURE__ */ u("option", { value: B.name, children: B.label }, B.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: mi, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: gn,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: v,
                          onChange: (B) => N(B.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  H ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: H }) : null,
                  /* @__PURE__ */ b("div", { className: "flex shrink-0 items-center gap-3 border-t border-line-soft px-5 py-4", children: [
                    !e.custom && e.customized && o ? /* @__PURE__ */ u(
                      "button",
                      {
                        type: "button",
                        disabled: i,
                        onClick: o,
                        className: "chrome text-label text-muted transition-colors hover:text-ink disabled:opacity-50",
                        children: "Reset model settings"
                      }
                    ) : null,
                    /* @__PURE__ */ u("div", { className: "flex-1" }),
                    /* @__PURE__ */ u(ge, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(ge, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const aM = "" + new URL("nurb-lockup.svg", import.meta.url).href, lM = "" + new URL("nurb-mark-16.svg", import.meta.url).href, cM = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, uM = "" + new URL("nurb-mark-small.svg", import.meta.url).href, dM = "" + new URL("favicon.svg", import.meta.url).href, fM = "" + new URL("auth-plane.svg", import.meta.url).href, hM = "" + new URL("ghost-bracket.svg", import.meta.url).href, pM = "" + new URL("404-squiggle.svg", import.meta.url).href, xl = { lockup: aM, mark: lM, markOutline: cM, markSmall: uM, favicon: dM, authPlane: fM, ghostBracket: hM, squiggle: pM }, yl = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), gi = 240, br = 148;
function tn(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function tm({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((k) => k > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((k) => k / s), c = [
    tn(0, 0, 0),
    tn(o, 0, 0),
    tn(o, a, 0),
    tn(0, a, 0),
    tn(0, 0, l),
    tn(o, 0, l),
    tn(o, a, l),
    tn(0, a, l)
  ], d = c.map((k) => k[0]), f = c.map((k) => k[1]), h = Math.min(...d), m = Math.max(...d), p = Math.min(...f), g = Math.max(...f), y = Math.min((gi - 60) / (m - h), (br - 40) / (g - p)), w = gi / 2 - (h + m) / 2 * y, M = br / 2 - (p + g) / 2 * y, v = (k) => `${(c[k][0] * y + w).toFixed(1)},${(c[k][1] * y + M).toFixed(1)}`, N = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, T = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, P = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, C = gi / 2, S = Math.max(...c.map((k) => k[1])) * y + M + 6, E = (m - h) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${gi} ${br}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ b("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: N }),
    /* @__PURE__ */ u("polygon", { points: T }),
    /* @__PURE__ */ u("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ b("svg", { viewBox: `0 0 ${gi} ${br}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: C, cy: S, rx: E, ry: E * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ b("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: N, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: T, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const mM = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', gM = mM.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function i4({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: gM }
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
const xM = he.out, yM = { duration: 0 }, bM = typeof window > "u" ? _ : qe;
function wM({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = I(null), [r, s] = O({ status: "loading", instant: !1 }), o = I(t);
  o.current = t;
  const a = I(n);
  return a.current = n, bM(() => {
    const l = i.current, c = (p, g) => s((y) => y.status === p && y.instant === g ? y : { status: p, instant: g });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let d = !0;
    const f = l.complete && l.naturalWidth > 0, h = () => {
      d && (c("ready", f), o.current?.());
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
function vM({
  src: e,
  alt: t,
  width: n,
  height: i,
  placeholder: r = "var(--color-accent-wash)",
  blur: s = 14,
  sizes: o,
  loading: a = "lazy",
  onReady: l,
  onError: c,
  className: d
}) {
  const f = ye() === !0, { ref: h, status: m, instant: p } = wM({ src: e, onReady: l, onError: c }), g = m === "ready", y = f || p, w = y ? yM : { duration: te.arrive, ease: xM };
  return /* @__PURE__ */ b(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: $("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
          J.img,
          {
            ref: h,
            src: e,
            sizes: o,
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
              y ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${s}px)`, scale: 1.06 }
            ),
            transition: w
          }
        ),
        m === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(q, { name: "image" }) }) : null
      ]
    }
  );
}
const sd = 3e4;
function kM(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = O(() => Date.now());
  return _(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + sd - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < sd : !1;
}
function r4({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = Th(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Sh(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = kM(c, e.buildingSince), h = xp(), m = Pd(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ b(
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
                vM,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(tm, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          ho,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(MM, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(q, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ u("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ u(q, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(q, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "text-caption truncate text-muted normal-case", children: [s ? `${s} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ b("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          d ? /* @__PURE__ */ b("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (d ? "" : Ri(e.revision)) })
        ] })
      ]
    }
  );
}
function MM({ name: e, onDone: t }) {
  const [n, i] = O(e), r = I(!1), s = (o) => {
    r.current || (r.current = !0, t(o && o.trim() && o.trim() !== e ? o.trim() : null));
  };
  return /* @__PURE__ */ u(
    "input",
    {
      autoFocus: !0,
      "aria-label": `Rename ${e}`,
      value: n,
      onFocus: (o) => o.currentTarget.select(),
      onChange: (o) => i(o.target.value),
      onBlur: () => s(n),
      onKeyDown: (o) => {
        o.key === "Enter" ? s(n) : o.key === "Escape" && s(null);
      },
      className: "relative z-20 h-[22px] min-w-0 flex-1 rounded-[2px] border border-accent bg-ground px-1 text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink focus:outline-none"
    }
  );
}
function o4({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = xp(), r = Pd(), s = Sh(e.builtAt), o = e.pictures.slice(0, 4);
  return /* @__PURE__ */ b("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ b("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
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
            o.length > 1 ? "grid-cols-2" : "grid-cols-1",
            o.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: o.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(q, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...o, ...o.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ u("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ u(
              "img",
              {
                loading: "lazy",
                decoding: "async",
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ u(tm, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        ho,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(q, { name: "folder" }) }),
          /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ b("p", { className: "text-caption truncate text-muted normal-case", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ b("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
        /* @__PURE__ */ b("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : s ? `Built ${s}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ u("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function s4({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ b("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: yl(xl.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "text-caption text-on-stage-muted", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(ge, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(ge, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function a4({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ b("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: yl(xl.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function l4({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
  return /* @__PURE__ */ b(
    "div",
    {
      className: $("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...s ? { "data-tauri-drag-region": !0 } : {},
      children: [
        s ? /* @__PURE__ */ u("div", { className: "fixed inset-x-0 top-0 z-[1] h-[84px]", "data-tauri-drag-region": !0 }) : null,
        e,
        /* @__PURE__ */ u("div", { className: "relative flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function NM({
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
function c4({ children: e, className: t }) {
  return /* @__PURE__ */ u(NM, { className: $("items-center justify-center", t), children: e });
}
const ad = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, SM = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function TM(e, t) {
  return SM.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const CM = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function u4({ items: e, saved: t, onManage: n, plain: i, using: r }) {
  return /* @__PURE__ */ b("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((s) => {
      const o = !!t?.length && !TM(s, t);
      return /* @__PURE__ */ b("li", { "aria-current": r?.includes(s.name) ? "step" : void 0, className: i ? CM(!!r?.includes(s.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: s.kind === "oring" ? { border: `2px solid ${ad.oring}` } : { backgroundColor: ad[s.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ b("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ u("span", { className: "text-[13px] leading-[18px]", children: s.name }),
          s.note ? /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 font-normal text-muted", children: s.note }) : null,
          o ? /* @__PURE__ */ u("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ b("span", { className: i ? `text-label shrink-0 text-ink ${r?.includes(s.name) ? "font-semibold" : ""}` : "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
          "×",
          s.count
        ] })
      ] }, s.name);
    }) }),
    n ? /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        className: `chrome text-caption px-4 py-2 text-left ${i ? "" : "border-t border-line-soft"} text-accent-ink transition-colors hover:text-accent`,
        onClick: n,
        children: t?.length ? "Edit your hardware" : "Add the hardware you own"
      }
    ) : null
  ] });
}
function d4(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function f4({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ b(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ b(X, { children: [
          /* @__PURE__ */ u("div", { className: r ? "min-w-12 flex-1" : "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function h4() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function AM({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: $("flex h-full items-center px-4", t), children: e });
}
function p4({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(AM, { className: n, children: /* @__PURE__ */ b("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function m4({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: $("flex h-full items-center gap-1 px-3", t), children: e });
}
const PM = Rn(null);
function g4({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Ve(PM);
  return /* @__PURE__ */ b("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      gl,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ b("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ u(Xi, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function EM({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function DM({ rows: e }) {
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(EM, { children: "Set by the plan" }),
    /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-3.5 pb-3", children: e.map((t) => /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(q, { name: "lock" }) }),
      /* @__PURE__ */ u("span", { className: "text-label truncate font-normal text-muted", children: re(t.name) }),
      /* @__PURE__ */ u("span", { className: "flex-1" }),
      /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: t.value })
    ] }, t.name)) })
  ] });
}
const RM = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function x4({
  empty: e = !1,
  pending: t = !1,
  variant: n,
  variantPicker: i,
  pinned: r,
  notes: s,
  params: o,
  hand: a,
  handDone: l = !1,
  problem: c,
  print: d,
  actions: f,
  printRef: h,
  cardRef: m,
  handRef: p,
  folded: g = !1,
  onFold: y
}) {
  const w = !!a && !l, M = g && !t, v = i ? /* @__PURE__ */ b("div", { className: "flex h-10 items-center gap-2 border-b border-line-soft px-3.5", children: [
    /* @__PURE__ */ u("span", { className: "text-label flex-1 font-normal text-ink-soft", children: "Variant" }),
    i
  ] }) : null, N = /* @__PURE__ */ b(X, { children: [
    r?.length ? /* @__PURE__ */ u(DM, { rows: r }) : null,
    s
  ] });
  return /* @__PURE__ */ b(
    "aside",
    {
      "aria-label": "Part settings and printing",
      className: `pointer-events-none z-10 flex w-[244px] shrink-0 flex-col items-end gap-4 *:pointer-events-auto ${g || e ? "absolute inset-y-0 right-0" : ""}`,
      children: [
        a ? /* @__PURE__ */ u("section", { ref: p, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: a }) : null,
        /* @__PURE__ */ b(
          "section",
          {
            ref: m,
            "aria-label": "Part settings",
            hidden: e || w,
            className: e || w ? void 0 : $("panel flex min-h-0 flex-col overflow-hidden", M ? "max-w-full shrink-0" : "w-full"),
            children: [
              /* @__PURE__ */ b(
                "button",
                {
                  type: "button",
                  "aria-expanded": !g,
                  title: g ? "Show what can be changed on this part" : "Fold the settings away",
                  onClick: () => y?.(!g),
                  className: "chrome flex h-10 w-full shrink-0 items-center gap-2.5 px-3.5 text-left transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u("span", { className: $("text-label shrink-0 font-semibold", g ? "text-ink-soft" : "text-ink"), children: "Part settings" }),
                    g && n ? /* @__PURE__ */ u("span", { className: "text-label min-w-0 truncate font-normal text-muted", children: n }) : null,
                    /* @__PURE__ */ u(q, { name: g ? "chevron-down" : "chevron-up", className: "ml-auto text-ink-soft" })
                  ]
                }
              ),
              /* @__PURE__ */ u("div", { className: M ? void 0 : "flex min-h-0 scroll-pb-20 flex-col overflow-y-auto border-t border-line-soft", style: M ? void 0 : RM, children: o({ top: v, details: N }) })
            ]
          }
        ),
        /* @__PURE__ */ b("section", { ref: h, "aria-label": "Print", className: `panel mt-auto max-h-[70%] w-full shrink-0 flex-col overflow-hidden ${f || g && c ? "flex" : "hidden"}`, children: [
          /* @__PURE__ */ b("div", { className: "min-h-0 overflow-y-auto", children: [
            g && c ? /* @__PURE__ */ b("div", { className: "flex h-[38px] items-center gap-2 border-b border-line-soft px-3.5", children: [
              /* @__PURE__ */ u(q, { name: "warning", className: "text-fail" }),
              /* @__PURE__ */ u("span", { className: "text-label min-w-0 flex-1 truncate font-semibold text-ink", children: c.text }),
              /* @__PURE__ */ u(
                "button",
                {
                  type: "button",
                  onClick: c.onShow,
                  className: "text-label rounded-[3px] text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  children: "Show"
                }
              )
            ] }) : null,
            d
          ] }),
          f ? /* @__PURE__ */ u("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: f }) : null
        ] })
      ]
    }
  );
}
const LM = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, VM = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function y4({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: s }) {
  const o = LM[n];
  return /* @__PURE__ */ b("div", { className: "flex flex-col border-t border-line-soft first:border-t-0", children: [
    /* @__PURE__ */ b(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-[34px] w-full items-center gap-2 px-3.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          o ? /* @__PURE__ */ u("span", { className: $("shrink-0", VM[n]), children: /* @__PURE__ */ u(q, { name: o }) }) : null,
          /* @__PURE__ */ u("span", { className: "text-label font-normal text-ink-soft", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "text-label min-w-0 truncate font-normal text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: $("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(q, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: s })
  ] });
}
function b4({ asked: e, kept: t, placed: n, shown: i, unprinted: r, onToggle: s }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: s,
      className: $(
        "flex w-full items-start gap-2 border-t border-line-soft px-3.5 py-[9px] text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: /* @__PURE__ */ b("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
        /* @__PURE__ */ b("span", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ b("span", { className: "text-label font-normal text-ink-soft", children: [
            o,
            " sharp ",
            o === 1 ? "edge" : "edges"
          ] }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "text-label text-accent-ink", children: i ? "Hide" : "Show" })
        ] }),
        i ? /* @__PURE__ */ b("span", { className: "text-chat text-ink-soft", children: [
          "The chamfer landed on ",
          t,
          " of ",
          e,
          " edges. ",
          o === 1 ? "This one had" : `These ${o} had`,
          " no room for it, so",
          " ",
          o === 1 ? `it ${r ? "stays" : "prints"}` : `they ${r ? "stay" : "print"}`,
          " sharp.",
          n < o ? ` ${o - n} of them moved with the part afterwards, so the view can't mark ${o - n === 1 ? "it" : "them"}.` : null
        ] }) : null
      ] })
    }
  );
}
const nm = he.out, is = 3;
function ld(e) {
  return typeof e == "boolean" ? e ? "on" : "off" : typeof e == "number" ? String(+e.toFixed(3)) : e;
}
function FM({ from: e, to: t }) {
  const [n, i] = [ld(e), ld(t)];
  return n.length + i.length > 24 ? "Changed" : `${n} → ${i}`;
}
function w4({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i,
  changes: r = [],
  onUndo: s,
  onAsk: o
}) {
  const a = ye();
  return /* @__PURE__ */ u(ze, { children: e ? /* @__PURE__ */ b(
    J.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: a ? 0 : te.settle, ease: nm },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(q, { name: "warning" }) }),
        /* @__PURE__ */ b("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: r.length ? "These values don’t build" : `${Ri(t)} did not build` }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null && n !== t ? /* @__PURE__ */ b("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            Ri(n).toLowerCase(),
            ", the last one that built."
          ] }) : null,
          r.length ? /* @__PURE__ */ b("dl", { className: "flex flex-col gap-0.5 py-1", children: [
            r.slice(0, is).map((l) => /* @__PURE__ */ b("div", { className: "text-caption flex justify-between gap-2", children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-ink-soft", children: re(l.name) }),
              /* @__PURE__ */ u("dd", { className: "shrink-0 text-ink", children: FM(l) })
            ] }, l.name)),
            r.length > is ? /* @__PURE__ */ b("div", { className: "text-caption text-ink-soft", children: [
              "and ",
              r.length - is,
              " more"
            ] }) : null
          ] }) : null,
          r.length && s || o ? /* @__PURE__ */ b("div", { className: "flex flex-wrap gap-1.5 pt-1 pb-0.5", children: [
            r.length && s ? /* @__PURE__ */ u(ge, { variant: "ink", onClick: s, children: "Undo" }) : null,
            o ? /* @__PURE__ */ u(ge, { title: "Writes the request in the chat for you to send", onClick: o, children: "Ask for a fix" }) : null
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function v4({
  problems: e,
  unprinted: t,
  highlight: n,
  onHighlight: i,
  onAsk: r
}) {
  const s = ye(), o = n != null ? e[n]?.message : void 0;
  return /* @__PURE__ */ u(ze, { children: e.length > 0 ? /* @__PURE__ */ b(
    J.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: s ? 0 : te.settle, ease: nm },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(q, { name: "warning" }) }),
        /* @__PURE__ */ b("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: t ? "Fix before you make it" : "Fix before printing" }),
          /* @__PURE__ */ u("ul", { className: "-mx-1.5 flex flex-col", children: e.map((a, l) => (
            // Two regions can fail in the same words. One line says it, and both keep their marker.
            e.findIndex((c) => c.message === a.message) !== l ? null : /* @__PURE__ */ u("li", { children: /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": a.message === o,
                disabled: !i,
                onClick: () => i?.(a.message === o ? null : l),
                className: $(
                  "w-full rounded-sm px-1.5 py-[3px] text-left text-chat text-ink enabled:hover:bg-fail/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                  a.message === o && "bg-fail/8"
                ),
                children: a.message.charAt(0).toUpperCase() + a.message.slice(1)
              }
            ) }, `${a.rule}:${a.message}`)
          )) }),
          r ? /* @__PURE__ */ u("div", { className: "flex pt-1 pb-0.5", children: /* @__PURE__ */ u(ge, { title: "Writes the request in the chat for you to send", onClick: r, children: "Ask for a fix" }) }) : null
        ] })
      ]
    }
  ) : null });
}
function k4({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "text-label text-ink", children: e })
  ] });
}
const cd = he.out;
function M4({ open: e, expected: t, label: n = "Rebuilding" }) {
  return /* @__PURE__ */ u(ze, { children: e ? /* @__PURE__ */ u(IM, { expected: t ?? null, label: n }, "building") : null });
}
function N4({ children: e, hint: t }) {
  return /* @__PURE__ */ b(
    "div",
    {
      role: "status",
      className: "panel chrome pointer-events-none flex h-8 max-w-full shrink-0 items-center gap-2.5 rounded-[8px] px-3.5 text-[13px] leading-[18px] whitespace-nowrap",
      children: [
        /* @__PURE__ */ u("span", { className: "font-semibold text-ink tabular-nums", children: e }),
        t ? /* @__PURE__ */ u("span", { className: "truncate text-muted", children: t }) : null
      ]
    }
  );
}
function IM({ expected: e, label: t }) {
  const n = ye(), [i] = O(() => performance.now()), [r, s] = O(0), [o, a] = O(!1);
  return _(() => {
    const l = setInterval(() => s((performance.now() - i) / 1e3), 100), c = requestAnimationFrame(() => a(!0));
    return () => {
      clearInterval(l), cancelAnimationFrame(c);
    };
  }, [i]), /* @__PURE__ */ b(
    J.div,
    {
      role: "status",
      initial: { opacity: 0, y: n ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: te.settle, ease: cd, delay: 0.15 } },
      exit: { opacity: 0, y: n ? 0 : -6 },
      transition: { duration: te.settle, ease: cd },
      className: "panel chrome pointer-events-none relative flex h-8 shrink-0 items-center gap-2.5 overflow-hidden rounded-[8px] pr-3.5 pl-3",
      children: [
        /* @__PURE__ */ u(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ u("span", { className: "text-label whitespace-nowrap text-ink", children: t }),
        /* @__PURE__ */ u("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: si(r) }),
        e ? /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ u(
          "span",
          {
            className: "block h-full origin-left bg-accent ease-out",
            style: {
              transform: `scaleX(${o ? 0.92 : 0})`,
              transitionProperty: "transform",
              transitionDuration: n ? "0ms" : `${Math.max(0.3, e) * 1e3}ms`
            }
          }
        ) }) : null
      ]
    }
  );
}
const OM = 12;
function S4({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s] = O(() => performance.now()), [o, a] = O(0);
  _(() => {
    const c = setInterval(() => a((performance.now() - s) / 1e3), 100);
    return () => clearInterval(c);
  }, [s]);
  const l = !!n && !!i && n <= i;
  return /* @__PURE__ */ b("div", { className: "relative flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: yl(xl.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ b("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ b("div", { className: "flex h-5 w-full items-center gap-3", children: [
        l ? /* @__PURE__ */ u("span", { role: "progressbar", "aria-label": e, "aria-valuemin": 0, "aria-valuemax": i, "aria-valuenow": n, className: "h-1 flex-1 overflow-hidden rounded-[2px] bg-panel-edge", children: /* @__PURE__ */ u("span", { className: "block h-full origin-left bg-accent transition-transform duration-200 motion-reduce:transition-none", style: { transform: `scaleX(${n / i})` } }) }) : /* @__PURE__ */ u("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
        /* @__PURE__ */ u("span", { className: `text-label font-normal text-muted tabular-nums ${l ? "min-w-11 text-right" : "flex-1 text-left"}`, children: l ? `${n} of ${i}` : si(o) })
      ] }),
      /* @__PURE__ */ u("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: o >= OM ? r : null })
    ] })
  ] });
}
const im = he.out, $M = 3e3;
function T4({ on: e }) {
  const t = ye();
  return /* @__PURE__ */ u(ze, { children: e ? /* @__PURE__ */ u(
    J.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : te.settle, ease: im },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function C4({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = ye(), a = I(e), [l, c] = O(!1), [d, f] = O(!1), h = d || r;
  _(() => {
    const g = a.current;
    if (a.current = e, f(!1), e || !g || !i) return c(!1);
    c(!0);
    const y = setTimeout(() => c(!1), $M);
    return () => clearTimeout(y);
  }, [e]);
  const m = e ? "working" : l ? "finished" : null, p = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : te.settle, ease: im }
  };
  return /* @__PURE__ */ u("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ u(ze, { mode: "popLayout", initial: !1, children: m ? /* @__PURE__ */ u(
    J.div,
    {
      ...p,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: m === "working" ? /* @__PURE__ */ b(X, { children: [
        /* @__PURE__ */ u(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ b("span", { className: "shrink-0 font-semibold whitespace-nowrap text-ink", children: [
          e,
          " is working"
        ] }),
        t ? /* @__PURE__ */ b(X, { children: [
          /* @__PURE__ */ u("span", { className: "truncate text-muted", children: t.where }),
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              onClick: t.onOpen,
              className: "shrink-0 rounded-[3px] font-medium whitespace-nowrap text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              children: t.open
            }
          )
        ] }) : n ? /* @__PURE__ */ u("span", { className: "truncate text-muted max-sm:hidden", children: n }) : null,
        s ? /* @__PURE__ */ b(
          "button",
          {
            type: "button",
            disabled: h,
            onClick: () => {
              f(!0), s();
            },
            className: "ml-1 flex h-7 shrink-0 items-center gap-[7px] rounded-[3px] border border-line px-2.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:text-muted",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "size-2 rounded-[1px] bg-current" }),
              h ? "Stopping" : "Stop"
            ]
          }
        ) : /* @__PURE__ */ u("span", { className: "w-1.5" })
      ] }) : /* @__PURE__ */ b(X, { children: [
        /* @__PURE__ */ u("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ u("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ u("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    m
  ) : null }) });
}
const zM = he.out;
function A4({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = ye() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ b(
    J.div,
    {
      ...o,
      transition: { duration: s ? 0 : te.settle, ease: zM },
      className: $("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: "Update" }),
        /* @__PURE__ */ b("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ b("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ b("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ u(ge, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(ge, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const ud = he.out;
function BM(e, t = 900) {
  const [n, i] = O({ direction: null, from: e, changeId: 0, flashing: !1 }), r = I(e), s = I(null);
  return _(() => {
    const o = r.current;
    Object.is(o, e) || (r.current = e, e - o !== 0 && (i((a) => ({
      direction: e > o ? "up" : "down",
      from: o,
      changeId: a.changeId + 1,
      flashing: !0
    })), s.current && clearTimeout(s.current), s.current = setTimeout(() => {
      s.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), _(() => () => s.current ? clearTimeout(s.current) : void 0, []), n;
}
function P4({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = BM(e, i), l = ye(), c = t ? t(e) : String(e), [d, f] = O(c);
  _(() => {
    const p = setTimeout(() => f(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : te.settle, ease: ud }, m = { duration: l ? 0 : te.tick * 2, ease: ud };
  return /* @__PURE__ */ b(
    "span",
    {
      "data-direction": o ? s : void 0,
      className: $(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        o ? s === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        s ? /* @__PURE__ */ u(
          J.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: o ? 1 : 0 },
            transition: h,
            className: $(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              s === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(ze, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          J.span,
          {
            initial: l ? { opacity: 0 } : { opacity: 0, y: s === "down" ? "-0.85em" : "0.85em" },
            animate: { opacity: 1, y: "0em" },
            exit: { opacity: 0, y: s === "down" ? "0.7em" : "-0.7em", transition: m },
            transition: m,
            className: "col-start-1 row-start-1",
            children: c
          },
          a
        ) }) }),
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(ze, { initial: !1, children: o && s ? /* @__PURE__ */ u(
          J.svg,
          {
            viewBox: "0 0 256 256",
            fill: "currentColor",
            initial: l ? { opacity: 0 } : { opacity: 0, scale: 0.4 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, transition: h },
            transition: h,
            className: "col-start-1 row-start-1 block size-[0.68em]",
            children: s === "up" ? /* @__PURE__ */ u("path", { d: "M128 68 L210 180 H46 Z" }) : /* @__PURE__ */ u("path", { d: "M128 188 L46 76 H210 Z" })
          },
          `${a}-${s}`
        ) : null }) }),
        /* @__PURE__ */ u("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${d}` : d })
      ]
    }
  );
}
const jM = he.out, dd = [100, 93, 97, 88, 95, 91];
function _M(e, t) {
  return t > 1 && e === t - 1 ? 62 : dd[(e * 7 + 3) % dd.length];
}
function WM({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = O(!1), s = I(0);
  return _(() => {
    if (e) {
      if (i) return;
      const l = setTimeout(() => {
        s.current = performance.now(), r(!0);
      }, t);
      return () => clearTimeout(l);
    }
    if (!i) return;
    const o = Math.max(0, n - (performance.now() - s.current)), a = setTimeout(() => r(!1), o);
    return () => clearTimeout(a);
  }, [e, i, t, n]), { showSkeleton: i };
}
function E4({
  loading: e,
  children: t,
  lines: n = 3,
  lineHeight: i = 21,
  reserve: r,
  delay: s = 120,
  minVisible: o = 380,
  label: a,
  className: l
}) {
  const { showSkeleton: c } = WM({ loading: e, delay: s, minVisible: o }), d = ye(), f = I(null), h = I(null), [m, p] = O(!1), g = r ?? n * i, y = { duration: d ? 0 : te.settle, ease: jM };
  return _(() => {
    const w = f.current;
    if (!w || typeof ResizeObserver > "u") return;
    const M = () => p(w.scrollHeight - w.clientHeight > 1);
    M();
    const v = new ResizeObserver(M);
    return v.observe(w), h.current && v.observe(h.current), () => v.disconnect();
  }, []), /* @__PURE__ */ b(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: m ? 0 : void 0,
      style: { height: g },
      className: $("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          J.div,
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
        /* @__PURE__ */ u(ze, { initial: !1, children: c ? /* @__PURE__ */ u(
          J.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: y,
            children: Array.from({ length: n }, (w, M) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${_M(M, n)}%` } }) }, M))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const fd = he.out, hd = 0.35, UM = 2200;
function D4({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = ye(), l = ft(), [c, d] = O(0), f = e === null;
  _(() => {
    if (!f || a) return;
    const v = performance.now();
    let N = requestAnimationFrame(function T() {
      const P = hd * (1 - Math.exp(-(performance.now() - v) / UM));
      d((C) => Math.max(C, P)), hd - P > 2e-3 && (N = requestAnimationFrame(T));
    });
    return () => cancelAnimationFrame(N);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(f ? c : 0, h), p = n ? Math.round(m * n) / n : m, g = Math.round(p * 100), y = !f && p >= 1, w = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, M = { duration: a ? 0 : te.settle, ease: fd };
  return /* @__PURE__ */ b("div", { className: $("w-full", o), children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ b("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          J.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: M,
            children: r
          }
        ),
        /* @__PURE__ */ b(
          J.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: M,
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
        ...w,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (v, N) => /* @__PURE__ */ u(
          J.span,
          {
            "data-lit": N < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: N < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : te.tick, ease: fd }
          },
          N
        )) }) : /* @__PURE__ */ u(
          J.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: p },
            transition: M
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: y ? s : f ? r : "" })
  ] });
}
const rs = he.out, pd = { duration: 0 }, md = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function HM({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = O(t), o = e ?? r, a = I(n);
  a.current = n;
  const l = I(i);
  l.current = i;
  const c = Se((p) => {
    s(p), a.current?.(p);
  }, []), d = Se(() => c("folded"), [c]), f = Se(() => c("open"), [c]), h = Se(() => c(o === "open" ? "folded" : "open"), [c, o]), m = Se(() => {
    c("dismissed"), l.current?.();
  }, [c]);
  return {
    state: o,
    open: o === "open",
    folded: o === "folded",
    dismissed: o === "dismissed",
    fold: d,
    expand: f,
    toggle: h,
    dismiss: m
  };
}
function R4({
  title: e,
  description: t,
  children: n,
  action: i,
  tone: r = "neutral",
  dismissible: s = !0,
  state: o,
  defaultState: a = "open",
  onStateChange: l,
  onDismiss: c,
  dismissLabel: d = "Dismiss notice",
  className: f
}) {
  const h = ye() === !0, m = ft(), p = `${m}-body`, g = `${m}-title`, { state: y, open: w, dismissed: M, toggle: v, fold: N, dismiss: T } = HM({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), C = { duration: h ? 0 : te.settle, ease: rs };
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(
      J.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: M ? 0 : "auto", opacity: M ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ b(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: $("rounded-[12px] border", md[r].surface, f),
            children: [
              /* @__PURE__ */ b("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex shrink-0", md[r].mark), children: /* @__PURE__ */ u(q, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ b(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (S) => {
                      S.key !== "Escape" || !w || (S.stopPropagation(), N());
                    },
                    "aria-expanded": w,
                    "aria-controls": p,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        J.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: w ? 180 : 0 },
                          transition: h ? pd : { duration: te.tick, ease: rs },
                          children: /* @__PURE__ */ u(q, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ u(Xi, { icon: "xmark", label: d, onClick: T }) : null
              ] }),
              P ? /* @__PURE__ */ u(
                J.div,
                {
                  id: p,
                  inert: !w,
                  initial: !1,
                  animate: { height: w ? "auto" : 0, opacity: w ? 1 : 0 },
                  transition: h ? pd : { height: C, opacity: { duration: te.tick, ease: rs, delay: w ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ b("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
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
const GM = he.out, rm = { duration: 0 }, qM = { duration: te.coast, ease: "linear", repeat: 1 / 0 };
function L4({ linger: e = 2e3 } = {}) {
  const [t, n] = O(null), i = I(0), r = I(null), s = Se(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = Se(
    (f) => {
      s(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [s]
  ), a = Se((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = Se(() => {
    s(), n(null);
  }, [s]), c = Se(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), d = Se(
    (f) => {
      s(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [s]
  );
  return _(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: d, dismiss: l };
}
function V4({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = ye() === !0, s = KM(e, r ? 0 : te.settle * 1e3), o = !e && s !== null, [a, l] = O(""), c = I(/* @__PURE__ */ new Set()), d = s?.tone ?? "working";
  return _(() => {
    if (!e) return;
    const f = `${e.id}:${d}`;
    c.current.has(f) || (c.current.add(f), l(
      d === "working" ? `${e.title} started.` : d === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, d]), /* @__PURE__ */ b("div", { role: "region", "aria-label": n, className: $("pointer-events-none flex justify-center", i), children: [
    s ? /* @__PURE__ */ b(
      J.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: o ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? rm : { duration: te.settle, ease: GM },
        style: { transformOrigin: "50% 0%" },
        className: $(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          d === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(XM, { tone: d, reduced: r }),
          /* @__PURE__ */ b("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: s.title }),
            s.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: $(
                  "block",
                  d === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "text-caption truncate text-muted"
                ),
                children: s.detail
              }
            ) : null
          ] }),
          t && d !== "working" ? /* @__PURE__ */ u(Xi, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function KM(e, t) {
  const [n, i] = O(e);
  return e && e !== n && i(e), _(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function XM({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(q, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(q, { name: "warning" }) }) : /* @__PURE__ */ u(
    J.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? rm : qM,
      children: /* @__PURE__ */ u(q, { name: "loader" })
    }
  );
}
const YM = he.out, gd = { duration: 0 }, ZM = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function F4({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = ZM,
  className: r
}) {
  const s = ye() === !0, [o, a] = O(0);
  _(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const d = setTimeout(() => a(e), 700);
    return () => clearTimeout(d);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ b(
    "div",
    {
      className: $(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(ze, { initial: !1, children: e > 0 ? /* @__PURE__ */ b(
          J.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: gd } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? gd : { duration: te.settle, ease: YM },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(q, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const om = he.out, Hn = { duration: 0 };
function QM({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function JM({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    J.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : te.settle, ease: om }
    }
  ) });
}
function eN() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function tN({ reduced: e }) {
  return /* @__PURE__ */ b(
    J.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Hn : { duration: te.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const nN = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function I4({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = QM({ steps: e, current: t, failed: n }), l = ye() === !0, [c, d] = O("");
  _(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : te.settle, ease: om };
  return /* @__PURE__ */ b("div", { className: $("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((h) => /* @__PURE__ */ b(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(ze, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Hn },
              transition: f,
              children: /* @__PURE__ */ u(JM, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Hn },
              transition: f,
              children: /* @__PURE__ */ u(eN, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Hn },
              transition: f,
              children: /* @__PURE__ */ u(tN, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Hn },
              transition: Hn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: $("text-caption min-w-0 flex-1 truncate transition-colors", nN[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: $(
                "text-caption shrink-0 text-faint transition-opacity",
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
    /* @__PURE__ */ u("span", { className: "sr-only", "aria-live": o || n ? "polite" : "off", children: o ? "Run complete" : n ? "Run failed" : "" })
  ] });
}
const iN = he.out, sm = /-?\d*\.?\d+/g, rN = "12", oN = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function sN(e) {
  const t = e.match(sm);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function aN(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(sm, rN);
    return { key: s, d: l, visible: !sN(l) };
  });
}
function O4({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = oN[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Ee(() => aN(o, a), [o, a]), d = ye() ? { duration: 0 } : { duration: te.settle, ease: iN };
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
      className: s,
      style: { display: "block" },
      children: l.map((f) => /* @__PURE__ */ u(
        J.path,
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
const am = he.out;
function lN({ value: e }) {
  const t = ye() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(ze, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    J.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : te.tick, ease: am },
      children: e
    },
    e
  ) }) });
}
function $4({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = O(0), s = I(!1), o = e.length;
  _(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, An("scan"));
  }, [o]);
  const a = Za(!0), l = e[0];
  if (!l) return null;
  const c = i + o, d = Math.min(i + 1, c), f = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ b("div", { className: $("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ b("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ b("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(lN, { value: d }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ b("span", { className: "sr-only", children: [
        "Question ",
        d,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ u(J.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(ze, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ b(
      J.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: te.settle, ease: am },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(ge, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const cN = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function uN(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function xd(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(cN);
  if (!n) return t;
  for (const i of uN(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function dN(e, t) {
  const n = xd(e), i = xd(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function fN(e, t) {
  const n = e ? e.split(`
`) : [], i = t ? t.split(`
`) : [];
  let r = 0;
  for (; r < n.length && r < i.length && n[r] === i[r]; ) r++;
  let s = 0;
  for (; s < n.length - r && s < i.length - r && n[n.length - 1 - s] === i[i.length - 1 - s]; ) s++;
  const o = n.slice(r, n.length - s).map((l) => ({ sign: "-", text: l })), a = i.slice(r, i.length - s).map((l) => ({ sign: "+", text: l }));
  return [...o, ...a];
}
function hN(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const yd = 12;
function z4({ input: e, className: t }) {
  const [n, i] = O(null), [r, s] = O(!1), o = Za(n !== null), a = hN(e), l = a?.before !== void 0 ? dN(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = fN(a.before ?? "", a.after), f = r ? d : d.slice(0, yd);
  return /* @__PURE__ */ b("div", { className: $("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((m) => m === h ? null : h),
        className: $(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(J.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: o.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, m) => /* @__PURE__ */ b(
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
      !r && d.length > yd ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          onClick: () => s(!0),
          className: "text-caption self-start px-2 pt-1 text-faint hover:text-ink",
          children: "Show more"
        }
      ) : null
    ] }) : null }) })
  ] });
}
const lm = he.out;
function B4({ active: e, label: t = "Drop the photo here" }) {
  const n = ye() === !0;
  return /* @__PURE__ */ u(ze, { initial: !1, children: e ? /* @__PURE__ */ u(
    J.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : te.tick, ease: lm },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function j4({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = O(0), o = ye() === !0;
  return _(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(ze, { initial: !1, children: /* @__PURE__ */ u(
    J.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : te.settle, ease: lm },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function _4(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  v2 as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  t4 as AddPrinterDialog,
  $4 as ApprovalCard,
  IN as AssistantMarkdown,
  vM as BlurUpImage,
  FN as BuildCard,
  w4 as BuildFailedBanner,
  ge as Button,
  g4 as ChatPanel,
  R4 as CollapsibleBanner,
  A3 as ConfirmDialog,
  j4 as CyclingPlaceholder,
  BN as DesignsCard,
  B4 as DropHint,
  z4 as EditChips,
  n4 as EditPrinterDialog,
  a4 as EmptyProject,
  s4 as EmptyShelf,
  JN as ExportMenu,
  Qp as Floating,
  f4 as FloatingHeader,
  PM as FoldChatContext,
  u4 as HardwareList,
  AM as HeaderCell,
  h4 as HeaderDivider,
  m4 as HeaderIcons,
  p4 as HeaderStack,
  T3 as HoldToConfirm,
  q as Icon,
  Xi as IconButton,
  O4 as IconMorph,
  tm as IsoBox,
  V4 as LiveActivity,
  l3 as LoadingButton,
  i4 as Lockup,
  $N as MeasurementCard,
  ho as Menu,
  F4 as NewItemsPill,
  WN as PRINTER,
  gl as PanelStrip,
  x4 as ParamRail,
  ZN as ParamsPanel,
  r4 as PartCard,
  QN as PartSize,
  e4 as PrinterMenu,
  v4 as ProblemsBanner,
  D4 as ProgressBar,
  o4 as ProjectCard,
  y4 as RailDisclosure,
  Bs as SegmentedControl,
  b4 as SharpEdges,
  _N as SizeCard,
  Y3 as SizeRow,
  E4 as SkeletonSwap,
  ON as SpecCard,
  l4 as Stage,
  M4 as StageBuilding,
  NM as StageColumn,
  c4 as StageEmpty,
  k4 as StageNotice,
  N4 as StageSize,
  S4 as StageWaiting,
  C4 as StageWorking,
  I4 as TaskSteps,
  Ph as ToolStepCard,
  Ub as ToolStepGroup,
  A4 as UpdateCard,
  P4 as ValueFlash,
  XN as VariantPicker,
  KN as ViewerIsland,
  T4 as WorkingFrame,
  zi as adjustable,
  jN as askedSizes,
  ta as bedLine,
  xl as brand,
  fN as changedLines,
  T2 as changedSize,
  Nh as clock,
  _p as countName,
  An as cue,
  YN as currentVariant,
  jp as decimals,
  dN as diffDefaults,
  S2 as dimensionSource,
  L3 as dirtyValues,
  te as duration,
  he as ease,
  si as elapsedLabel,
  Th as formatBbox,
  Ya as inches,
  VN as initials,
  Pn as isDark,
  xd as keywordDefaults,
  vk as motionUnit,
  Hp as paramWords,
  _4 as photoDescription,
  CM as plainRow,
  HN as plug,
  D3 as rangeFor,
  TN as readSoundPrefs,
  ng as readThemeChoice,
  Sh as relativeTime,
  Ri as rev,
  er as saidIn,
  CN as setSoundEnabled,
  AN as setSoundVolume,
  PN as setThemeChoice,
  zN as settledDesigns,
  Bp as sizeSaid,
  E3 as sliderRange,
  hN as sourceEdit,
  I3 as splitParams,
  LN as stackLabel,
  EN as startTheme,
  GN as steer,
  qN as step,
  Yr as tidy,
  UN as toolUnits,
  d4 as totalHardware,
  zp as typedNumber,
  s3 as useAsyncAction,
  Za as useAutoHeight,
  gp as useBeside,
  wM as useBlurUpImage,
  HM as useCollapsibleBanner,
  xp as useContextMenu,
  DN as useCopyToClipboard,
  S3 as useHoldToConfirm,
  Pd as useIsDark,
  L4 as useLiveActivity,
  WM as useSkeletonSwap,
  QM as useTaskSteps,
  BM as useValueFlash,
  re as words
};
