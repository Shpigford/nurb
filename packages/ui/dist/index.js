import * as io from "react";
import { useSyncExternalStore as Bm, useState as F, useRef as I, useEffect as O, useCallback as xe, createContext as Sn, useLayoutEffect as qe, useId as st, useContext as Me, useInsertionEffect as ia, useMemo as ht, Children as zm, isValidElement as $m, Fragment as ra, createElement as jm, forwardRef as oa, Component as Wm, useImperativeHandle as Hd } from "react";
import { jsx as h, jsxs as k, Fragment as Y } from "react/jsx-runtime";
import K from "clsx";
import _m from "react-markdown";
import { MathUtils as mn, Mesh as le, Ray as Um, Matrix4 as Gt, Vector3 as R, Group as he, MeshStandardMaterial as Ai, MeshBasicMaterial as Ce, GreaterDepth as Hm, DoubleSide as Dt, IncrementWrapStencilOp as wo, BackSide as Gm, AlwaysStencilFunc as qm, DecrementWrapStencilOp as vo, FrontSide as Km, Color as pt, LineBasicMaterial as At, BufferAttribute as Lt, PlaneGeometry as $i, BoxGeometry as sa, SphereGeometry as ji, BufferGeometry as Tn, LineSegments as Ci, EdgesGeometry as aa, Box3 as tt, Quaternion as Br, Frustum as Ym, SRGBColorSpace as la, Vector2 as ot, Triangle as Gd, Euler as cs, RingGeometry as Xm, CylinderGeometry as Zm, LatheGeometry as Qm, CanvasTexture as Jm, WebGLRenderTarget as eg, Scene as us, OrthographicCamera as tg, ShaderMaterial as qd, TextureLoader as ng, CatmullRomCurve3 as ig, TubeGeometry as rg, ExtrudeGeometry as og, ShapeGeometry as sg, Float32BufferAttribute as ag, Shape as lg, Plane as ca, DirectionalLight as cg, ShadowMaterial as ug, NeutralToneMapping as dg, PCFShadowMap as fg, PMREMGenerator as hg, WebGLRenderer as pg, ReplaceStencilOp as ko, NotEqualStencilFunc as mg, PerspectiveCamera as gg, Raycaster as yg, Box2 as xg, Sphere as bg } from "three";
import { LineMaterial as qt } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as dt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as wn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as wg } from "three/addons/controls/OrbitControls.js";
import { createPortal as ua } from "react-dom";
import { GLTFLoader as Wl } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as vg } from "three/addons/environments/RoomEnvironment.js";
const Kd = {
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
function kg(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Kd, e);
}
const da = 0.05, Mg = 0.05, Sg = 1e-3, Tg = 4;
function Ag(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + da);
}
function Cg(e, t, n, i) {
  const r = n.attack + n.decay + da, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let d = 0; d < s; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function Ng(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function Pg(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + da));
}
function Eg(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Sg) / Math.log(e.feedback)));
}
let Mo = null;
function Dg(e) {
  if (Mo)
    return Mo;
  const t = e.createGain();
  t.gain.value = Tg;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Mo = t, t;
}
function _l(e, t, n) {
  const i = e.currentTime, r = Dg(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? Ng(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Ag(e, s, l, c) : Cg(e, s, l, c);
  }
  const a = (Pg(t) + Eg(t.shimmer) + Mg) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let lr = null, ds = !0, fs = 1;
function Yd(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Lg(e) {
  typeof e == "boolean" && (ds = e);
}
function Rg(e) {
  fs = Yd(e, fs);
}
function Vg() {
  if (lr)
    return lr;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    lr = new e();
  } catch {
    return null;
  }
  return lr;
}
function Ig(e = "chime", t) {
  if (!ds || !kg(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = fs * Yd(t?.volume, 1);
  if (n === 0)
    return;
  const i = Vg();
  if (!i)
    return;
  const r = Kd[e];
  if (i.state === "running")
    _l(i, r, n);
  else
    try {
      i.resume().then(() => {
        ds && i.state === "running" && _l(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Gn = "nurb-sound-enabled", fa = "nurb-sound-volume", Ul = "nurb-completion-sound", ha = 0.6;
function fn(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function zr(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function pa(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : ha;
}
function o6() {
  const e = fn(Ul);
  e !== null && (e === "off" && fn(Gn) === null && zr(Gn, "off"), zr(Ul, null));
  const t = fn(Gn) !== "off", n = fn(fa), i = n === null ? ha : pa(Number(n));
  return ma(t, i), { enabled: t, volume: i };
}
function s6(e) {
  zr(Gn, e ? null : "off"), ma(e, Fg());
}
function a6(e) {
  const t = pa(e);
  zr(fa, String(t)), ma(fn(Gn) !== "off", t);
}
function Fg() {
  const e = fn(fa);
  return e === null ? ha : pa(Number(e));
}
function ma(e, t) {
  try {
    Lg(e), Rg(t);
  } catch {
  }
}
function Zn(e, t) {
  if (!(typeof window > "u") && fn(Gn) !== "off")
    try {
      Ig(e, t);
    } catch {
    }
}
const hs = "nurb-theme", Xd = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Og() {
  let e = null;
  try {
    e = localStorage.getItem(hs);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function ps() {
  const e = Og(), t = e === "dark" || e === "system" && !!Xd?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function l6(e) {
  try {
    e === "system" ? localStorage.removeItem(hs) : localStorage.setItem(hs, e);
  } catch {
  }
  ps();
}
function c6() {
  ps(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), Xd?.addEventListener("change", ps);
}
const Kt = () => document.documentElement.dataset.theme === "dark", Bg = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Zd = () => Bm(Bg, Kt, () => !1), Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, oe = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function u6({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = F("idle"), s = I(null);
  O(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = xe(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = xe(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!zg(l)) throw new Error("clipboard unavailable");
        Zn("success"), t?.(l), o("copied");
      } catch (c) {
        Zn("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function zg(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const $g = {
  section: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ h("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ h("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no circle with a line in it at 12px, so this is its circle with one.
  "not-checked": /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "5.25" }),
    /* @__PURE__ */ h("line", { x1: "3.75", y1: "6", x2: "8.25", y2: "6" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ h("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ h("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ h("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ h("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ h("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ h("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  "chevron-right": /* @__PURE__ */ h("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ h("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ h("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ h("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ h("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ h("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ h("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ h("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ h("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ h("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ h("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ h("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ h("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ h("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ h("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ h("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ h("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ h("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ h("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ h("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ h("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ h("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ h("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ h("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ h("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ h("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "M7 7C7.97631 6.02369 7.97631 4.44078 7 3.46447L5.55292 2.01788C4.57661 1.04157 2.9937 1.04157 2.01739 2.01788C1.05869 2.97658 1.0414 4.5202 1.96552 5.5" }),
    /* @__PURE__ */ h("path", { d: "M5 5C4.02369 5.97631 4.02369 7.55922 5 8.53553L6.44197 9.97758C7.41828 10.9539 9.00119 10.9539 9.9775 9.97758C10.9347 9.02036 10.9534 7.48002 10.0336 6.5" })
  ] }),
  stop: /* @__PURE__ */ h(
    "path",
    {
      d: "M3.75 11C2.23122 11 1 9.76878 1 8.25V3.75C1 2.23122 2.23122 1 3.75 1L8.25 1C9.76878 1 11 2.23122 11 3.75V8.25C11 9.76878 9.76878 11 8.25 11H3.75Z",
      fill: "currentColor",
      stroke: "none"
    }
  ),
  chat: /* @__PURE__ */ h("path", { d: "m8.75,8.75h-4.75l-2.75,2.5V3.25c0-1.105.895-2,2-2h5.5c1.105,0,2,.895,2,2v3.5c0,1.105-.895,2-2,2Z" }),
  loader: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ h("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ h("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ h("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ h("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ h("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ h("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ h("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ h("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ h("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ h("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ h("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ h("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: ".75", fill: "currentColor" }),
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "4" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: ".75", x2: "6", y2: "2" }),
    /* @__PURE__ */ h("line", { x1: "9.086", y1: "1.753", x2: "8.351", y2: "2.764" }),
    /* @__PURE__ */ h("line", { x1: "10.993", y1: "4.378", x2: "9.804", y2: "4.764" }),
    /* @__PURE__ */ h("line", { x1: "10.993", y1: "7.622", x2: "9.804", y2: "7.236" }),
    /* @__PURE__ */ h("line", { x1: "9.086", y1: "10.247", x2: "8.351", y2: "9.236" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "11.25", x2: "6", y2: "10" }),
    /* @__PURE__ */ h("line", { x1: "2.914", y1: "10.247", x2: "3.649", y2: "9.236" }),
    /* @__PURE__ */ h("line", { x1: "1.007", y1: "7.622", x2: "2.196", y2: "7.236" }),
    /* @__PURE__ */ h("line", { x1: "1.007", y1: "4.378", x2: "2.196", y2: "4.764" }),
    /* @__PURE__ */ h("line", { x1: "2.914", y1: "1.753", x2: "3.649", y2: "2.764" })
  ] }),
  user: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ h("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ h("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ h("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ h("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ h("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ h("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ h("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ h("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ h("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function ee({ name: e, className: t, ...n }) {
  return /* @__PURE__ */ h(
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
      children: $g[e]
    }
  );
}
const ga = Sn({});
function Wi(e) {
  const t = I(null);
  return t.current === null && (t.current = e()), t.current;
}
const jg = typeof window < "u", Ni = jg ? qe : O, _i = /* @__PURE__ */ Sn(null);
function ya(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function vn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const mt = (e, t, n) => n > t ? t : n < e ? e : n;
function ms(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let An = () => {
}, nt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (An = (e, t, n) => {
  !e && typeof console < "u" && console.warn(ms(t, n));
}, nt = (e, t, n) => {
  if (!e)
    throw new Error(ms(t, n));
});
const Ct = {}, xa = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), ba = (e) => typeof e == "object" && e !== null, wa = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Qd(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const ft = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Ui = (...e) => e.reduce((t, n) => (i) => n(t(i))), Qn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class $r {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return ya(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    vn(this.subscriptions, t);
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
const Xe = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Je = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Jd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Hl = /* @__PURE__ */ new Set();
function ro(e, t, n) {
  e || Hl.has(t) || (console.warn(ms(t, n)), Hl.add(t));
}
const Wg = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, ef = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, _g = 1e-7, Ug = 12;
function Hg(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = ef(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > _g && ++a < Ug);
  return o;
}
// @__NO_SIDE_EFFECTS__
function Hi(e, t, n, i) {
  if (e === t && n === i)
    return ft;
  const r = (s) => Hg(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : ef(r(s), t, i);
}
const tf = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, va = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), nf = /* @__PURE__ */ Hi(0.33, 1.53, 0.69, 0.99), ka = /* @__PURE__ */ va(nf), rf = /* @__PURE__ */ tf(ka), of = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * ka(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), Ma = (e) => 1 - Math.sin(Math.acos(e)), sf = /* @__PURE__ */ va(Ma), af = /* @__PURE__ */ tf(Ma), Gg = /* @__PURE__ */ Hi(0.42, 0, 1, 1), qg = /* @__PURE__ */ Hi(0, 0, 0.58, 1), lf = /* @__PURE__ */ Hi(0.42, 0, 0.58, 1), cf = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function uf(e, t) {
  return /* @__PURE__ */ cf(e) ? e[Wg(0, e.length, t)] : e;
}
const df = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Gl = {
  linear: ft,
  easeIn: Gg,
  easeInOut: lf,
  easeOut: qg,
  circIn: Ma,
  circInOut: af,
  circOut: sf,
  backIn: ka,
  backInOut: rf,
  backOut: nf,
  anticipate: of
}, Kg = (e) => typeof e == "string", ql = (e) => {
  if (/* @__PURE__ */ df(e)) {
    nt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Hi(t, n, i, r);
  } else if (Kg(e))
    return nt(Gl[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Gl[e];
  return e;
}, cr = [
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
function Yg(e) {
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
    schedule: (c, u = !1, d = !1) => {
      const p = d && i ? t : n;
      return u && s.add(c), p.add(c), c;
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
      const u = t;
      t = n, n = u, t.forEach(a), t.clear(), i = !1, r && (r = !1, l.process(c));
    }
  };
  return l;
}
const Xg = 40;
function ff(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = cr.reduce((w, M) => (w[M] = Yg(s), w), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: f, render: p, postRender: m } = o, y = () => {
    const w = Ct.useManualTiming, M = w ? r.timestamp : performance.now();
    n = !1, w || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(M - r.timestamp, Xg), 1)), r.timestamp = M, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), f.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(y));
  }, x = () => {
    n = !0, i = !0, r.isProcessing || e(y);
  };
  return { schedule: cr.reduce((w, M) => {
    const A = o[M];
    return w[M] = (P, N = !1, E = !1) => (n || x(), A.schedule(P, N, E)), w;
  }, {}), cancel: (w) => {
    for (let M = 0; M < cr.length; M++)
      o[cr[M]].cancel(w);
  }, state: r, steps: o };
}
const { schedule: ie, cancel: Nt, state: ve, steps: So } = /* @__PURE__ */ ff(typeof requestAnimationFrame < "u" ? requestAnimationFrame : ft, !0);
let Mr;
function Zg() {
  Mr = void 0;
}
const $e = {
  now: () => (Mr === void 0 && $e.set(ve.isProcessing || Ct.useManualTiming ? ve.timestamp : performance.now()), Mr),
  set: (e) => {
    Mr = e, queueMicrotask(Zg);
  }
}, qn = (e) => Math.round(e * 1e5) / 1e5, hf = (e) => (t) => typeof t == "string" && t.startsWith(e), pf = /* @__PURE__ */ hf("--"), Qg = /* @__PURE__ */ hf("var(--"), Sa = (e) => Qg(e) ? Jg.test(e.split("/*")[0].trim()) : !1, Jg = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Kl(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const ni = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Pi = {
  ...ni,
  transform: (e) => mt(0, 1, e)
}, ur = {
  ...ni,
  default: 1
}, Ta = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function e0(e) {
  return e == null;
}
const t0 = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Aa = (e, t) => (n) => !!(typeof n == "string" && t0.test(n) && n.startsWith(e) || t && !e0(n) && Object.prototype.hasOwnProperty.call(n, t)), mf = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(Ta);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, n0 = (e) => mt(0, 255, e), To = {
  ...ni,
  transform: (e) => Math.round(n0(e))
}, hn = {
  test: /* @__PURE__ */ Aa("rgb", "red"),
  parse: /* @__PURE__ */ mf("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + To.transform(e) + ", " + To.transform(t) + ", " + To.transform(n) + ", " + qn(Pi.transform(i)) + ")"
};
function i0(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const gs = {
  test: /* @__PURE__ */ Aa("#"),
  parse: i0,
  transform: hn.transform
}, Gi = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Mt = /* @__PURE__ */ Gi("deg"), bt = /* @__PURE__ */ Gi("%"), j = /* @__PURE__ */ Gi("px"), r0 = /* @__PURE__ */ Gi("vh"), o0 = /* @__PURE__ */ Gi("vw"), Yl = {
  ...bt,
  parse: (e) => bt.parse(e) / 100,
  transform: (e) => bt.transform(e * 100)
}, jn = {
  test: /* @__PURE__ */ Aa("hsl", "hue"),
  parse: /* @__PURE__ */ mf("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + bt.transform(qn(t)) + ", " + bt.transform(qn(n)) + ", " + qn(Pi.transform(i)) + ")"
}, ke = {
  test: (e) => hn.test(e) || gs.test(e) || jn.test(e),
  parse: (e) => hn.test(e) ? hn.parse(e) : jn.test(e) ? jn.parse(e) : gs.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? hn.transform(e) : jn.transform(e),
  getAnimatableNone: (e) => {
    const t = ke.parse(e);
    return t.alpha = 0, ke.transform(t);
  }
}, s0 = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, gf = /* @__PURE__ */ new RegExp(Ta.source), yf = /* @__PURE__ */ new RegExp(s0.source, "i");
function a0(e) {
  return isNaN(e) && typeof e == "string" && (gf.test(e) || yf.test(e));
}
const xf = "number", bf = "color", l0 = "var", c0 = "var(", Xl = "${}", u0 = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function d0(e) {
  const t = e.toString();
  return gf.test(t) || yf.test(t);
}
function Ei(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(u0, (l) => (ke.test(l) ? (i.color.push(s), r.push(bf), n.push(ke.parse(l))) : l.startsWith(c0) ? (i.var.push(s), r.push(l0), n.push(l)) : (i.number.push(s), r.push(xf), n.push(parseFloat(l))), ++s, Xl)).split(Xl);
  return { values: n, split: a, indexes: i, types: r };
}
function f0(e) {
  return Ei(e).values;
}
function wf({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === xf ? r += qn(i[s]) : o === bf ? r += ke.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function h0(e) {
  return wf(Ei(e));
}
const p0 = (e) => typeof e == "number" ? 0 : ke.test(e) ? ke.getAnimatableNone(e) : e, m0 = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : p0(e);
function g0(e) {
  const t = Ei(e);
  return wf(t)(t.values.map((i, r) => m0(i, t.split[r])));
}
const et = {
  test: a0,
  parse: f0,
  createTransformer: h0,
  getAnimatableNone: g0
};
function Ao(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function y0({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Ao(l, a, e + 1 / 3), s = Ao(l, a, e), o = Ao(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function jr(e, t) {
  return (n) => n > 0 ? t : e;
}
const re = (e, t, n) => e + (t - e) * n, Co = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, x0 = [gs, hn, jn], b0 = (e) => x0.find((t) => t.test(e));
function Zl(e) {
  const t = b0(e);
  if (!t)
    return An(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === jn && (n = y0(n)), n;
}
const Ql = (e, t) => {
  const n = Zl(e), i = Zl(t);
  if (!n || !i)
    return jr(e, t);
  const r = { ...n };
  return (s) => (r.red = Co(n.red, i.red, s), r.green = Co(n.green, i.green, s), r.blue = Co(n.blue, i.blue, s), r.alpha = re(n.alpha, i.alpha, s), hn.transform(r));
}, ys = /* @__PURE__ */ new Set(["none", "hidden"]);
function w0(e, t) {
  return ys.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function v0(e, t) {
  return (n) => re(e, t, n);
}
function Ca(e) {
  return typeof e == "number" ? v0 : typeof e == "string" ? Sa(e) ? jr : ke.test(e) ? Ql : S0 : Array.isArray(e) ? vf : typeof e == "object" ? ke.test(e) ? Ql : k0 : jr;
}
function vf(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => Ca(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function k0(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Ca(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function M0(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const S0 = (e, t) => {
  const n = et.createTransformer(t), i = Ei(e), r = Ei(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? ys.has(e) && !r.values.length || ys.has(t) && !i.values.length ? w0(e, t) : Ui(vf(M0(i, r), r.values), n) : (An(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), jr(e, t));
}, Jl = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function T0(e, t) {
  const n = Jl.exec(e);
  if (!n)
    return;
  const i = Jl.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => qn(re(s, o, a)) + r;
}
function Na(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return re(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = T0(e, t);
    if (r)
      return r;
  }
  return Ca(e)(e, t);
}
const A0 = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ie.update(t, n),
    stop: () => Nt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ve.isProcessing ? ve.timestamp : $e.now()
  };
}, kf = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Pa = 2e4;
function Ea(e, t = 50, n = Pa, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Mf(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Ea(i), Pa);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ Je(r)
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
function xs(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const C0 = 12;
function N0(e, t, n) {
  let i = n;
  for (let r = 1; r < C0; r++)
    i = i - e(i) / t(i);
  return i;
}
const No = 1e-3;
function P0({ duration: e = pe.duration, bounce: t = pe.bounce, velocity: n = pe.velocity, mass: i = pe.mass }) {
  let r, s;
  An(e <= /* @__PURE__ */ Xe(pe.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = mt(pe.minDamping, pe.maxDamping, o), e = mt(pe.minDuration, pe.maxDuration, /* @__PURE__ */ Je(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, f = u - n, p = xs(c, o), m = Math.exp(-d);
    return No - f / p * m;
  }, s = (c) => {
    const d = c * o * e, f = d * n + n, p = o * o * c * c * e, m = Math.exp(-d), y = xs(c * c, o);
    return (-r(c) + No > 0 ? -1 : 1) * ((f - p) * m) / y;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -No + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = N0(r, s, a);
  if (e = /* @__PURE__ */ Xe(e), isNaN(l))
    return {
      stiffness: pe.stiffness,
      damping: pe.damping,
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
const Sf = ["duration", "bounce"], Tf = ["stiffness", "damping", "mass"];
function Wr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function E0(e) {
  let t = {
    velocity: pe.velocity,
    stiffness: pe.stiffness,
    damping: pe.damping,
    mass: pe.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Wr(e, Tf) && Wr(e, Sf))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * mt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: pe.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = P0({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: pe.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Di(e = pe.visualDuration, t = pe.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = E0({
    ...n,
    velocity: -/* @__PURE__ */ Je(n.velocity || 0)
  }), f = a / (2 * Math.sqrt(o * l)), p = /* @__PURE__ */ Je(Math.sqrt(o / l)), m = f * p, y = {
    target: r,
    delta: r - i,
    velocity: u || 0,
    restSpeed: 0,
    restDelta: 0
  }, x = () => {
    const N = Math.abs(y.delta) < 5;
    y.restSpeed = n.restSpeed || (N ? pe.restSpeed.granular : pe.restSpeed.default), y.restDelta = n.restDelta || (N ? pe.restDelta.granular : pe.restDelta.default);
  };
  x();
  let b, v, w;
  if (f < 1) {
    const N = xs(p, f), E = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    w = () => {
      E.A = (y.velocity + m * y.delta) / N, E.sinC = m * E.A + y.delta * N, E.cosC = m * y.delta - E.A * N;
    };
    const T = (S) => {
      S !== E.t && (E.t = S, E.env = Math.exp(-m * S), E.sin = Math.sin(N * S), E.cos = Math.cos(N * S));
    };
    b = (S) => (T(S), y.target - E.env * (E.A * E.sin + y.delta * E.cos)), v = (S) => (T(S), E.env * (E.sinC * E.sin + E.cosC * E.cos));
  } else if (f === 1) {
    b = (E) => y.target - Math.exp(-p * E) * (y.delta + (y.velocity + p * y.delta) * E);
    const N = { C: 0 };
    w = () => {
      N.C = y.velocity + p * y.delta;
    }, v = (E) => Math.exp(-p * E) * (p * N.C * E - y.velocity);
  } else {
    const N = p * Math.sqrt(f * f - 1);
    b = (T) => {
      const S = Math.exp(-m * T), V = Math.min(N * T, 300);
      return y.target - S * ((y.velocity + m * y.delta) * Math.sinh(V) + N * y.delta * Math.cosh(V)) / N;
    };
    const E = { P: 0, sinh: 0, cosh: 0 };
    w = () => {
      E.P = (y.velocity + m * y.delta) / N, E.sinh = m * E.P - y.delta * N, E.cosh = m * y.delta - E.P * N;
    }, v = (T) => {
      const S = Math.exp(-m * T), V = Math.min(N * T, 300);
      return S * (E.sinh * Math.sinh(V) + E.cosh * Math.cosh(V));
    };
  }
  w();
  const M = !Wr(n, Tf) && Wr(n, Sf), A = d && c || null, P = {
    calculatedDuration: A,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (N, E) => {
      y.target = N[N.length - 1], y.delta = y.target - N[0], y.velocity = M ? 0 : -/* @__PURE__ */ Je(E), n.restSpeed && n.restDelta || x(), P.calculatedDuration = A, s.done = !1, w();
    },
    velocity: (N) => /* @__PURE__ */ Xe(v(N)),
    next: (N) => {
      const E = b(N);
      if (d)
        s.done = N >= c;
      else {
        const T = /* @__PURE__ */ Xe(v(N));
        s.done = Math.abs(T) <= y.restSpeed && Math.abs(y.target - E) <= y.restDelta;
      }
      return s.value = s.done ? y.target : E, s;
    },
    toString: () => {
      const N = Math.min(Ea(P), Pa), E = kf((T) => P.next(N * T).value, N, 30);
      return N + "ms " + E;
    },
    toTransition: () => {
    }
  };
  return P;
}
Di.applyToOptions = (e) => {
  const t = Mf(e, 100, Di);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Xe(t.duration), e.type = "keyframes", e;
};
function bs({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
  const d = e[0], f = {
    done: !1,
    value: d
  }, p = (N) => N < a || N > l, m = (N) => a === void 0 ? l : l === void 0 || Math.abs(a - N) < Math.abs(l - N) ? a : l;
  let y = n * t;
  const x = d + y, b = o === void 0 ? x : o(x);
  b !== x && (y = b - d);
  const v = (N) => -y * Math.exp(-N / i), w = (N) => {
    const E = v(N);
    f.done = Math.abs(E) <= c, f.value = f.done ? b : b + E;
  };
  let M, A;
  const P = (N) => {
    p(f.value) && (M = N, A = Di({
      keyframes: [f.value, m(f.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -v(N) / i * 1e3,
      damping: r,
      stiffness: s,
      restDelta: c,
      restSpeed: u
    }));
  };
  return P(0), {
    calculatedDuration: null,
    next: (N) => {
      let E = !1;
      return !A && M === void 0 && (E = !0, w(N), P(N)), M !== void 0 && N >= M ? A.next(N - M) : (!E && w(N), f);
    }
  };
}
function D0(e, t, n) {
  const i = [], r = n || Ct.mix || Na, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || ft : t;
      a = Ui(l, a);
    }
    i.push(a);
  }
  return i;
}
function Af(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (nt(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = D0(t, i, r), l = a.length, c = (u) => {
    if (o && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const f = /* @__PURE__ */ Qn(e[d], e[d + 1], u);
    return a[d](f);
  };
  return n ? (u) => c(mt(e[0], e[s - 1], u)) : c;
}
function Cf(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Qn(0, t, i);
    e.push(re(n, 1, r));
  }
}
function Nf(e) {
  const t = [0];
  return Cf(t, e.length - 1), t;
}
function L0(e, t) {
  return e.map((n) => n * t);
}
function R0(e, t) {
  return e.map(() => t || lf).splice(0, e.length - 1);
}
function Wn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ cf(i) ? i.map(ql) : ql(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (Ct.mix || Na)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? mt(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = L0(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Nf(t),
    e
  ), a = Af(o, t, {
    ease: Array.isArray(r) ? r : R0(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const V0 = 5;
function I0(e, t, n) {
  const i = Math.max(t - V0, 0);
  return /* @__PURE__ */ Jd(n - e(i), t - i);
}
function F0(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : I0((i) => e.next(i).value, t, e.next(t).value);
}
const O0 = (e) => e !== null;
function oo(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(O0), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const B0 = {
  decay: bs,
  inertia: bs,
  tween: Wn,
  keyframes: Wn,
  spring: Di
};
function Pf(e) {
  typeof e.type == "string" && (e.type = B0[e.type]);
}
function Ef(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: $e.now(),
    frameTimestamp: ve.timestamp,
    frameIsProcessing: ve.isProcessing
  };
}
function Df(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Ef("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function z0(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Ef("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Da {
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
const $0 = (e) => e / 100;
class _r extends Da {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== $e.now() && this.tick($e.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Df(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Pf(t);
    const { type: n = Wn, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Wn;
    process.env.NODE_ENV !== "production" && l !== Wn && nt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Wn && typeof a[0] != "number" && (this.mixKeyframes = Ui($0, Na(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = Ea(c));
    const { calculatedDuration: u } = c;
    this.calculatedDuration = u, this.resolvedDuration = u + r, this.totalDuration = this.resolvedDuration * (i + 1) - r, this.generator = c;
  }
  updateTime(t) {
    const n = Math.round(t - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = n;
  }
  tick(t, n = !1) {
    const { generator: i, totalDuration: r, mixKeyframes: s, mirroredGenerator: o, resolvedDuration: a, calculatedDuration: l } = this;
    if (this.startTime === null)
      return i.next(0);
    const { delay: c = 0, keyframes: u, repeat: d, repeatType: f, repeatDelay: p, type: m, onUpdate: y, finalKeyframe: x } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), v = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let w = this.currentTime, M = i;
    if (d) {
      const E = Math.min(this.currentTime, r) / a;
      let T = Math.floor(E), S = E % 1;
      !S && E >= 1 && (S = 1), S === 1 && T--, T = Math.min(T, d + 1), T % 2 && (f === "reverse" ? (S = 1 - S, p && (S -= p / a)) : f === "mirror" && (M = o)), w = mt(0, 1, S) * a;
    }
    let A;
    v ? (this.delayState.value = u[0], A = this.delayState) : A = M.next(w), s && !v && (A.value = s(A.value));
    let { done: P } = A;
    !v && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const N = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return N && m !== bs && (A.value = oo(u, this.options, x, this.speed)), y && y(A.value), N && this.finish(), A;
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
    return /* @__PURE__ */ Je(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Je(t);
  }
  get time() {
    return /* @__PURE__ */ Je(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Xe(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return F0(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime($e.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Je(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = A0, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime($e.now()), this.holdTime = this.currentTime;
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
const j0 = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function W0(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Ta) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = j0.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const _0 = /\b([a-z-]*)\(.*?\)/gu, ws = {
  ...et,
  getAnimatableNone: (e) => {
    const t = e.match(_0);
    return t ? t.map(W0).join(" ") : e;
  }
}, vs = {
  ...et,
  getAnimatableNone: (e) => {
    const t = et.parse(e);
    return et.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, ec = {
  ...ni,
  transform: Math.round
}, ks = {
  rotate: Mt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Mt,
  rotateX: Mt,
  rotateY: Mt,
  rotateZ: Mt,
  scale: ur,
  scaleX: ur,
  scaleY: ur,
  scaleZ: ur,
  skew: Mt,
  skewX: Mt,
  skewY: Mt,
  distance: j,
  translateX: j,
  translateY: j,
  translateZ: j,
  x: j,
  y: j,
  z: j,
  perspective: j,
  transformPerspective: j,
  opacity: Pi,
  originX: Yl,
  originY: Yl,
  originZ: j
}, wt = {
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
  ...ks,
  zIndex: ec,
  // SVG
  fillOpacity: Pi,
  strokeOpacity: Pi,
  numOctaves: ec
}, U0 = {
  ...wt,
  // Color props
  color: ke,
  backgroundColor: ke,
  outlineColor: ke,
  fill: ke,
  stroke: ke,
  // Border props
  borderColor: ke,
  borderTopColor: ke,
  borderRightColor: ke,
  borderBottomColor: ke,
  borderLeftColor: ke,
  filter: ws,
  WebkitFilter: ws,
  mask: vs,
  WebkitMask: vs
}, Lf = (e) => U0[e], H0 = /* @__PURE__ */ new Set([ws, vs]);
function La(e, t) {
  let n = Lf(e);
  return H0.has(n) || (n = et), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function G0(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const pn = (e) => e * 180 / Math.PI, Ms = (e) => {
  const t = pn(Math.atan2(e[1], e[0]));
  return Ss(t);
}, q0 = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Ms,
  rotateZ: Ms,
  skewX: (e) => pn(Math.atan(e[1])),
  skewY: (e) => pn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Ss = (e) => (e = e % 360, e < 0 && (e += 360), e), tc = Ms, nc = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), ic = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), K0 = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: nc,
  scaleY: ic,
  scale: (e) => (nc(e) + ic(e)) / 2,
  rotateX: (e) => Ss(pn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Ss(pn(Math.atan2(-e[2], e[0]))),
  rotateZ: tc,
  rotate: tc,
  skewX: (e) => pn(Math.atan(e[4])),
  skewY: (e) => pn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Ts(e) {
  return e.includes("scale") ? 1 : 0;
}
function As(e, t) {
  if (!e || e === "none")
    return Ts(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = K0, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = q0, r = a;
  }
  if (!r)
    return Ts(t);
  const s = i[t], o = r[1].split(",").map(Y0);
  return typeof s == "function" ? s(o) : o[s];
}
const Rf = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return As(n, t);
};
function Y0(e) {
  return parseFloat(e.trim());
}
const Yt = [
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
], Rt = /* @__PURE__ */ new Set([...Yt, "pathRotation"]), rc = (e) => e === ni || e === j, X0 = /* @__PURE__ */ new Set(["x", "y", "z"]), Z0 = Yt.filter((e) => !X0.has(e));
function Q0(e) {
  const t = [];
  return Z0.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const J0 = /* @__PURE__ */ new Set(["bottom", "right"]);
function oc(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const gn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => oc(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => oc(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => As(e, "x"),
  y: ({ transform: e }) => As(e, "y")
};
gn.translateX = gn.x;
gn.translateY = gn.y;
const yn = /* @__PURE__ */ new Set();
let Cs = !1, Ns = !1, Ps = !1;
function Vf() {
  if (Ns) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    yn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), J0.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = Q0(r);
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
  Ns = !1, Cs = !1, yn.forEach((e) => e.complete(Ps)), yn.clear();
}
function If() {
  yn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Ns = !0);
  });
}
function e1() {
  Ps = !0, If(), Vf(), Ps = !1;
}
function t1(e, t, n) {
  if (typeof e == "string") {
    if (xa(e) || wa(e))
      return parseFloat(e);
    if (!et.test(e) && et.test(n))
      return La(t, n);
  }
  return e ?? void 0;
}
class Ra {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (yn.add(this), Cs || (Cs = !0, ie.read(If), ie.resolveKeyframes(Vf))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = t1(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    G0(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), yn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (yn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Va = (e) => e.startsWith("--");
function Ff(e, t, n) {
  Va(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const n1 = {};
function Of(e, t) {
  const n = /* @__PURE__ */ Qd(e);
  return () => n1[t] ?? n();
}
const i1 = /* @__PURE__ */ Of(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Bf = /* @__PURE__ */ Of(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), yi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, sc = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ yi([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ yi([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ yi([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ yi([0.33, 1.53, 0.69, 0.99])
};
function zf(e, t) {
  if (e)
    return typeof e == "function" ? Bf() ? kf(e, t) : "ease-out" : /* @__PURE__ */ df(e) ? yi(e) : Array.isArray(e) ? e.map((n) => zf(n, t) || sc.easeOut) : sc[e];
}
function r1(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = zf(a, r);
  Array.isArray(d) && (u.easing = d);
  const f = {
    delay: i,
    duration: r,
    easing: Array.isArray(d) ? "linear" : d,
    fill: "both",
    iterations: s + 1,
    direction: o === "reverse" ? "alternate" : "normal"
  };
  return c && (f.pseudoElement = c), e.animate(u, f);
}
function Ia(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function o1({ type: e, ...t }) {
  return Ia(e) && Bf() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class $f extends Da {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, nt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = o1(t);
    this.animation = r1(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = oo(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), Ff(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Df(this, t, c);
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
    return /* @__PURE__ */ Je(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Je(t);
  }
  get time() {
    return /* @__PURE__ */ Je(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Xe(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && i1() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), ft) : r(this);
  }
}
const jf = {
  anticipate: of,
  backInOut: rf,
  circInOut: af
};
function s1(e) {
  return e in jf;
}
function a1(e) {
  typeof e.ease == "string" && s1(e.ease) && (e.ease = jf[e.ease]);
}
const Po = 10;
class l1 extends $f {
  constructor(t) {
    a1(t), Pf(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new _r({
      ...o,
      autoplay: !1
    }), l = Math.max(Po, $e.now() - this.startTime), c = mt(0, Po, l - Po), u = a.sample(l).value, { name: d } = this.options;
    s && d && Ff(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const ac = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(et.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function c1(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function u1(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = ac(r, t), a = ac(s, t);
  return !o || !a ? (o !== a && An(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : c1(e) || (n === "spring" || Ia(n)) && i;
}
function Es(e) {
  e.duration = 0, e.type = "keyframes";
}
const Ds = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), d1 = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function f1(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && d1.test(e[t]))
      return !0;
  return !1;
}
const lc = /* @__PURE__ */ new Set([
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
]), h1 = /* @__PURE__ */ Qd(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function p1(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(Ds.has(n) || lc.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return h1() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Ds.has(n) || lc.has(n) && f1(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const m1 = 40;
class g1 extends Da {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = $e.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || Ra;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, o, !u), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = $e.now();
    let d = !0;
    u1(t, s, o, a) || (d = !1, (Ct.instantAnimations || !l) && u?.(oo(t, i, n)), t[0] = t[t.length - 1], Es(i), i.repeat = 0);
    const f = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > m1 ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = f), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = d && !c && p1(i);
    let y;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        y = new l1(i);
      } catch {
        y = new _r(i);
      }
    } else
      y = new _r(i);
    this.pendingTimeline && (this.stopTimeline = y.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = y;
  }
  get finished() {
    return this._animation ? this._animation.finished : super.finished;
  }
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
  get animation() {
    return this._animation || (this.keyframeResolver?.resume(), e1()), this._animation;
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
class y1 {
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
    return cc(this.animations, "duration");
  }
  get iterationDuration() {
    return cc(this.animations, "iterationDuration");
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
function cc(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class x1 extends y1 {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Wf(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const uc = 30, b1 = (e) => !isNaN(parseFloat(e)), wi = {
  current: void 0
};
class vi {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = $e.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = $e.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = b1(this.current));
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
    return process.env.NODE_ENV !== "production" && ro(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new $r())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new $r(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return wi.current && wi.current.push(this), this.current;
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
    const t = $e.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > uc)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, uc);
    return /* @__PURE__ */ Jd(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Pt(e, t) {
  return new vi(e, t);
}
function _f(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Fa(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? _f(n, e) : n;
}
const w1 = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, v1 = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), k1 = {
  type: "keyframes",
  duration: 0.8
}, M1 = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, S1 = (e, { keyframes: t }) => t.length > 2 ? k1 : Rt.has(e) ? e.startsWith("scale") ? v1(t[1]) : w1 : M1, T1 = /* @__PURE__ */ new Set([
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
function A1(e) {
  for (const t in e)
    if (!T1.has(t))
      return !0;
  return !1;
}
const so = (e, t, n, i = {}, r, s) => (o) => {
  const a = Fa(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Xe(l);
  const u = {
    keyframes: Array.isArray(n) ? n : [null, n],
    ease: "easeOut",
    velocity: t.getVelocity(),
    ...a,
    delay: -c,
    onUpdate: (f) => {
      t.set(f), a.onUpdate && a.onUpdate(f);
    },
    onComplete: () => {
      o(), a.onComplete && a.onComplete();
    },
    name: e,
    motionValue: t,
    element: s ? void 0 : r
  };
  A1(a) || Object.assign(u, S1(e, u)), u.duration && (u.duration = /* @__PURE__ */ Xe(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ Xe(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (Es(u), u.delay === 0 && (d = !0)), (Ct.instantAnimations || Ct.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, Es(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const f = oo(u.keyframes, a);
    if (f !== void 0) {
      ie.update(() => {
        u.onUpdate(f), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new _r(u) : new g1(u);
}, C1 = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function N1(e) {
  const t = C1.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const P1 = 4;
function Uf(e, t, n = 1) {
  nt(n <= P1, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = N1(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return xa(o) ? parseFloat(o) : o;
  }
  return Sa(r) ? Uf(r, t, n + 1) : r;
}
function dc(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Oa(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = dc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = dc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function xn(e, t, n) {
  const i = e.getProps();
  return Oa(i, t, n !== void 0 ? n : i.custom, e);
}
const Ba = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Yt
]), Ls = (e) => Array.isArray(e);
function E1(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Pt(n));
}
function D1(e) {
  return Ls(e) ? e[e.length - 1] || 0 : e;
}
function L1(e, t) {
  const n = xn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = D1(s[o]);
    E1(e, o, a);
  }
}
const Se = (e) => !!(e && e.getVelocity);
function R1(e) {
  return !!(Se(e) && e.add);
}
function Rs(e, t) {
  const n = e.getValue("willChange");
  if (R1(n))
    return n.add(t);
  if (!n && Ct.WillChange) {
    const i = new Ct.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function qi(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const V1 = "framerAppearId", Hf = "data-" + qi(V1);
function Gf(e) {
  return e.props[Hf];
}
const I1 = typeof window < "u";
function F1({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function qf(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? _f(s, l) : l;
  const c = s?.reduceMotion, u = s?.skipAnimations;
  i && (s = i);
  const d = [], f = r && e.animationState && e.animationState.getState()[r], p = s?.path;
  p && p.animateVisualElement(e, a, s, n, d);
  for (const m in a) {
    const y = e.getValue(m, e.latestValues[m] ?? null), x = a[m];
    if (x === void 0 || f && F1(f, m))
      continue;
    const b = {
      delay: n,
      ...Fa(s || {}, m)
    };
    u && (b.skipAnimations = !0);
    const v = y.get();
    if (v !== void 0 && !y.isAnimating() && !Array.isArray(x) && x === v && !b.velocity) {
      ie.update(() => y.set(x));
      continue;
    }
    let w = !1;
    if (I1 && window.MotionHandoffAnimation) {
      const P = Gf(e);
      if (P) {
        const N = window.MotionHandoffAnimation(P, m, ie);
        N !== null && (b.startTime = N, w = !0);
      }
    }
    Rs(e, m);
    const M = c ?? e.shouldReduceMotion;
    y.start(so(m, y, x, M && Ba.has(m) ? { type: !1 } : b, e, w));
    const A = y.animation;
    A && d.push(A);
  }
  if (o) {
    const m = () => ie.update(() => {
      o && L1(e, o);
    });
    d.length ? Promise.all(d).then(m) : m();
  }
  return d;
}
function Vs(e, t, n = {}) {
  const i = xn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(qf(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return O1(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function O1(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Vs(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + Wf(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function B1(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => Vs(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Vs(e, t, n);
  else {
    const r = typeof t == "function" ? xn(e, t, n.custom) : t;
    i = Promise.all(qf(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const z1 = {
  test: (e) => e === "auto",
  parse: (e) => e
}, $1 = (e) => (t) => t.test(e), j1 = [ni, j, bt, Mt, o0, r0, z1], fc = (e) => j1.find($1(e));
function W1(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || wa(e) : !0;
}
const _1 = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function U1(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !_1.has(s) && d0(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = La(n, r));
}
class Kf extends Ra {
  constructor(t, n, i, r, s) {
    super(t, n, i, r, s, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, element: n, name: i } = this;
    if (!n || !n.current)
      return;
    super.readKeyframes();
    for (let u = 0; u < t.length; u++) {
      let d = t[u];
      if (typeof d == "string" && (d = d.trim(), Sa(d))) {
        const f = Uf(d, n.current);
        f !== void 0 && (t[u] = f), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !Ba.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = fc(r), a = fc(s), l = Kl(r), c = Kl(s);
    if (l !== c && gn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (rc(o) && rc(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else gn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || W1(t[r])) && i.push(r);
    i.length && U1(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return gn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const za = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], $a = [];
function H1(e) {
  nt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Yf(e), $a.unshift(e);
}
function Yf(e) {
  vn($a, e);
}
function G1(e) {
  return $a.find((t) => t.test(e));
}
function Xf(e, t, n = {}, i) {
  const r = [], { velocity: s } = n, o = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const u = e(l), d = u.get();
    if (d !== void 0 && !u.isAnimating() && !Array.isArray(c) && c === d && !s) {
      ie.update(() => u.set(c));
      continue;
    }
    u.start(so(l, u, c, o && Ba.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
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
function Zf(e, t, n, i, r) {
  return Xf((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = q1(l) ?? e.read(t, s, l), nt(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Pt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function q1(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Kn(e) {
  return ba(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function ii(e) {
  return ba(e) && "ownerSVGElement" in e;
}
const Et = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function ja(e, t, n) {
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
class K1 {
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
function Wa(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new K1(t);
    i.set(s, a);
    const l = [];
    for (const c in o) {
      const u = o[c], d = e(s, a, c, u);
      l.push(d);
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
const Y1 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, hc = {};
function X1(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (hc[o] || (hc[o] = (Y1[o] || o) + "(")) + Et(a, ks[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Et(r, ks.pathRotation) + ")"), t || "none";
}
const Z1 = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Eo = (e, t) => Et(e.get(t)?.get(), wt[t]), _a = (e, t, n, i) => {
  let r, s;
  if (Rt.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => Yt.indexOf(a) - Yt.indexOf(l)));
    }
    t.get("transform") || (!Kn(e) && !t.get("transformBox") && _a(e, t, "transformBox", new vi("fill-box")), t.set("transform", new vi("none"), () => {
      e.style.transform = X1(t);
    })), s = t.get("transform");
  } else Z1.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new vi(""), () => {
    const o = Eo(t, "originX") ?? "50%", a = Eo(t, "originY") ?? "50%", l = Eo(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : Va(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Et(i.get(), wt[n]);
  };
  return t.set(n, i, r, s);
}, Q1 = (e) => Kn(e) || ii(e), Qf = (e, t) => {
  if (Rt.has(t))
    return Rf(e, t);
  const n = getComputedStyle(e), i = Va(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, J1 = /* @__PURE__ */ Wa(_a, {
  test: Q1,
  read: Qf
}), ey = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, ty = Yt.length;
function ny(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < ty; o++) {
    const a = Yt[o], l = e[a];
    if (l === void 0)
      continue;
    let c = !0;
    if (typeof l == "number")
      c = l === (a.startsWith("scale") ? 1 : 0);
    else {
      const u = parseFloat(l);
      c = a.startsWith("scale") ? u === 1 : u === 0;
    }
    if (!c || n) {
      const u = Et(l, wt[a]);
      if (!c) {
        r = !1;
        const d = ey[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Et(s, wt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Ua(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Rt.has(l)) {
      o = !0;
      continue;
    } else if (pf(l)) {
      r[l] = c;
      continue;
    } else {
      const u = Et(c, wt[l]);
      l.startsWith("origin") ? (a = !0, s[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (o || n ? i.transform = ny(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = s;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const iy = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, ry = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function oy(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? iy : ry;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const Ha = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Jf(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if (Ua(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: f } = e;
  for (const p of Ha)
    d[p] !== void 0 && (f[p] = d[p], delete d[p]);
  (f.transform || d.transformOrigin) && (f.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), f.transform && (f.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && oy(d, r, s, o, !1);
}
function sy(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const pc = (e, t, n, i, r = n) => {
  const s = sy(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = qi(r));
  const o = wt[n] || wt[r], a = s ? () => {
    e[r] = Et(i.get(), wt[n]);
  } : () => {
    const l = Et(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function ay(e, t, n, i) {
  return ie.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new vi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const ly = (e, t, n, i) => n.startsWith("path") ? ay(e, t, n, i) : n.startsWith("attr") ? pc(e, t, n, i, eh(n)) : (n in e.style ? _a : pc)(e, t, n, i), cy = (e, t) => Rt.has(t) ? wt[t]?.default || 0 : Ha.includes(t) ? Qf(e, t) : (t = eh(t), e.getAttribute(qi(t)) ?? e.getAttribute(t) ?? void 0), uy = /* @__PURE__ */ Wa(ly, {
  test: ii,
  read: cy
});
function eh(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function th({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function dy({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function fy(e, t) {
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
function Do(e) {
  return e === void 0 || e === 1;
}
function Is({ scale: e, scaleX: t, scaleY: n }) {
  return !Do(e) || !Do(t) || !Do(n);
}
function cn(e) {
  return Is(e) || nh(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function nh(e) {
  return mc(e.x) || mc(e.y);
}
function mc(e) {
  return e && e !== "0%";
}
function Ur(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function gc(e, t, n, i, r) {
  return r !== void 0 && (e = Ur(e, r, i)), Ur(e, n, i) + t;
}
function Fs(e, t = 0, n = 1, i, r) {
  e.min = gc(e.min, t, n, i, r), e.max = gc(e.max, t, n, i, r);
}
function ih(e, { x: t, y: n }) {
  Fs(e.x, t.translate, t.scale, t.originPoint), Fs(e.y, n.translate, n.scale, n.originPoint);
}
const yc = 0.999999999999, xc = 1.0000000000001;
function hy(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (xt(e.x, -s.scroll.offset.x), xt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, ih(e, o)), i && cn(s.latestValues) && Sr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < xc && t.x > yc && (t.x = 1), t.y < xc && t.y > yc && (t.y = 1);
}
function xt(e, t) {
  e.min += t, e.max += t;
}
function bc(e, t, n, i, r = 0.5) {
  const s = re(e.min, e.max, r);
  Fs(e, t, n, s, i);
}
function wc(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Sr(e, t, n) {
  const i = n ?? e;
  bc(e.x, wc(t.x, i.x), t.scaleX, t.scale, t.originX), bc(e.y, wc(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ga(e, t) {
  return th(fy(e.getBoundingClientRect(), t));
}
function py(e, t, n) {
  const i = Ga(e, n), { scroll: r } = t;
  return r && (xt(i.x, r.offset.x), xt(i.y, r.offset.y)), i;
}
const my = {}, gy = (e) => ii(e) ? uy : J1;
class yy {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Kf;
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
    return Ga(this.current);
  }
  getProps() {
    return my;
  }
}
function xy(e, t, n, i) {
  if (i)
    return Xf((s) => i.getValue(s, null), t, n, i);
  const r = gy(e);
  return Zf(r, e, t, n, new yy(r, e));
}
const by = /* @__PURE__ */ Wa((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => ba(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: qa } = /* @__PURE__ */ ff(queueMicrotask, !1), ct = {
  x: !1,
  y: !1
};
function rh() {
  return ct.x || ct.y;
}
function wy(e) {
  return e === "x" || e === "y" ? ct[e] ? null : (ct[e] = !0, () => {
    ct[e] = !1;
  }) : ct.x || ct.y ? null : (ct.x = ct.y = !0, () => {
    ct.x = ct.y = !1;
  });
}
function oh(e, t) {
  const n = ja(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function vy(e) {
  return !(e.pointerType === "touch" || rh());
}
function ky(e, t, n = {}) {
  const [i, r, s] = oh(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const u = () => {
      o.removeEventListener("pointerleave", m);
    }, d = (x) => {
      c && (c(x), c = void 0), u();
    }, f = (x) => {
      a = !1, window.removeEventListener("pointerup", f), window.removeEventListener("pointercancel", f), l && (l = !1, d(x));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", f, r), window.addEventListener("pointercancel", f, r);
    }, m = (x) => {
      if (x.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        d(x);
      }
    }, y = (x) => {
      if (!vy(x))
        return;
      l = !1;
      const b = t(o, x);
      typeof b == "function" && (c = b, o.addEventListener("pointerleave", m, r));
    };
    o.addEventListener("pointerenter", y, r), o.addEventListener("pointerdown", p, r);
  }), s;
}
const sh = (e, t) => t ? e === t ? !0 : sh(e, t.parentElement) : !1, Ka = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, My = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Sy(e) {
  return My.has(e.tagName) || e.isContentEditable === !0;
}
const Ty = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Ay(e) {
  return Ty.has(e.tagName) || e.isContentEditable === !0;
}
const Tr = /* @__PURE__ */ new WeakSet();
function vc(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Lo(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Cy = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = vc(() => {
    if (Tr.has(n))
      return;
    Lo(n, "down");
    const r = vc(() => {
      Lo(n, "up");
    }), s = () => Lo(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function kc(e) {
  return Ka(e) && !rh();
}
const Mc = /* @__PURE__ */ new WeakSet();
function Ny(e, t, n = {}) {
  const [i, r, s] = oh(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!kc(a) || Mc.has(a))
      return;
    Tr.add(l), n.stopPropagation && Mc.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (m, y) => {
      window.removeEventListener("pointerup", f, u), window.removeEventListener("pointercancel", p, u), Tr.has(l) && Tr.delete(l), kc(m) && typeof c == "function" && c(m, { success: y });
    }, f = (m) => {
      d(m, l === window || l === document || n.useGlobalTarget || sh(l, m.target));
    }, p = (m) => {
      d(m, !1);
    };
    window.addEventListener("pointerup", f, u), window.addEventListener("pointercancel", p, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), Kn(a) && (a.addEventListener("focus", (c) => Cy(c, r)), !Sy(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const Ar = /* @__PURE__ */ new WeakMap();
let Cr;
const ah = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : ii(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Py = /* @__PURE__ */ ah("inline", "width", "offsetWidth"), Ey = /* @__PURE__ */ ah("block", "height", "offsetHeight");
function Dy({ target: e, borderBoxSize: t }) {
  Ar.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Py(e, t);
      },
      get height() {
        return Ey(e, t);
      }
    });
  });
}
function Ly(e) {
  e.forEach(Dy);
}
function Ry() {
  typeof ResizeObserver > "u" || (Cr = new ResizeObserver(Ly));
}
function Vy(e, t) {
  Cr || Ry();
  const n = ja(e);
  return n.forEach((i) => {
    let r = Ar.get(i);
    r || (r = /* @__PURE__ */ new Set(), Ar.set(i, r)), r.add(t), Cr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Ar.get(i);
      r?.delete(t), r?.size || Cr?.unobserve(i);
    });
  };
}
const Nr = /* @__PURE__ */ new Set();
let _n;
function Iy() {
  _n = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Nr.forEach((t) => t(e));
  }, window.addEventListener("resize", _n);
}
function Fy(e) {
  return Nr.add(e), _n || Iy(), () => {
    Nr.delete(e), !Nr.size && typeof _n == "function" && (window.removeEventListener("resize", _n), _n = void 0);
  };
}
function Sc(e, t) {
  return typeof e == "function" ? Fy(e) : Vy(e, t);
}
function Oy(e) {
  return ii(e) && e.tagName === "svg";
}
function By(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = Af(r, s, o);
  return t ? a(i) : a;
}
const Tc = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Un = () => ({
  x: Tc(),
  y: Tc()
}), Ac = () => ({ min: 0, max: 0 }), we = () => ({
  x: Ac(),
  y: Ac()
}), lh = /* @__PURE__ */ new WeakMap();
function ao(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Li(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Ya = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Hr = ["initial", ...Ya];
function lo(e) {
  if (ao(e.animate))
    return !0;
  for (let t = 0; t < Hr.length; t++)
    if (Li(e[Hr[t]]))
      return !0;
  return !1;
}
function ch(e) {
  return !!(lo(e) || e.variants);
}
function zy(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Se(r))
      e.addValue(i, r);
    else if (Se(s))
      e.addValue(i, Pt(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, Pt(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Gr = { current: null }, Xa = { current: !1 }, $y = typeof window < "u";
function uh() {
  if (Xa.current = !0, !!$y)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Gr.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Gr.current = !1;
}
const Cc = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let qr = {};
function dh(e) {
  qr = e;
}
function jy() {
  return qr;
}
class Wy {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Ra, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = $e.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ie.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = lo(n), this.isVariantNode = ch(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...f } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in f) {
      const m = f[p];
      c[p] !== void 0 && Se(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, lh.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Xa.current || uh(), this.shouldReduceMotion = Gr.current), process.env.NODE_ENV !== "production" && ro(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Nt(this.notifyUpdate), Nt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Ds.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new $f({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Xe(u)
      }), f = o(d);
      this.valueSubscriptions.set(t, () => {
        f(), d.cancel();
      });
      return;
    }
    const i = Rt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (o) => {
      this.latestValues[t] = o, this.props.onUpdate && ie.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in qr) {
      const n = qr[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : we();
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
    for (let i = 0; i < Cc.length; i++) {
      const r = Cc[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = zy(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Pt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (xa(i) || wa(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !et.test(i) && et.test(n) && (i = La(t, n))
    ), this.setBaseTarget(t, Se(i) ? i.get() : i)), Se(i) ? i.get() : i;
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
      const s = Oa(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Se(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new $r()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    qa.render(this.render);
  }
}
class fh extends Wy {
  constructor() {
    super(...arguments), this.KeyframeResolver = Kf;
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
    Se(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class Xt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function hh(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function Nc(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const hi = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (j.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Nc(e, t.target.x), i = Nc(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, _y = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = et.parse(e);
    if (r.length > 5)
      return i;
    const s = et.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = re(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, Os = {
  borderRadius: {
    ...hi,
    applyTo: [...za]
  },
  borderTopLeftRadius: hi,
  borderTopRightRadius: hi,
  borderBottomLeftRadius: hi,
  borderBottomRightRadius: hi,
  boxShadow: _y
};
function ph(e, { layout: t, layoutId: n }) {
  return Rt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Os[e] || e === "opacity");
}
function Za(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Se(i[o]) || r && Se(r[o]) || ph(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function Uy(e) {
  return window.getComputedStyle(e);
}
class Hy extends fh {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = hh;
  }
  mount(t) {
    nt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Rt.has(n))
      return this.projection?.isProjecting ? Ts(n) : Rf(t, n);
    {
      const i = Uy(t), r = (pf(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Ga(t, n);
  }
  build(t, n, i) {
    Ua(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Za(t, n, i);
  }
}
const mh = /* @__PURE__ */ new Set([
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
]), gh = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Gy(e, t, n, i) {
  hh(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(mh.has(r) ? r : qi(r), t.attrs[r]);
}
function yh(e, t, n) {
  const i = Za(e, t, n);
  for (const r in e)
    if (Se(e[r]) || Se(t[r])) {
      const s = Yt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class qy extends fh {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = we;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Rt.has(n)) {
      const i = Lf(n);
      return i && i.default || 0;
    }
    if (Ha.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = mh.has(n) ? n : qi(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return yh(t, n, i);
  }
  build(t, n, i) {
    Jf(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Gy(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = gh(t.tagName), super.mount(t);
  }
}
const Ky = Hr.length;
function xh(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? xh(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Ky; n++) {
    const i = Hr[n], r = e.props[i];
    (Li(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function bh(e, t) {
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
const Yy = [...Ya].reverse(), Xy = Ya.length;
function Zy(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => B1(e, n, i)));
}
function Qy(e) {
  let t = Zy(e), n = Pc(), i = !0, r = !1;
  const s = (c) => (u, d) => {
    const f = xn(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
    if (f) {
      const { transition: p, transitionEnd: m, ...y } = f;
      u = { ...u, ...y, ...m };
    }
    return u;
  };
  function o(c) {
    t = c(e);
  }
  function a(c) {
    const { props: u } = e, d = xh(e.parent) || {}, f = [], p = /* @__PURE__ */ new Set();
    let m = {}, y = 1 / 0;
    for (let b = 0; b < Xy; b++) {
      const v = Yy[b], w = n[v], M = u[v] !== void 0 ? u[v] : d[v], A = Li(M), P = v === c ? w.isActive : null;
      P === !1 && (y = b);
      let N = M === d[v] && M !== u[v] && A;
      if (N && (i || r) && e.manuallyAnimateOnMount && (N = !1), w.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !w.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !M && !w.prevProp || // Or if the prop doesn't define an animation
      ao(M) || typeof M == "boolean")
        continue;
      if (v === "exit" && w.isActive && P !== !0) {
        w.prevResolvedValues && (m = {
          ...m,
          ...w.prevResolvedValues
        });
        continue;
      }
      const E = Jy(w.prevProp, M);
      let T = E || // If we're making this variant active, we want to always make it active
      v === c && w.isActive && !N && A || // If we removed a higher-priority variant (i is in reverse order)
      b > y && A, S = !1;
      const V = Array.isArray(M) ? M : [M];
      let z = V.reduce(s(v), {});
      P === !1 && (z = {});
      const { prevResolvedValues: W = {} } = w, se = {
        ...W,
        ...z
      }, B = (U) => {
        T = !0, p.has(U) && (S = !0, p.delete(U)), w.needsAnimating[U] = !0;
        const G = e.getValue(U);
        G && (G.liveStyle = !1);
      };
      for (const U in se) {
        const G = z[U], Ne = W[U];
        if (m.hasOwnProperty(U))
          continue;
        let Re = !1;
        Ls(G) && Ls(Ne) ? Re = !bh(G, Ne) || E : Re = G !== Ne, Re ? G != null ? B(U) : p.add(U) : G !== void 0 && p.has(U) ? B(U) : w.protectedKeys[U] = !0;
      }
      w.prevProp = M, w.prevResolvedValues = z, w.isActive && (m = { ...m, ...z }), (i || r) && e.blockInitialAnimation && (T = !1);
      const J = N && E;
      T && (!J || S) && f.push(...V.map((U) => {
        const G = { type: v };
        if (typeof U == "string" && (i || r) && !J && e.manuallyAnimateOnMount && e.parent) {
          const { parent: Ne } = e, Re = xn(Ne, U);
          if (Ne.enteringChildren && Re) {
            const { delayChildren: Pe } = Re.transition || {};
            G.delay = Wf(Ne.enteringChildren, e, Pe);
          }
        }
        return {
          animation: U,
          options: G
        };
      }));
    }
    if (p.size) {
      const b = {};
      if (typeof u.initial != "boolean") {
        const v = xn(e, Array.isArray(u.initial) ? u.initial[0] : u.initial);
        v && v.transition && (b.transition = v.transition);
      }
      p.forEach((v) => {
        const w = e.getBaseTarget(v), M = e.getValue(v);
        M && (M.liveStyle = !0), b[v] = w ?? null;
      }), f.push({ animation: b });
    }
    let x = !!f.length;
    return i && (u.initial === !1 || u.initial === u.animate) && !e.manuallyAnimateOnMount && (x = !1), i = !1, r = !1, x ? t(f) : Promise.resolve();
  }
  function l(c, u) {
    if (n[c].isActive === u)
      return Promise.resolve();
    e.variantChildren?.forEach((f) => f.animationState?.setActive(c, u)), n[c].isActive = u;
    const d = a(c);
    for (const f in n)
      n[f].protectedKeys = {};
    return d;
  }
  return {
    animateChanges: a,
    setActive: l,
    setAnimateFunction: o,
    getState: () => n,
    reset: () => {
      n = Pc(), r = !0;
    }
  };
}
function Jy(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !bh(t, e) : !1;
}
function on(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Pc() {
  return {
    animate: on(!0),
    whileInView: on(),
    whileHover: on(),
    whileTap: on(),
    whileDrag: on(),
    whileFocus: on(),
    exit: on()
  };
}
function Bs(e, t) {
  e.min = t.min, e.max = t.max;
}
function lt(e, t) {
  Bs(e.x, t.x), Bs(e.y, t.y);
}
function Ec(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const wh = 1e-4, ex = 1 - wh, tx = 1 + wh, vh = 0.01, nx = 0 - vh, ix = 0 + vh;
function We(e) {
  return e.max - e.min;
}
function rx(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Dc(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = re(t.min, t.max, e.origin), e.scale = We(n) / We(t), e.translate = re(n.min, n.max, e.origin) - e.originPoint, (e.scale >= ex && e.scale <= tx || isNaN(e.scale)) && (e.scale = 1), (e.translate >= nx && e.translate <= ix || isNaN(e.translate)) && (e.translate = 0);
}
function ki(e, t, n, i) {
  Dc(e.x, t.x, n.x, i ? i.originX : void 0), Dc(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Lc(e, t, n, i = 0) {
  const r = i ? re(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + We(t);
}
function ox(e, t, n, i) {
  Lc(e.x, t.x, n.x, i?.x), Lc(e.y, t.y, n.y, i?.y);
}
function Rc(e, t, n, i = 0) {
  const r = i ? re(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + We(t);
}
function Kr(e, t, n, i) {
  Rc(e.x, t.x, n.x, i?.x), Rc(e.y, t.y, n.y, i?.y);
}
function Vc(e, t, n, i, r) {
  return e -= t, e = Ur(e, 1 / n, i), r !== void 0 && (e = Ur(e, 1 / r, i)), e;
}
function sx(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (bt.test(t) && (t = parseFloat(t), t = re(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = re(s.min, s.max, i);
  e === s && (a -= t), e.min = Vc(e.min, t, n, a, r), e.max = Vc(e.max, t, n, a, r);
}
function Ic(e, t, [n, i, r], s, o) {
  sx(e, t[n], t[i], t[r], t.scale, s, o);
}
const ax = ["x", "scaleX", "originX"], lx = ["y", "scaleY", "originY"];
function Fc(e, t, n, i) {
  Ic(e.x, t, ax, n ? n.x : void 0, i ? i.x : void 0), Ic(e.y, t, lx, n ? n.y : void 0, i ? i.y : void 0);
}
function Oc(e) {
  return e.translate === 0 && e.scale === 1;
}
function kh(e) {
  return Oc(e.x) && Oc(e.y);
}
function Bc(e, t) {
  return e.min === t.min && e.max === t.max;
}
function cx(e, t) {
  return Bc(e.x, t.x) && Bc(e.y, t.y);
}
function zc(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Mh(e, t) {
  return zc(e.x, t.x) && zc(e.y, t.y);
}
function $c(e) {
  return We(e.x) / We(e.y);
}
function jc(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function yt(e) {
  return [e("x"), e("y")];
}
function ux(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: f, rotateY: p, skewX: m, skewY: y } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), f && (i += `rotateX(${f}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), y && (i += `skewY(${y}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const dx = za.length, Wc = (e) => typeof e == "string" ? parseFloat(e) : e, _c = (e) => typeof e == "number" || j.test(e);
function fx(e, t, n, i, r, s) {
  r ? (e.opacity = re(0, n.opacity ?? 1, hx(i)), e.opacityExit = re(t.opacity ?? 1, 0, px(i))) : s && (e.opacity = re(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < dx; o++) {
    const a = za[o];
    let l = Uc(t, a), c = Uc(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || _c(l) === _c(c) ? (e[a] = Math.max(re(Wc(l), Wc(c), i), 0), (bt.test(c) || bt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = re(t.rotate || 0, n.rotate || 0, i));
}
function Uc(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const hx = /* @__PURE__ */ Sh(0, 0.5, sf), px = /* @__PURE__ */ Sh(0.5, 0.95, ft);
function Sh(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Qn(e, t, i));
}
function Th(e, t, n) {
  const i = Se(e) ? e : Pt(e);
  return i.start(so("", i, t, n)), i.animation;
}
function Ri(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const mx = (e, t) => e.depth - t.depth;
class gx {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    ya(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    vn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(mx), this.isDirty = !1, this.children.forEach(t);
  }
}
function yx(e, t) {
  const n = $e.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (Nt(i), e(s - t));
  };
  return ie.setup(i, !0), () => Nt(i);
}
function Pr(e) {
  return Se(e) ? e.get() : e;
}
class xx {
  constructor() {
    this.members = [];
  }
  add(t) {
    ya(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (vn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (vn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const Er = {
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
}, Ro = ["", "X", "Y", "Z"], bx = 1e3;
let wx = 0;
function Vo(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Ah(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Gf(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ie, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Ah(i);
}
function Ch({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = wx++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Mx), this.nodes.forEach(Px), this.nodes.forEach(Ex), this.nodes.forEach(Sx);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new gx());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new $r()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = ii(o) && !Oy(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        ie.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const p = window.innerWidth;
          p !== d && (d = p, this.root.updateBlockedByResize = !0, u && u(), u = yx(f, 250), Er.hasAnimatedSinceResize && (Er.hasAnimatedSinceResize = !1, this.nodes.forEach(qc)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: f, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || Ix, { onLayoutAnimationStart: y, onLayoutAnimationComplete: x } = c.getProps(), b = !this.targetLayout || !Mh(this.targetLayout, p), v = !d && f;
        if (this.options.layoutRoot || this.resumeFrom || v || d && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const w = {
            ...Fa(m, "layout"),
            onPlay: y,
            onComplete: x
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (w.delay = 0, w.type = !1), this.startAnimation(w), this.setAnimationOrigin(u, v, w.path);
        } else
          d || qc(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Nt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Dx), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Ah(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
        return;
      this.isLayoutDirty = !0;
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        d.shouldResetTransform = !0, (typeof d.latestValues.x == "string" || typeof d.latestValues.y == "string") && (d.isLayoutDirty = !0), d.updateScroll("snapshot"), d.options.layoutRoot && d.willUpdate(!1);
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Ax), this.nodes.forEach(Hc);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Gc);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Cx), this.nodes.forEach(Nx), this.nodes.forEach(vx), this.nodes.forEach(kx)) : this.nodes.forEach(Gc), this.clearAllSnapshots();
      const a = $e.now();
      ve.delta = mt(0, 1e3 / 60, a - ve.timestamp), ve.timestamp = a, ve.isProcessing = !0, So.update.process(ve), So.preRender.process(ve), So.render.process(ve), ve.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, qa.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Tx), this.sharedNodes.forEach(Lx);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !We(this.snapshot.measuredBox.x) && !We(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const o = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = we()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !kh(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || cn(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), Fx(l), {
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
        return we();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Ox))) {
        const { scroll: c } = this.root;
        c && (xt(a.x, c.offset.x), xt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = we();
      if (lt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && lt(a, o), xt(a.x, u.offset.x), xt(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || we();
      lt(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (xt(c.x, -d.scroll.offset.x), xt(c.y, -d.scroll.offset.y)), cn(d.latestValues) && Sr(c, d.latestValues, d.layout?.layoutBox);
      }
      return cn(this.latestValues) && Sr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = we();
      lt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!cn(c.latestValues))
          continue;
        let u;
        c.instance && (Is(c.latestValues) && c.updateSnapshot(), u = we(), lt(u, c.measurePageBox())), Fc(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return cn(this.latestValues) && Fc(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== ve.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(o = !1) {
      const a = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = a.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = a.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = a.isSharedProjectionDirty);
      const l = !!this.resumingFrom || this !== a;
      if (!(o || l && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
        return;
      const { layout: u, layoutId: d } = this.options;
      if (!this.layout || !(u || d))
        return;
      this.resolvedRelativeTargetAt = ve.timestamp;
      const f = this.getClosestProjectingParent();
      f && this.linkedParentVersion !== f.layoutVersion && !f.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && f && f.layout ? this.createRelativeTarget(f, this.layout.layoutBox, f.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = we(), this.targetWithTransforms = we()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), ox(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : lt(this.target, this.layout.layoutBox), ih(this.target, this.targetDelta)) : lt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && f && !!f.resumingFrom == !!this.resumingFrom && !f.options.layoutScroll && f.target && this.animationProgress !== 1 ? this.createRelativeTarget(f, this.target, f.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Is(this.parent.latestValues) || nh(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = we(), this.relativeTargetOrigin = we(), Kr(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), lt(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const o = this.getLead(), a = !!this.resumingFrom || this !== o;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === ve.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: u } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || u))
        return;
      lt(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, f = this.treeScale.y;
      hy(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = we());
      const { target: p } = o;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Ec(this.prevProjectionDelta.x, this.projectionDelta.x), Ec(this.prevProjectionDelta.y, this.projectionDelta.y)), ki(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== f || !jc(this.projectionDelta.x, this.prevProjectionDelta.x) || !jc(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = Un(), this.projectionDelta = Un(), this.projectionDeltaWithTransform = Un();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, f = Un();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = we(), m = c ? c.source : void 0, y = this.layout ? this.layout.source : void 0, x = m !== y, b = this.getStack(), v = !b || b.members.length <= 1, w = !!(x && !v && this.options.crossfade === !0 && !this.path.some(Vx));
      this.animationProgress = 0;
      let M;
      const A = l?.interpolateProjection(o);
      this.mixTargetDelta = (P) => {
        const N = P / 1e3, E = A?.(N);
        E ? (f.x.translate = E.x, f.x.scale = re(o.x.scale, 1, N), f.x.origin = o.x.origin, f.x.originPoint = o.x.originPoint, f.y.translate = E.y, f.y.scale = re(o.y.scale, 1, N), f.y.origin = o.y.origin, f.y.originPoint = o.y.originPoint) : (Kc(f.x, o.x, N), Kc(f.y, o.y, N)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Kr(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Rx(this.relativeTarget, this.relativeTargetOrigin, p, N), M && cx(this.relativeTarget, M) && (this.isProjectionDirty = !1), M || (M = we()), lt(M, this.relativeTarget)), x && (this.animationValues = d, fx(d, u, this.latestValues, N, w, v)), E && E.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = E.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = N;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Nt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ie.update(() => {
        Er.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Pt(0)), this.motionValue.jump(0, !1), this.currentAnimation = Th(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), z0(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(bx), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: u } = o;
      if (!(!a || !u || !l)) {
        if (this !== o && this.layout && l && Nh(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || we();
          const d = We(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const f = We(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + f;
        }
        lt(a, u), Sr(a, c), ki(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new xx()), this.sharedNodes.get(o).add(a);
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
      l.z && Vo("z", o, c, this.animationValues);
      for (let u = 0; u < Ro.length; u++)
        Vo(`rotate${Ro[u]}`, o, c, this.animationValues), Vo(`skew${Ro[u]}`, o, c, this.animationValues);
      o.render();
      for (const u in c)
        o.setStaticValue(u, c[u]), this.animationValues && (this.animationValues[u] = c[u]);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = Pr(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = Pr(a?.pointerEvents) || ""), this.hasProjected && !cn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = ux(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: f, y: p } = this.projectionDelta;
      o.transformOrigin = `${f.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const m in Os) {
        if (u[m] === void 0)
          continue;
        const { correct: y, applyTo: x, isCSSVariable: b } = Os[m], v = d === "none" ? u[m] : y(u[m], c);
        if (x) {
          const w = x.length;
          for (let M = 0; M < w; M++)
            o[x[M]] = v;
        } else
          b ? this.options.visualElement.renderState.vars[m] = v : o[m] = v;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? Pr(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(Hc), this.root.sharedNodes.clear();
    }
  };
}
function vx(e) {
  e.updateLayout();
}
function kx(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      yt((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], f = We(d);
        d.min = n[u].min, d.max = d.min + f;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      Bs(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else Nh(r, t.layoutBox, n) && yt((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], f = We(n[u]);
      d.max = d.min + f, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + f);
    });
    const o = Un();
    ki(o, n, t.layoutBox);
    const a = Un();
    s ? ki(a, e.applyTransform(i, !0), t.measuredBox) : ki(a, n, t.layoutBox);
    const l = !kh(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: f } = u;
        if (d && f) {
          const p = e.options.layoutAnchor || void 0, m = we();
          Kr(m, t.layoutBox, d.layoutBox, p);
          const y = we();
          Kr(y, n, f.layoutBox, p), Mh(m, y) || (c = !0), u.options.layoutRoot && (e.relativeTarget = y, e.relativeTargetOrigin = m, e.relativeParent = u);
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
function Mx(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Sx(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Tx(e) {
  e.clearSnapshot();
}
function Hc(e) {
  e.clearMeasurements();
}
function Ax(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Gc(e) {
  e.isLayoutDirty = !1;
}
function Cx(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Nx(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function qc(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Px(e) {
  e.resolveTargetDelta();
}
function Ex(e) {
  e.calcProjection();
}
function Dx(e) {
  e.resetSkewAndRotation();
}
function Lx(e) {
  e.removeLeadSnapshot();
}
function Kc(e, t, n) {
  e.translate = re(t.translate, 0, n), e.scale = re(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Yc(e, t, n, i) {
  e.min = re(t.min, n.min, i), e.max = re(t.max, n.max, i);
}
function Rx(e, t, n, i) {
  Yc(e.x, t.x, n.x, i), Yc(e.y, t.y, n.y, i);
}
function Vx(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Ix = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Xc = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Zc = Xc("applewebkit/") && !Xc("chrome/") ? Math.round : ft;
function Qc(e) {
  e.min = Zc(e.min), e.max = Zc(e.max);
}
function Fx(e) {
  Qc(e.x), Qc(e.y);
}
function Nh(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !rx($c(t), $c(n), 0.2);
}
function Ox(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Bx = Ch({
  attachResizeListener: (e, t) => Ri(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Io = {
  current: void 0
}, Ph = Ch({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Io.current) {
      const e = new Bx({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Io.current = e;
    }
    return Io.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), co = Sn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Jc(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function zx(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = Jc(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : Jc(e[r], null);
        }
      };
  };
}
function $x(...e) {
  return io.useCallback(zx(...e), e);
}
class jx extends io.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Kn(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Kn(i) && i.offsetWidth || 0, s = Kn(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function Wx({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = st(), a = I(null), l = I({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Me(co), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = $x(a, u);
  return ia(() => {
    const { width: f, height: p, top: m, left: y, right: x, bottom: b, direction: v } = l.current;
    if (t || s === !1 || !a.current || !f || !p)
      return;
    const w = v === "rtl", M = n === "left" ? w ? `right: ${x}` : `left: ${y}` : w ? `left: ${y}` : `right: ${x}`, A = i === "bottom" ? `bottom: ${b}` : `top: ${m}`;
    a.current.dataset.motionPopId = o;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const N = r ?? document.head;
    return N.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${f}px !important;
            height: ${p}px !important;
            ${M}px !important;
            ${A}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), N.contains(P) && N.removeChild(P);
    };
  }, [t]), h(jx, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : io.cloneElement(e, { ref: d }) });
}
const _x = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = Wi(Ux), d = st(), f = I(n), p = I(i);
  Ni(() => {
    f.current = n, p.current = i;
  });
  let m = !0, y = ht(() => (m = !1, {
    id: d,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (x) => {
      u.set(x, !0);
      for (const b of u.values())
        if (!b)
          return;
      i && i();
    },
    register: (x) => (u.set(x, !1), () => {
      u.delete(x), !f.current && !u.size && p.current?.();
    })
  }), [n, u, i]);
  return s && m && (y = { ...y }), ht(() => {
    u.forEach((x, b) => u.set(b, !1));
  }, [n]), io.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = h(Wx, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), h(_i.Provider, { value: y, children: e });
};
function Ux() {
  return /* @__PURE__ */ new Map();
}
function Qa(e = !0) {
  const t = Me(_i);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = st();
  O(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = xe(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function Hx() {
  return Gx(Me(_i));
}
function Gx(e) {
  return e === null ? !0 : e.isPresent;
}
const dr = (e) => e.key || "";
function eu(e) {
  const t = [];
  return zm.forEach(e, (n) => {
    $m(n) && t.push(n);
  }), t;
}
const _e = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = Qa(o), f = ht(() => eu(e), [e]), p = o && !u ? [] : f.map(dr), m = I(!0), y = I(f), x = Wi(() => /* @__PURE__ */ new Map()), b = I(/* @__PURE__ */ new Set()), [v, w] = F(f), [M, A] = F(f);
  Ni(() => {
    o && !u && !M.length && d?.();
  }, [u, o, M.length, d]), Ni(() => {
    m.current = !1, y.current = f;
    for (let E = 0; E < M.length; E++) {
      const T = dr(M[E]);
      p.includes(T) ? (x.delete(T), b.current.delete(T)) : x.get(T) !== !0 && x.set(T, !1);
    }
  }, [M, p.length, p.join("-")]);
  const P = [];
  if (f !== v) {
    let E = [...f], T = 0;
    for (const S of M) {
      const V = p.indexOf(dr(S));
      V === -1 ? (E.splice(T++, 0, S), P.push(S)) : T = V + P.length + 1;
    }
    return s === "wait" && P.length && (E = P), A(eu(E)), w(f), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && M.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: N } = Me(ga);
  return h(Y, { children: M.map((E) => {
    const T = dr(E), S = o && !u ? !1 : f === M || p.includes(T), V = () => {
      if (b.current.has(T))
        return;
      if (x.has(T))
        b.current.add(T), x.set(T, !0);
      else
        return;
      let z = !0;
      x.forEach((W) => {
        W || (z = !1);
      }), z && (N?.(), A(y.current), o && d?.(), i && i());
    };
    return h(_x, { isPresent: S, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: S ? void 0 : V, anchorX: a, anchorY: l, children: E }, T);
  }) });
}, Eh = Sn({ strict: !1 }), tu = {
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
let nu = !1;
function qx() {
  if (nu)
    return;
  const e = {};
  for (const t in tu)
    e[t] = {
      isEnabled: (n) => tu[t].some((i) => !!n[i])
    };
  dh(e), nu = !0;
}
function Dh() {
  return qx(), jy();
}
function Kx(e) {
  const t = Dh();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  dh(t);
}
const uo = /* @__PURE__ */ Sn({});
function Yx(e, t) {
  if (lo(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Li(n) ? n : void 0,
      animate: Li(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Xx(e) {
  const { initial: t, animate: n } = Yx(e, Me(uo));
  return ht(() => ({ initial: t, animate: n }), [iu(t), iu(n)]);
}
function iu(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Ja = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Lh(e, t, n) {
  for (const i in t)
    !Se(t[i]) && !ph(i, n) && (e[i] = t[i]);
}
function Zx({ transformTemplate: e }, t) {
  return ht(() => {
    const n = Ja();
    return Ua(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Qx(e, t) {
  const n = e.style || {}, i = {};
  return Lh(i, n, e), Object.assign(i, Zx(e, t)), i;
}
function Jx(e, t) {
  const n = {}, i = Qx(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Rh = () => ({
  ...Ja(),
  attrs: {}
});
function eb(e, t, n, i) {
  const r = ht(() => {
    const s = Rh();
    return Jf(s, t, gh(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    Lh(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const tb = /* @__PURE__ */ new Set([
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
function Yr(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || tb.has(e);
}
function nb(e, t) {
  return e.startsWith("on") ? !Yr(e) : t?.(e) ?? !Yr(e);
}
function ib(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Se(e[s]) || (nb(s, i) || n === !0 && Yr(s) || !t && !Yr(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const rb = [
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
function el(e) {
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
      !!(rb.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function ob(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? el(e) ? eb : Jx)(t, i, r, e), u = ib(t, typeof e == "string", s, a), d = e !== ra ? { ...u, ...c, ref: n } : {}, { children: f } = t, p = ht(() => Se(f) ? f.get() : f, [f]);
  return jm(e, {
    ...d,
    children: p
  });
}
function sb({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: ab(n, i, r, e),
    renderState: t()
  };
}
function ab(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const f in s)
    r[f] = Pr(s[f]);
  let { initial: o, animate: a } = e;
  const l = lo(e), c = ch(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !ao(d)) {
    const f = Array.isArray(d) ? d : [d];
    for (let p = 0; p < f.length; p++) {
      const m = Oa(e, f[p]);
      if (m) {
        const { transitionEnd: y, transition: x, ...b } = m;
        for (const v in b) {
          let w = b[v];
          if (Array.isArray(w)) {
            const M = u ? w.length - 1 : 0;
            w = w[M];
          }
          w !== null && (r[v] = w);
        }
        for (const v in y)
          r[v] = y[v];
      }
    }
  }
  return r;
}
const Vh = (e) => (t, n) => {
  const i = Me(uo), r = Me(_i), s = () => sb(e, t, i, r);
  return n ? s() : Wi(s);
}, lb = /* @__PURE__ */ Vh({
  scrapeMotionValuesFromProps: Za,
  createRenderState: Ja
}), cb = /* @__PURE__ */ Vh({
  scrapeMotionValuesFromProps: yh,
  createRenderState: Rh
}), ub = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function db(e, t, n) {
  const i = I(n);
  ia(() => {
    i.current = n;
  });
  const r = I(null);
  return xe((s) => {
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
const Ih = Sn({});
function Fn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function fb(e, t, n, i, r, s) {
  const { visualElement: o } = Me(uo), a = Me(Eh), l = Me(_i), c = Me(co), u = c.reducedMotion, d = c.skipAnimations, f = I(null), p = I(!1);
  i = i || a.renderer, !f.current && i && (f.current = i(e, {
    visualState: t,
    parent: o,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: u,
    skipAnimations: d,
    isSVG: s
  }), p.current && f.current && (f.current.manuallyAnimateOnMount = !0));
  const m = f.current, y = Me(Ih);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && hb(f.current, n, r, y);
  const x = I(!1);
  ia(() => {
    m && x.current && m.update(n, l);
  });
  const b = n[Hf], v = I(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return Ni(() => {
    p.current = !0, m && (x.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), v.current && m.animationState && m.animationState.animateChanges());
  }), O(() => {
    m && (!v.current && m.animationState && m.animationState.animateChanges(), v.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), v.current = !1), m.enteringChildren = void 0);
  }), m;
}
function hb(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Fh(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && Fn(a),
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
    crossfade: d,
    layoutScroll: l,
    layoutRoot: c,
    layoutAnchor: u
  });
}
function Fh(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Fh(e.parent);
}
function Fo(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Kx(i);
  const s = n ? n === "svg" : el(e), o = s ? cb : lb;
  function a(c, u) {
    let d;
    const f = {
      ...Me(co),
      ...c,
      layoutId: pb(c)
    }, { isStatic: p, isValidProp: m } = f, y = Xx(c), x = o(c, p);
    if (!p && typeof window < "u") {
      mb(f, i);
      const b = gb(f);
      d = b.MeasureLayout, y.visualElement = fb(e, x, f, r, b.ProjectionNode, s);
    }
    return k(uo.Provider, { value: y, children: [d && y.visualElement ? h(d, { visualElement: y.visualElement, ...f }) : null, ob(e, c, db(x, y.visualElement, u), x, p, t, s, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = oa(a);
  return l[ub] = e, l;
}
function pb({ layoutId: e }) {
  const t = Me(ga).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function mb(e, t) {
  const n = Me(Eh).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? An(!1, i, "lazy-strict-mode") : nt(!1, i, "lazy-strict-mode");
  }
}
function gb(e) {
  const t = Dh(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function yb(e, t) {
  if (typeof Proxy > "u")
    return Fo;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => Fo(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && ro(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, Fo(o, void 0, e, t)), n.get(o))
  });
}
const xb = (e, t) => t.isSVG ?? el(e) ? new qy(t) : new Hy(t, {
  allowProjection: e !== ra
});
class bb extends Xt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Qy(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    ao(t) && (this.unmountControls = t.subscribe(this.node));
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
let wb = 0;
class vb extends Xt {
  constructor() {
    super(...arguments), this.id = wb++, this.isExitComplete = !1;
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
          const a = xn(this.node, s, o);
          if (a) {
            const { transition: l, transitionEnd: c, ...u } = a;
            for (const d in u)
              this.node.getValue(d)?.jump(u[d]);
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
const kb = {
  animation: {
    Feature: bb
  },
  exit: {
    Feature: vb
  }
};
function Ki(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const Mb = (e) => (t) => Ka(t) && e(t, Ki(t));
function Mi(e, t, n, i) {
  return Ri(e, t, Mb(n), i);
}
const Oh = ({ current: e }) => e ? e.ownerDocument.defaultView : null, ru = (e, t) => Math.abs(e - t);
function Sb(e, t) {
  const n = ru(e.x, t.x), i = ru(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const ou = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Bh {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = fr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = Oo(this.lastMoveEventInfo, this.history), y = this.startEvent !== null, x = Sb(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!y && !x)
        return;
      const { point: b } = m, { timestamp: v } = ve;
      this.history.push({ ...b, timestamp: v });
      const { onStart: w, onMove: M } = this.handlers;
      y || (w && w(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), M && M(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, y) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = y, this.lastMoveEventInfo = fr(y, this.transformPagePoint), ie.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, y) => {
      this.end();
      const { onEnd: x, onSessionEnd: b, resumeAnimation: v } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && v && v(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const w = Oo(m.type === "pointercancel" ? this.lastMoveEventInfo : fr(y, this.transformPagePoint), this.history);
      this.startEvent && x && x(m, w), b && b(m, w);
    }, !Ka(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = Ki(t), c = fr(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = ve;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: f } = n;
    f && f(t, Oo(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = Ui(Mi(this.contextWindow, "pointermove", this.handlePointerMove, p), Mi(this.contextWindow, "pointerup", this.handlePointerUp, p), Mi(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (ou.has(i.overflowX) || ou.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    s.x === 0 && s.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += s.x, this.lastMoveEventInfo.point.y += s.y) : this.history.length > 0 && (this.history[0].x -= s.x, this.history[0].y -= s.y), this.scrollPositions.set(t, r), ie.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Nt(this.updatePoint);
  }
}
function fr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function su(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Oo({ point: e }, t) {
  return {
    point: e,
    delta: su(e, zh(t)),
    offset: su(e, Tb(t)),
    velocity: Ab(t, 0.1)
  };
}
function Tb(e) {
  return e[0];
}
function zh(e) {
  return e[e.length - 1];
}
function Ab(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = zh(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Xe(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Xe(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ Je(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function Cb(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? re(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? re(n, e, i.max) : Math.min(e, n)), e;
}
function au(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Nb(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: au(e.x, n, r),
    y: au(e.y, t, i)
  };
}
function lu(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Pb(e, t) {
  return {
    x: lu(e.x, t.x),
    y: lu(e.y, t.y)
  };
}
function Eb(e, t) {
  let n = 0.5;
  const i = We(e), r = We(t);
  return r > i ? n = /* @__PURE__ */ Qn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Qn(e.min, e.max - r, t.min)), mt(0, 1, n);
}
function Db(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const zs = 0.35;
function Lb(e = zs) {
  return e === !1 ? e = 0 : e === !0 && (e = zs), {
    x: cu(e, "left", "right"),
    y: cu(e, "top", "bottom")
  };
}
function cu(e, t, n) {
  return {
    min: uu(e, t),
    max: uu(e, n)
  };
}
function uu(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const Rb = /* @__PURE__ */ new WeakMap();
class Vb {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = we(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (d) => {
      n && this.snapToCursor(Ki(d).point), this.stopAnimation();
    }, o = (d, f) => {
      const { drag: p, dragPropagation: m, onDragStart: y } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = wy(p), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = f, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), yt((b) => {
        let v = this.getAxisMotionValue(b).get() || 0;
        if (bt.test(v)) {
          const { projection: w } = this.visualElement;
          if (w && w.layout) {
            const M = w.layout.layoutBox[b];
            M && (v = We(M) * (parseFloat(v) / 100));
          }
        }
        this.originPoint[b] = v;
      }), y && ie.update(() => y(d, f), !1, !0), Rs(this.visualElement, "transform");
      const { animationState: x } = this.visualElement;
      x && x.setActive("whileDrag", !0);
    }, a = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: y, onDrag: x } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: b } = f;
      if (m && this.currentDirection === null) {
        this.currentDirection = Fb(b), this.currentDirection !== null && y && y(this.currentDirection);
        return;
      }
      this.updateAxis("x", f.point, b), this.updateAxis("y", f.point, b), this.visualElement.render(), x && ie.update(() => x(d, f), !1, !0);
    }, l = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f, this.stop(d, f), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new Bh(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: Oh(this.visualElement),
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
    if (!i || !hr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = Cb(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Fn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Nb(i.layoutBox, t) : this.constraints = !1, this.elastic = Lb(n), r !== this.constraints && !Fn(t) && i && this.constraints && !this.hasMutatedConstraints && yt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = Db(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Fn(t))
      return !1;
    const i = t.current;
    nt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = py(i, r.root, this.visualElement.getTransformPagePoint());
    let o = Pb(r.layout.layoutBox, s);
    if (n) {
      const a = n(dy(o));
      this.hasMutatedConstraints = !!a, a && (o = th(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = yt((u) => {
      if (!hr(u, n, this.currentDirection))
        return;
      let d = l && l[u] || {};
      (o === !0 || o === u) && (d = { min: 0, max: 0 });
      const f = r ? 200 : 1e6, p = r ? 40 : 1e7, m = {
        type: "inertia",
        velocity: i ? t[u] : 0,
        bounceStiffness: f,
        bounceDamping: p,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...s,
        ...d
      };
      return this.startAxisValueAnimation(u, m);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return Rs(this.visualElement, t), i.start(so(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    yt((t) => this.getAxisMotionValue(t).stop());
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
    yt((n) => {
      const { drag: i } = this.getProps();
      if (!hr(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, s = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: o, max: a } = r.layout.layoutBox[n], l = s.get() || 0;
        s.set(t[n] - re(o, a, 0.5) + l);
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
    if (!Fn(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    yt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = Eb({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), yt((o) => {
      if (!hr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(re(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Rb.set(this.visualElement, this);
    const t = this.visualElement.current, n = Mi(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), f = c.target, p = f !== t && Ay(f);
      u && d && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Fn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Ib(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ie.read(r);
    const a = Ri(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (yt((d) => {
        const f = this.getAxisMotionValue(d);
        f && (this.originPoint[d] += c[d].translate, f.set(f.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = zs, dragMomentum: a = !0 } = t;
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
function du(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Ib(e, t, n) {
  const i = Sc(e, du(n)), r = Sc(t, du(n));
  return () => {
    i(), r();
  };
}
function hr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function Fb(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Ob extends Xt {
  constructor(t) {
    super(t), this.removeGroupControls = ft, this.removeListeners = ft, this.controls = new Vb(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || ft;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Bo = (e) => (t, n) => {
  e && ie.update(() => e(t, n), !1, !0);
};
class Bb extends Xt {
  constructor() {
    super(...arguments), this.removePointerDownListener = ft;
  }
  onPointerDown(t) {
    this.session = new Bh(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Oh(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Bo(t),
      onStart: Bo(n),
      onMove: Bo(i),
      onEnd: (s, o) => {
        delete this.session, r && ie.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Mi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let zo = !1;
class zb extends Wm {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), zo && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Er.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), zo = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || ie.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), qa.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    zo = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function $h(e) {
  const [t, n] = Qa(), i = Me(ga);
  return h(zb, { ...e, layoutGroup: i, switchLayoutGroup: Me(Ih), isPresent: t, safeToRemove: n });
}
const $b = {
  pan: {
    Feature: Bb
  },
  drag: {
    Feature: Ob,
    ProjectionNode: Ph,
    MeasureLayout: $h
  }
};
function fu(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ie.postRender(() => s(t, Ki(t)));
}
class jb extends Xt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = ky(t, (n, i) => (fu(this.node, i, "Start"), (r) => fu(this.node, r, "End"))));
  }
  unmount() {
  }
}
class Wb extends Xt {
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
    this.unmount = Ui(Ri(this.node.current, "focus", () => this.onFocus()), Ri(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function hu(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && ie.postRender(() => s(t, Ki(t)));
}
class _b extends Xt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Ny(t, (r, s) => (hu(this.node, s, "Start"), (o, { success: a }) => hu(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const $s = /* @__PURE__ */ new WeakMap(), $o = /* @__PURE__ */ new WeakMap(), Ub = (e) => {
  const t = $s.get(e.target);
  t && t(e);
}, Hb = (e) => {
  e.forEach(Ub);
};
function Gb({ root: e, ...t }) {
  const n = e || document;
  $o.has(n) || $o.set(n, {});
  const i = $o.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(Hb, { root: e, ...t })), i[r];
}
function qb(e, t, n) {
  const i = Gb(t);
  return $s.set(e, n), i.observe(e), () => {
    $s.delete(e), i.unobserve(e);
  };
}
const Kb = {
  some: 0,
  all: 1
};
class Yb extends Xt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : Kb[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), f = c ? u : d;
      f && f(l);
    };
    this.stopObserver = qb(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(Xb(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function Xb({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const Zb = {
  inView: {
    Feature: Yb
  },
  tap: {
    Feature: _b
  },
  focus: {
    Feature: Wb
  },
  hover: {
    Feature: jb
  }
}, Qb = {
  layout: {
    ProjectionNode: Ph,
    MeasureLayout: $h
  }
}, Jb = {
  ...kb,
  ...Zb,
  ...$b,
  ...Qb
}, e2 = /* @__PURE__ */ yb(Jb, xb);
function Xr(e) {
  const t = Wi(() => Pt(e)), { isStatic: n } = Me(co);
  if (n) {
    const [, i] = F(e);
    O(() => t.on("change", i), []);
  }
  return t;
}
function jh(e, t) {
  const n = Xr(t()), i = () => n.set(t());
  return i(), Ni(() => {
    const r = () => ie.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), Nt(i);
    };
  }), n;
}
function t2(e) {
  wi.current = [], e();
  const t = jh(wi.current, e);
  return wi.current = void 0, t;
}
function Dr(e, t, n, i) {
  if (typeof e == "function")
    return t2(e);
  const s = typeof t == "function" ? t : By(t, n, i), o = Array.isArray(e) ? pu(e, s) : pu([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function pu(e, t) {
  const n = Wi(() => []);
  return jh(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function ge() {
  !Xa.current && uh();
  const [e] = F(Gr.current);
  return process.env.NODE_ENV !== "production" && ro(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function tl(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Wh(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && tl(t) ? ja(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function n2(e, t, n) {
  return e * (t + 1) + n * t;
}
function mu(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function i2(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (vn(e, r), i--);
  }
}
function r2(e, t, n, i, r, s) {
  i2(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: re(r, s, i[o]),
      easing: /* @__PURE__ */ uf(n, o)
    });
}
function o2(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function s2(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const a2 = "easeInOut", jo = 20;
function l2(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, f = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, d);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, mu(d, m.at, u, c));
      continue;
    }
    let [y, x, b = {}] = m;
    b.at !== void 0 && (d = mu(d, b.at, u, c));
    let v = 0;
    const w = (M, A, P, N = 0, E = 0) => {
      const T = c2(M), { delay: S = 0, times: V = Nf(T), type: z = t.type || "keyframes", repeat: W, repeatType: se, repeatDelay: B = 0, ...J } = A;
      let { ease: H = t.ease || "easeOut", duration: U } = A;
      const G = typeof S == "function" ? S(N, E) : S, Ne = T.length, Re = Ia(z) ? z : r?.[z || "keyframes"];
      if (Ne <= 2 && Re) {
        let kt = 100;
        if (Ne === 2 && f2(T)) {
          const Ft = T[1] - T[0];
          kt = Math.abs(Ft);
        }
        const gt = {
          ...t,
          ...J
        };
        U !== void 0 && (gt.duration = /* @__PURE__ */ Xe(U));
        const Zt = Mf(gt, kt, Re);
        H = Zt.ease, U = Zt.duration;
      }
      U ?? (U = s);
      const Pe = d + G;
      V.length === 1 && V[0] === 0 && (V[1] = 1);
      const It = V.length - T.length;
      if (It > 0 && Cf(V, It), T.length === 1 && T.unshift(null), W && An(W < jo, `Sequence segments can't repeat ${W} times — ignoring repeat option. Use a value below ${jo} or apply repeat at the sequence level instead.`), W && W < jo) {
        const kt = U > 0 ? B / U : 0;
        U = n2(U, W, B);
        const gt = [...T], Zt = [...V];
        H = Array.isArray(H) ? [...H] : [H];
        const Ft = [...H], Qt = se === "reverse" || se === "mirror";
        let tr = gt, nr = Ft;
        Qt && (tr = [...gt].reverse(), se === "reverse" && (nr = [...Ft].reverse().map((at) => typeof at == "function" ? /* @__PURE__ */ va(at) : at)));
        for (let at = 0; at < W; at++) {
          const Nn = Qt && at % 2 === 0, Pn = Nn ? tr : gt, ir = Nn ? nr : Ft, rr = (at + 1) * (1 + kt);
          kt > 0 && (T.push(T[T.length - 1]), V.push(rr), H.push("linear")), T.push(...Pn);
          for (let Ot = 0; Ot < Pn.length; Ot++)
            V.push(Zt[Ot] + rr), H.push(Ot === 0 ? "linear" : /* @__PURE__ */ uf(ir, Ot - 1));
        }
        o2(V, W, kt);
      }
      const ai = Pe + U;
      r2(P, T, H, V, Pe, ai), v = Math.max(G + U, v), f = Math.max(ai, f);
    };
    if (Se(y)) {
      const M = gu(y, a);
      w(x, b, yu("default", M));
    } else {
      const M = Wh(y, x, i, l), A = M.length;
      for (let P = 0; P < A; P++) {
        x = x, b = b;
        const N = M[P], E = gu(N, a);
        for (const T in x)
          w(x[T], u2(b, T), yu(T, E), P, A);
      }
    }
    u = d, d += v;
  }
  return a.forEach((p, m) => {
    for (const y in p) {
      const x = p[y];
      x.sort(s2);
      const b = [], v = [], w = [];
      for (let N = 0; N < x.length; N++) {
        const { at: E, value: T, easing: S } = x[N];
        b.push(T), v.push(/* @__PURE__ */ Qn(0, f, E)), w.push(S || "easeOut");
      }
      v[0] !== 0 && (v.unshift(0), b.unshift(b[0]), w.unshift(a2)), v[v.length - 1] !== 1 && (v.push(1), b.push(null)), o.has(m) || o.set(m, {
        keyframes: {},
        transition: {}
      });
      const M = o.get(m);
      M.keyframes[y] = b;
      const { type: A, ...P } = t;
      M.transition[y] = {
        ...P,
        duration: f,
        ease: w,
        times: v,
        ...n
      };
    }
  }), o;
}
function gu(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function yu(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function c2(e) {
  return Array.isArray(e) ? e : [e];
}
function u2(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const d2 = (e) => typeof e == "number", f2 = (e) => e.every(d2);
function h2(e, t) {
  return Se(e) || typeof e == "number" || typeof e == "string" && !tl(t);
}
function _h(e, t, n, i) {
  const r = [];
  if (h2(e, t))
    r.push(Th(e, tl(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = Wh(e, t, i), o = s.length;
    nt(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...xy(l, t, c, lh.get(l))) : r.push(...Zf(G1(l) ?? by, l, t, c));
    }
  }
  return r;
}
function p2(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Pt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return l2(r, t, n, { spring: Di }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(..._h(l, o, a));
  }), i;
}
function m2(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function g2(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), m2(s)) {
      const { onComplete: f, ...p } = o || {};
      typeof f == "function" && (c = f), l = p2(s, { ...u, ...p }, t);
    } else {
      const { onComplete: f, ...p } = a || {};
      typeof f == "function" && (c = f), l = _h(s, o, { ...u, ...p }, t);
    }
    const d = new x1(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      vn(t.animations, d);
    })), d;
  }
  return r;
}
const Yn = Object.assign(g2(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: H1,
  removeEffect: Yf
}), q = e2;
function nl(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function f6(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Uh(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function ri(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Uh(t);
}
function Hh(e, t = Date.now()) {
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
function il(e, t = !1) {
  if (e < 0) return `-${il(-e, t)}`;
  const n = e / 25.4, i = [16, 64].find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < 1.6 ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function Gh(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => il(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function h6(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Qe(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const y2 = typeof window > "u" ? O : qe, x2 = oe.out;
function rl(e) {
  const t = I(null), [n, i] = F(0), [r, s] = F(!1), [o, a] = F(e), l = I(e);
  l.current !== e && (l.current = e, o && a(!1)), y2(() => {
    const u = t.current;
    if (!u) return;
    const d = () => {
      const p = u.getBoundingClientRect().height;
      i((m) => Math.abs(m - p) < 0.5 ? m : p);
    };
    if (d(), s(!0), typeof ResizeObserver > "u") return;
    const f = new ResizeObserver(d);
    return f.observe(u), () => f.disconnect();
  }, []);
  const c = ge();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Q.settle, ease: x2 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const b2 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Zr(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function w2({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  O(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ h("span", { "aria-hidden": "true", className: t, children: ri(r) });
}
function qh({ open: e }) {
  const t = ge() === !0;
  return /* @__PURE__ */ h(
    q.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: oe.out },
      children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
    }
  );
}
function Kh({ open: e, id: t, className: n, children: i }) {
  const r = rl(e);
  return /* @__PURE__ */ h(q.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function v2(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Zr(e, Date.now()))} seconds`;
  const n = Zr(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Yh({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  O(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = st(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ k("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ k(
      "button",
      {
        type: "button",
        onClick: c ? () => i((u) => !u) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: K(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          o ? "bg-fail-wash" : s ? "bg-accent-wash" : "bg-transparent",
          c && !o && !s && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: K("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ h(ee, { name: b2[e.status] }) }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: K("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ h(w2, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: ri(Zr(e, Date.now())) }),
          c ? /* @__PURE__ */ h(qh, { open: n }) : null,
          /* @__PURE__ */ h("span", { className: "sr-only", children: v2(e) })
        ]
      }
    ),
    /* @__PURE__ */ k(Kh, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ h("span", { className: "text-label text-muted", children: "Input" }),
        /* @__PURE__ */ h("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ h("span", { className: "text-label text-muted", children: "Output" }),
        /* @__PURE__ */ h("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function k2(e) {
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
function M2({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = st();
  O(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + Zr(a, Date.now()), 0);
  return /* @__PURE__ */ k("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ k(
      "button",
      {
        type: "button",
        onClick: () => i((o) => !o),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ h(ee, { name: "dots" }) }),
          /* @__PURE__ */ k("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ k("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ h("span", { "aria-hidden": "true", children: "· " }),
            ri(s)
          ] }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ h(qh, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ h(Kh, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ h(Yh, { step: o }, o.id)) })
  ] });
}
function S2({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ h("div", { className: "flex flex-col gap-[2px]", children: k2(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ h(M2, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ h(Yh, { step: n.step }, n.step.id)
  ) });
}
function T2({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ k("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ k("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(ee, { name: "check" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ k("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(ee, { name: "xmark" }) }),
      /* @__PURE__ */ k("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ k("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ h("span", { className: K("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ h(ee, { name: "warning" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ h("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function A2({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return O(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ h(Y, { children: ri(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function p6({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? nl(e.revision) : null,
    n ? /* @__PURE__ */ h(A2, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Uh(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ k("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(ee, { name: "check" }) }) : n ? null : /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(ee, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ k("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ k("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ h(S2, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ h(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ h(T2, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function xu(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Vi = ho(/[A-Za-z]/), ol = ho(/[\dA-Za-z]/);
function C2(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Hn(e) {
  return e !== null && e < -2;
}
function Ze(e) {
  return e !== null && (e < 0 || e === 32);
}
function St(e) {
  return e === -2 || e === -1 || e === 32;
}
const fo = ho(new RegExp("\\p{P}|\\p{S}", "u")), kn = ho(/\s/);
function ho(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function N2(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const po = (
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
      return L2;
    if (typeof e == "function")
      return mo(e);
    if (typeof e == "object")
      return Array.isArray(e) ? P2(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        E2(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return D2(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function P2(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = po(e[n]);
  return mo(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function E2(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return mo(n);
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
function D2(e) {
  return mo(t);
  function t(n) {
    return n && n.type === e;
  }
}
function mo(e) {
  return t;
  function t(n, i, r) {
    return !!(R2(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function L2() {
  return !0;
}
function R2(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Xh = [], V2 = !0, Si = !1, js = "skip";
function Zh(e, t, n, i) {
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
  const c = po(s), u = r ? 1 : -1;
  d(e, void 0, [])();
  function d(f, p, m) {
    const y = (
      /** @type {Record<string, unknown>} */
      f && typeof f == "object" ? f : {}
    );
    if (typeof y.type == "string") {
      const b = (
        // `hast`
        typeof y.tagName == "string" ? y.tagName : (
          // `xast`
          typeof y.name == "string" ? y.name : void 0
        )
      );
      Object.defineProperty(x, "name", {
        value: "node (" + (f.type + (b ? "<" + b + ">" : "")) + ")"
      });
    }
    return x;
    function x() {
      const b = !s || c(f, p, m[m.length - 1] || void 0);
      let v = Xh;
      if (a && b && (v = bu(a(f, m, p)), v[0] === Si))
        return v;
      if ("children" in f && f.children) {
        const w = (
          /** @type {UnistParent} */
          f
        );
        if (w.children && v[0] !== js) {
          let M = (r ? -1 : w.children.length) + u;
          const A = [...m, w];
          for (; M > -1 && M < w.children.length; ) {
            const P = w.children[M], N = d(P, M, A)();
            if (N[0] === Si)
              return N;
            M = typeof N[1] == "number" ? N[1] : M + u;
          }
        }
      }
      if (l && b) {
        const w = bu(l(f, m, p));
        if (w[0] === js)
          throw new Error(
            "Unexpected value `" + w[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (w[0] === Si || typeof w[1] == "number")
          return w;
      }
      return v;
    }
  }
}
function bu(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [V2, e] : e == null ? Xh : [e];
}
function I2(e, t, n) {
  const r = po((n || {}).ignore || []), s = F2(t);
  let o = -1;
  for (; ++o < s.length; )
    Zh(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return js;
  }
  function l(c, u, d) {
    const f = u[u.length - 1], p = s[o][0], m = s[o][1];
    let y = 0, x = !1, b = [];
    p.lastIndex = 0;
    let v = p.exec(c.value);
    for (; v; ) {
      const M = v.index, A = {
        index: v.index,
        input: v.input,
        stack: [...u, c]
      };
      let P = m(...v, A);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        p.lastIndex = M + 1;
      else {
        if (y !== M && w({ type: "text", value: c.value.slice(y, M) }), Array.isArray(P))
          for (const N of P) w(N);
        else P && w(P);
        y = M + v[0].length, x = !0;
      }
      if (!p.global)
        break;
      v = p.exec(c.value);
    }
    return x ? (y < c.value.length && w({ type: "text", value: c.value.slice(y) }), f.children.splice(d, 1, ...b)) : b = [c], d + b.length;
    function w(M) {
      const A = b[b.length - 1];
      A && A.type === "text" && M.type === "text" ? A.value += M.value : b.push(M);
    }
  }
}
function F2(e) {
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
    t.push([O2(r[0]), B2(r[1])]);
  }
  return t;
}
function O2(e) {
  return typeof e == "string" ? new RegExp(N2(e), "g") : e;
}
function B2(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Wo = "phrasing", _o = ["autolink", "link", "image", "label"];
function z2() {
  return {
    transforms: [G2],
    enter: {
      literalAutolink: j2,
      literalAutolinkEmail: Uo,
      literalAutolinkHttp: Uo,
      literalAutolinkWww: Uo
    },
    exit: {
      literalAutolink: H2,
      literalAutolinkEmail: U2,
      literalAutolinkHttp: W2,
      literalAutolinkWww: _2
    }
  };
}
function $2() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Wo,
        notInConstruct: _o
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Wo,
        notInConstruct: _o
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Wo,
        notInConstruct: _o
      }
    ]
  };
}
function j2(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Uo(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function W2(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function _2(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function U2(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function H2(e) {
  this.exit(e);
}
function G2(e) {
  I2(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, q2],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, K2]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function q2(e, t, n, i, r) {
  let s = "";
  if (!Qh(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !Y2(n)))
    return !1;
  const o = X2(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function K2(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Qh(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function Y2(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function X2(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = xu(e, "(");
  let s = xu(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function Qh(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || kn(n) || fo(n)) && (!t || n !== 47);
}
function Yi(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Jh.peek = ow;
function Z2() {
  this.buffer();
}
function Q2(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function J2() {
  this.buffer();
}
function ew(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function tw(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Yi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function nw(e) {
  this.exit(e);
}
function iw(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Yi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function rw(e) {
  this.exit(e);
}
function ow() {
  return "[";
}
function Jh(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function sw() {
  return {
    enter: {
      gfmFootnoteCallString: Z2,
      gfmFootnoteCall: Q2,
      gfmFootnoteDefinitionLabelString: J2,
      gfmFootnoteDefinition: ew
    },
    exit: {
      gfmFootnoteCallString: tw,
      gfmFootnoteCall: nw,
      gfmFootnoteDefinitionLabelString: iw,
      gfmFootnoteDefinition: rw
    }
  };
}
function aw(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Jh },
    // This is on by default already.
    unsafe: [{ character: "[", inConstruct: ["label", "phrasing", "reference"] }]
  };
  function n(i, r, s, o) {
    const a = s.createTracker(o);
    let l = a.move("[^");
    const c = s.enter("footnoteDefinition"), u = s.enter("label");
    return l += a.move(
      s.safe(s.associationId(i), { before: l, after: "]" })
    ), u(), l += a.move("]:"), i.children && i.children.length > 0 && (a.shift(4), l += a.move(
      (t ? `
` : " ") + s.indentLines(
        s.containerFlow(i, a.current()),
        t ? ep : lw
      )
    )), c(), l;
  }
}
function lw(e, t, n) {
  return t === 0 ? e : ep(e, t, n);
}
function ep(e, t, n) {
  return (n ? "" : "    ") + e;
}
const cw = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
sl.attention = pw;
sl.peek = mw;
function uw() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: fw },
    exit: { strikethrough: hw }
  };
}
function dw() {
  return {
    handlers: { delete: sl },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: cw
      }
    ]
  };
}
function fw(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function hw(e) {
  this.exit(e);
}
function sl(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function pw() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function mw() {
  return "~";
}
function gw(e) {
  return e.length;
}
function yw(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || gw, s = [], o = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const y = [], x = [];
    let b = -1;
    for (e[u].length > c && (c = e[u].length); ++b < e[u].length; ) {
      const v = xw(e[u][b]);
      if (n.alignDelimiters !== !1) {
        const w = r(v);
        x[b] = w, (l[b] === void 0 || w > l[b]) && (l[b] = w);
      }
      y.push(v);
    }
    o[u] = y, a[u] = x;
  }
  let d = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++d < c; )
      s[d] = wu(i[d]);
  else {
    const y = wu(i);
    for (; ++d < c; )
      s[d] = y;
  }
  d = -1;
  const f = [], p = [];
  for (; ++d < c; ) {
    const y = s[d];
    let x = "", b = "";
    y === 99 ? (x = ":", b = ":") : y === 108 ? x = ":" : y === 114 && (b = ":");
    let v = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - x.length - b.length
    );
    const w = x + "-".repeat(v) + b;
    n.alignDelimiters !== !1 && (v = x.length + v + b.length, v > l[d] && (l[d] = v), p[d] = v), f[d] = w;
  }
  o.splice(1, 0, f), a.splice(1, 0, p), u = -1;
  const m = [];
  for (; ++u < o.length; ) {
    const y = o[u], x = a[u], b = n.fillRows === !1 ? Math.max(1, o[u === 1 ? 0 : u].length) : c;
    d = -1;
    const v = [];
    for (; ++d < b; ) {
      const w = y[d] || "";
      let M = "", A = "";
      if (n.alignDelimiters !== !1) {
        const P = l[d] - (x[d] || 0), N = s[d];
        if (N === 114)
          M = " ".repeat(P);
        else if (N === 99) {
          const E = P / 2;
          P % 2 ? (M = " ".repeat(E + 0.5), A = " ".repeat(E - 0.5)) : (M = " ".repeat(E), A = M);
        } else
          A = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !d && v.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && w === "") && (n.delimiterStart !== !1 || d) && v.push(" "), n.alignDelimiters !== !1 && v.push(M), v.push(w), n.alignDelimiters !== !1 && v.push(A), n.padding !== !1 && v.push(" "), (n.delimiterEnd !== !1 || d !== b - 1) && v.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? v.join("").replace(/ +$/, "") : v.join("")
    );
  }
  return m.join(`
`);
}
function xw(e) {
  return e == null ? "" : String(e);
}
function wu(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function bw(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    ww
  );
  return r(), o;
}
function ww(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function vw(e, t) {
  return vu(e, t.inConstruct, !0) && !vu(e, t.notInConstruct, !1);
}
function vu(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function ku(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && vw(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function kw(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function Mw(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function Sw(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function Tw(e, t, n, i) {
  const r = Sw(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (Mw(e, n)) {
    const d = n.enter("codeIndented"), f = n.indentLines(s, Aw);
    return d(), f;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(kw(s, r) + 1, 3)), c = n.enter("codeFenced");
  let u = a.move(l);
  if (e.lang) {
    const d = n.enter(`codeFencedLang${o}`);
    u += a.move(
      n.safe(e.lang, {
        before: u,
        after: " ",
        encode: ["`"],
        ...a.current()
      })
    ), d();
  }
  if (e.lang && e.meta) {
    const d = n.enter(`codeFencedMeta${o}`);
    u += a.move(" "), u += a.move(
      n.safe(e.meta, {
        before: u,
        after: `
`,
        encode: ["`"],
        ...a.current()
      })
    ), d();
  }
  return u += a.move(`
`), s && (u += a.move(s + `
`)), u += a.move(l), c(), u;
}
function Aw(e, t, n) {
  return (n ? "" : "    ") + e;
}
function al(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Cw(e, t, n, i) {
  const r = al(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function Nw(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function Ii(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Qr(e) {
  if (e === null || Ze(e) || kn(e))
    return 1;
  if (fo(e))
    return 2;
}
function Jr(e, t, n) {
  const i = Qr(e), r = Qr(t);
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
tp.peek = Pw;
function tp(e, t, n, i) {
  const r = Nw(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Jr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Ii(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Jr(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + Ii(d));
  const p = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function Pw(e, t, n) {
  return n.options.emphasis || "*";
}
function np(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), Zh(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const Ew = {};
function ll(e, t) {
  const n = Ew, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return ip(e, i, r);
}
function ip(e, t, n) {
  if (Dw(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Mu(e.children, t, n);
  }
  return Array.isArray(e) ? Mu(e, t, n) : "";
}
function Mu(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = ip(e[r], t, n);
  return i.join("");
}
function Dw(e) {
  return !!(e && typeof e == "object");
}
function Lw(e, t) {
  let n = !1;
  return np(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Si;
  }), !!((!e.depth || e.depth < 3) && ll(e) && (t.options.setext || n));
}
function Rw(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (Lw(e, n)) {
    const u = n.enter("headingSetext"), d = n.enter("phrasing"), f = n.containerPhrasing(e, {
      ...s.current(),
      before: `
`,
      after: `
`
    });
    return d(), u(), f + `
` + (r === 1 ? "=" : "-").repeat(
      // The whole size…
      f.length - // Minus the position of the character after the last EOL (or
      // 0 if there is none)…
      (Math.max(f.lastIndexOf("\r"), f.lastIndexOf(`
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
  return /^[\t ]/.test(c) && (c = Ii(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
rp.peek = Vw;
function rp(e) {
  return e.value || "";
}
function Vw() {
  return "<";
}
op.peek = Iw;
function op(e, t, n, i) {
  const r = al(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function Iw() {
  return "!";
}
sp.peek = Fw;
function sp(e, t, n, i) {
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
  const u = n.stack;
  n.stack = [], o = n.enter("reference");
  const d = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return o(), n.stack = u, s(), r === "full" || !c || c !== d ? l += a.move(d + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function Fw() {
  return "!";
}
ap.peek = Ow;
function ap(e, t, n) {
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
function Ow() {
  return "`";
}
function lp(e, t) {
  const n = ll(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
cp.peek = Bw;
function cp(e, t, n, i) {
  const r = al(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (lp(e, n)) {
    const u = n.stack;
    n.stack = [], a = n.enter("autolink");
    let d = o.move("<");
    return d += o.move(
      n.containerPhrasing(e, {
        before: d,
        after: ">",
        ...o.current()
      })
    ), d += o.move(">"), a(), n.stack = u, d;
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
function Bw(e, t, n) {
  return lp(e, n) ? "<" : "[";
}
up.peek = zw;
function up(e, t, n, i) {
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
  const u = n.stack;
  n.stack = [], o = n.enter("reference");
  const d = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return o(), n.stack = u, s(), r === "full" || !c || c !== d ? l += a.move(d + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function zw() {
  return "[";
}
function cl(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function $w(e) {
  const t = cl(e), n = e.options.bulletOther;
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
function jw(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function dp(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Ww(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? jw(n) : cl(n);
  const a = e.ordered ? o === "." ? ")" : "." : $w(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), dp(n) === o && u
    ) {
      let d = -1;
      for (; ++d < e.children.length; ) {
        const f = e.children[d];
        if (f && f.type === "listItem" && f.children && f.children[0] && f.children[0].type === "thematicBreak") {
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
function _w(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function Uw(e, t, n, i) {
  const r = _w(n);
  let s = n.bulletCurrent || cl(n);
  t && t.type === "list" && t.ordered && (s = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + s);
  let o = s.length + 1;
  (r === "tab" || r === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (o = Math.ceil(o / 4) * 4);
  const a = n.createTracker(i);
  a.move(s + " ".repeat(o - s.length)), a.shift(o);
  const l = n.enter("listItem"), c = n.indentLines(
    n.containerFlow(e, a.current()),
    u
  );
  return l(), c;
  function u(d, f, p) {
    return f ? (p ? "" : " ".repeat(o)) + d : (p ? s : s + " ".repeat(o - s.length)) + d;
  }
}
function Hw(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const Gw = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  po([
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
function qw(e, t, n, i) {
  return (e.children.some(function(o) {
    return Gw(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Kw(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
fp.peek = Yw;
function fp(e, t, n, i) {
  const r = Kw(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Jr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Ii(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Jr(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + Ii(d));
  const p = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function Yw(e, t, n) {
  return n.options.strong || "*";
}
function Xw(e, t, n, i) {
  return n.safe(e.value, i);
}
function Zw(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Qw(e, t, n) {
  const i = (dp(n) + (n.options.ruleSpaces ? " " : "")).repeat(Zw(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Ws = {
  blockquote: bw,
  break: ku,
  code: Tw,
  definition: Cw,
  emphasis: tp,
  hardBreak: ku,
  heading: Rw,
  html: rp,
  image: op,
  imageReference: sp,
  inlineCode: ap,
  link: cp,
  linkReference: up,
  list: Ww,
  listItem: Uw,
  paragraph: Hw,
  root: qw,
  strong: fp,
  text: Xw,
  thematicBreak: Qw
};
function Jw() {
  return {
    enter: {
      table: ev,
      tableData: Su,
      tableHeader: Su,
      tableRow: nv
    },
    exit: {
      codeText: iv,
      table: tv,
      tableData: Ho,
      tableHeader: Ho,
      tableRow: Ho
    }
  };
}
function ev(e) {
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
function tv(e) {
  this.exit(e), this.data.inTable = void 0;
}
function nv(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Ho(e) {
  this.exit(e);
}
function Su(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function iv(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, rv));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function rv(e, t) {
  return t === "|" ? t : e;
}
function ov(e) {
  const t = e || {}, {
    tableCellPadding: n,
    tablePipeAlign: i,
    stringLength: r
  } = t, s = n ? " " : "|";
  return {
    handlers: {
      inlineCode: f,
      table: o,
      tableCell: l,
      tableRow: a
    },
    join: [sv],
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
  function o(p, m, y, x) {
    const b = u(p, y, x), v = b[0];
    if (v) {
      let w = p.align ? p.align.length : 0, M = -1;
      if (!w)
        for (; ++M < b.length; )
          b[M].length > w && (w = b[M].length);
      for (; v.length < w; ) v.push("");
    }
    return c(b, p.align);
  }
  function a(p, m, y, x) {
    const b = d(p, y, x), v = c([b]);
    return v.slice(0, v.indexOf(`
`));
  }
  function l(p, m, y, x) {
    const b = y.enter("tableCell"), v = y.enter("phrasing"), w = y.containerPhrasing(p, {
      ...x,
      before: s,
      after: s
    });
    return v(), b(), w;
  }
  function c(p, m) {
    return yw(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function u(p, m, y) {
    const { children: x } = p;
    let b = -1;
    const v = [], w = m.enter("table");
    for (; ++b < x.length; )
      v[b] = d(x[b], m, y);
    return w(), v;
  }
  function d(p, m, y) {
    const { children: x } = p;
    let b = -1;
    const v = [], w = m.enter("tableRow");
    for (; ++b < x.length; )
      v[b] = l(x[b], p, m, y);
    return w(), v;
  }
  function f(p, m, y) {
    const x = Ws.inlineCode(p, m, y);
    if (!y.stack.includes("tableCell")) return x;
    const b = [];
    let v = 0, w = x.indexOf("|");
    for (; w !== -1; ) {
      let M = w;
      for (; M > v && x.charCodeAt(M - 1) === 92; )
        M--;
      b.push(x.slice(v, w)), (w - M) % 2 === 0 && b.push("\\"), v = w, w = x.indexOf("|", w + 1);
    }
    return b.push(x.slice(v)), b.join("");
  }
}
function sv(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && av(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function av(e, t) {
  let n = !1;
  return np(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Si;
  }), !!((!e.depth || e.depth < 3) && ll(e) && (t.options.setext || n));
}
function lv() {
  return {
    exit: {
      taskListCheckValueChecked: Tu,
      taskListCheckValueUnchecked: Tu,
      paragraph: uv
    }
  };
}
function cv() {
  return {
    handlers: { paragraph: dv },
    join: [fv]
  };
}
function Tu(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function uv(e) {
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
function dv(e, t, n, i) {
  if (!t || t.type !== "listItem" || hp(t) !== e)
    return Ws.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = Ws.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function fv(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = hp(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function hp(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function hv() {
  return [
    z2(),
    sw(),
    uw(),
    Jw(),
    lv()
  ];
}
function pv(e) {
  return {
    extensions: [
      $2(),
      aw(e),
      dw(),
      ov(e),
      cv()
    ]
  };
}
function Lr(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const Au = {}.hasOwnProperty;
function mv(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    gv(t, e[n]);
  return t;
}
function gv(e, t) {
  let n;
  for (n in t) {
    const r = (Au.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        Au.call(r, o) || (r[o] = []);
        const a = s[o];
        yv(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function yv(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Lr(e, 0, 0, i);
}
const xv = {
  tokenize: Sv,
  partial: !0
}, pp = {
  tokenize: Tv,
  partial: !0
}, mp = {
  tokenize: Av,
  partial: !0
}, gp = {
  tokenize: Cv,
  partial: !0
}, bv = {
  tokenize: Nv,
  partial: !0
}, yp = {
  name: "wwwAutolink",
  tokenize: kv,
  previous: bp
}, xp = {
  name: "protocolAutolink",
  tokenize: Mv,
  previous: wp
}, Vt = {
  name: "emailAutolink",
  tokenize: vv,
  previous: vp
}, vt = {};
function wv() {
  return {
    text: vt
  };
}
let sn = 48;
for (; sn < 123; )
  vt[sn] = Vt, sn++, sn === 58 ? sn = 65 : sn === 91 && (sn = 97);
vt[43] = Vt;
vt[45] = Vt;
vt[46] = Vt;
vt[95] = Vt;
vt[72] = [Vt, xp];
vt[104] = [Vt, xp];
vt[87] = [Vt, yp];
vt[119] = [Vt, yp];
function vv(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !_s(d) || !vp.call(i, i.previous) || ul(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return _s(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(bv, u, c)(d) : d === 45 || d === 95 || ol(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && Vi(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function kv(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !bp.call(i, i.previous) || ul(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(xv, e.attempt(pp, e.attempt(mp, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function Mv(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(d) {
    return (d === 72 || d === 104) && wp.call(i, i.previous) && !ul(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (Vi(d) && r.length < 5)
      return r += String.fromCodePoint(d), e.consume(d), a;
    if (d === 58) {
      const f = r.toLowerCase();
      if (f === "http" || f === "https")
        return e.consume(d), l;
    }
    return n(d);
  }
  function l(d) {
    return d === 47 ? (e.consume(d), s ? c : (s = !0, l)) : n(d);
  }
  function c(d) {
    return d === null || C2(d) || Ze(d) || kn(d) || fo(d) ? n(d) : e.attempt(pp, e.attempt(mp, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function Sv(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function Tv(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(gp, l, a)(c) : c === null || Ze(c) || kn(c) || c !== 45 && fo(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function Av(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(gp, t, s)(o) : o === null || Ze(o) || kn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function Cv(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Ze(a) || kn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Ze(a) || kn(a) ? t(a) : i(a);
  }
  function s(a) {
    return Vi(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : Vi(a) ? (e.consume(a), o) : n(a);
  }
}
function Nv(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return ol(s) ? n(s) : t(s);
  }
}
function bp(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Ze(e);
}
function wp(e) {
  return !Vi(e);
}
function vp(e) {
  return !(e === 47 || _s(e));
}
function _s(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || ol(e);
}
function ul(e) {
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
function Pv(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function Tt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return St(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return St(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Ev = {
  partial: !0,
  tokenize: Dv
};
function Dv(e, t, n) {
  return i;
  function i(s) {
    return St(s) ? Tt(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || Hn(s) ? t(s) : n(s);
  }
}
const Lv = {
  tokenize: $v,
  partial: !0
};
function Rv() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Ov,
        continuation: {
          tokenize: Bv
        },
        exit: zv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Fv
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Vv,
        resolveTo: Iv
      }
    }
  };
}
function Vv(e, t, n) {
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
    const c = Yi(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Iv(e, t) {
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
function Fv(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let s = 0, o;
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
      s > 999 || // Closing brace with nothing.
      d === 93 && !o || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      d === null || d === 91 || Ze(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const f = e.exit("gfmFootnoteCallString");
      return r.includes(Yi(i.sliceSerialize(f))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return Ze(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), s++, c) : c(d);
  }
}
function Ov(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let s, o = 0, a;
  return l;
  function l(m) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), c;
  }
  function c(m) {
    return m === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", u) : n(m);
  }
  function u(m) {
    if (
      // Too long.
      o > 999 || // Closing brace with nothing.
      m === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      m === null || m === 91 || Ze(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const y = e.exit("gfmFootnoteDefinitionLabelString");
      return s = Yi(i.sliceSerialize(y)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
    }
    return Ze(m) || (a = !0), o++, e.consume(m), m === 92 ? d : u;
  }
  function d(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), o++, u) : u(m);
  }
  function f(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(s) || r.push(s), Tt(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function Bv(e, t, n) {
  return e.check(Ev, t, e.attempt(Lv, t, n));
}
function zv(e) {
  e.exit("gfmFootnoteDefinition");
}
function $v(e, t, n) {
  const i = this;
  return Tt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function jv(e) {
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
            const u = {
              type: "strikethrough",
              start: Object.assign({}, o[c][1].start),
              end: Object.assign({}, o[l][1].end)
            }, d = {
              type: "strikethroughText",
              start: Object.assign({}, o[c][1].end),
              end: Object.assign({}, o[l][1].start)
            }, f = [["enter", u, a], ["enter", o[c][1], a], ["exit", o[c][1], a], ["enter", d, a]], p = a.parser.constructs.insideSpan.null;
            p && Lr(f, f.length, 0, Pv(p, o.slice(c + 1, l), a)), Lr(f, f.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), Lr(o, c - 1, l - c + 3, f), l = c + f.length - 2;
            break;
          }
      }
    for (l = -1; ++l < o.length; )
      o[l][1].type === "strikethroughSequenceTemporary" && (o[l][1].type = "data");
    return o;
  }
  function s(o, a, l) {
    const c = this.previous, u = this.events;
    let d = 0;
    return f;
    function f(m) {
      return c === 126 && u[u.length - 1][1].type !== "characterEscape" ? l(m) : (o.enter("strikethroughSequenceTemporary"), p(m));
    }
    function p(m) {
      const y = Qr(c);
      if (m === 126)
        return d > 1 ? l(m) : (o.consume(m), d++, p);
      if (d < 2 && !n) return l(m);
      const x = o.exit("strikethroughSequenceTemporary"), b = Qr(m);
      return x._open = !b || b === 2 && !!y, x._close = !y || y === 2 && !!b, a(m);
    }
  }
}
class Wv {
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
    _v(this, t, n, i);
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
function _v(e, t, n, i) {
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
function Uv(e, t) {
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
function Hv() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: Gv,
        resolveAll: qv
      }
    }
  };
}
function Gv(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(S) {
    let V = i.events.length - 1;
    for (; V > -1; ) {
      const {
        type: se
      } = i.events[V][1];
      if (se === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      se === "linePrefix")
        V--;
      else
        break;
    }
    const z = V > -1 ? i.events[V][1].type : null, W = z === "tableHead" || z === "tableRow" ? P : l;
    return W === P && i.parser.lazy[i.now().line] ? n(S) : W(S);
  }
  function l(S) {
    return e.enter("tableHead"), e.enter("tableRow"), c(S);
  }
  function c(S) {
    return S === 124 || (o = !0, s += 1), u(S);
  }
  function u(S) {
    return S === null ? n(S) : Hn(S) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(S), e.exit("lineEnding"), p) : n(S) : St(S) ? Tt(e, u, "whitespace")(S) : (s += 1, o && (o = !1, r += 1), S === 124 ? (e.enter("tableCellDivider"), e.consume(S), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(S)));
  }
  function d(S) {
    return S === null || S === 124 || Ze(S) ? (e.exit("data"), u(S)) : (e.consume(S), S === 92 ? f : d);
  }
  function f(S) {
    return S === 92 || S === 124 ? (e.consume(S), d) : d(S);
  }
  function p(S) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(S) : (e.enter("tableDelimiterRow"), o = !1, St(S) ? Tt(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(S) : m(S));
  }
  function m(S) {
    return S === 45 || S === 58 ? x(S) : S === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(S), e.exit("tableCellDivider"), y) : A(S);
  }
  function y(S) {
    return St(S) ? Tt(e, x, "whitespace")(S) : x(S);
  }
  function x(S) {
    return S === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(S), e.exit("tableDelimiterMarker"), b) : S === 45 ? (s += 1, b(S)) : S === null || Hn(S) ? M(S) : A(S);
  }
  function b(S) {
    return S === 45 ? (e.enter("tableDelimiterFiller"), v(S)) : A(S);
  }
  function v(S) {
    return S === 45 ? (e.consume(S), v) : S === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(S), e.exit("tableDelimiterMarker"), w) : (e.exit("tableDelimiterFiller"), w(S));
  }
  function w(S) {
    return St(S) ? Tt(e, M, "whitespace")(S) : M(S);
  }
  function M(S) {
    return S === 124 ? m(S) : S === null || Hn(S) ? !o || r !== s ? A(S) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(S)) : A(S);
  }
  function A(S) {
    return n(S);
  }
  function P(S) {
    return e.enter("tableRow"), N(S);
  }
  function N(S) {
    return S === 124 ? (e.enter("tableCellDivider"), e.consume(S), e.exit("tableCellDivider"), N) : S === null || Hn(S) ? (e.exit("tableRow"), t(S)) : St(S) ? Tt(e, N, "whitespace")(S) : (e.enter("data"), E(S));
  }
  function E(S) {
    return S === null || S === 124 || Ze(S) ? (e.exit("data"), N(S)) : (e.consume(S), S === 92 ? T : E);
  }
  function T(S) {
    return S === 92 || S === 124 ? (e.consume(S), E) : E(S);
  }
}
function qv(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const f = new Wv();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (Cu(f, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, d = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", u, t]])), r = m.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], d = pr(f, t, s, r, void 0, d), s = [0, 0, 0, 0]), o[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], d = pr(f, t, s, r, void 0, d)), s = o, o = [s[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], d = pr(f, t, s, r, n, d)) : o[1] !== 0 && (d = pr(f, t, o, r, n, d)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && Cu(f, t, l, c, u), f.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = Uv(t.events, n));
  }
  return e;
}
function pr(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, On(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = On(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = On(t.events, n[2]), u = On(t.events, n[3]), d = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, u)
    };
    if (e.add(n[2], 0, [["enter", d, t]]), i !== 2) {
      const f = t.events[n[2]], p = t.events[n[3]];
      if (f[1].end = Object.assign({}, p[1].end), f[1].type = "chunkText", f[1].contentType = "text", n[3] > n[2] + 1) {
        const m = n[2] + 1, y = n[3] - n[2] - 1;
        e.add(m, y, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", d, t]]);
  }
  return r !== void 0 && (s.end = Object.assign({}, On(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function Cu(e, t, n, i, r) {
  const s = [], o = On(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function On(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Kv = {
  name: "tasklistCheck",
  tokenize: Xv
};
function Yv() {
  return {
    text: {
      91: Kv
    }
  };
}
function Xv(e, t, n) {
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
    return Ze(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Hn(l) ? t(l) : St(l) ? e.check({
      tokenize: Zv
    }, t, n)(l) : n(l);
  }
}
function Zv(e, t, n) {
  return Tt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Qv(e) {
  return mv([
    wv(),
    Rv(),
    jv(e),
    Hv(),
    Yv()
  ]);
}
const Jv = {};
function e5(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Jv, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Qv(n)), s.push(hv()), o.push(pv(n));
}
const t5 = ["img"], n5 = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ h("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ h("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ h("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ h("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ h("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ h("code", { className: K("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ h("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ h("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ h("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ h("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ h("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, i5 = [e5];
function m6({ content: e, streaming: t = !1 }) {
  const n = ht(
    () => /* @__PURE__ */ h(
      _m,
      {
        skipHtml: !0,
        remarkPlugins: i5,
        disallowedElements: t5,
        components: n5,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ h("div", { className: K(t && "md-streaming"), children: n });
}
const r5 = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function o5(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function s5({ children: e }) {
  return /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function g6({ spec: e }) {
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ h("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ k("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ h(ee, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ k("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ h("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ k("div", { children: [
          /* @__PURE__ */ k("dt", { className: "sr-only", children: [
            Qe(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ h("dd", { children: /* @__PURE__ */ k("details", { className: "group", children: [
            /* @__PURE__ */ k("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 break-words", children: Qe(t.name) }),
              /* @__PURE__ */ k("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ k("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ h(ee, { name: "chevron-down" }) })
              ] })
            ] }),
            /* @__PURE__ */ k("figure", { className: "flex flex-col gap-1.5 py-1", children: [
              n.preview && /* @__PURE__ */ h(
                "img",
                {
                  className: "max-h-40 w-full rounded-control border border-line-soft bg-white object-contain",
                  src: `data:image/jpeg;base64,${n.preview}`,
                  alt: `Drawing detail on page ${n.page}, ${n.leader} leader`
                }
              ),
              /* @__PURE__ */ k("figcaption", { className: "text-xs leading-4 text-ink-soft", children: [
                Qe(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = o5(t);
        return /* @__PURE__ */ k(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ h("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Qe(t.name) }),
              /* @__PURE__ */ k("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ h("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: r5[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ h(s5, { children: "Done when" }),
        /* @__PURE__ */ h("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ h("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null
    ] })
  ] });
}
function a5(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function y6({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((u) => t.includes(u)) : o, l = a5(e), c = e.provisional && n;
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ k("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ h(ee, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ k("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Qe(e.name) }),
        l ? /* @__PURE__ */ k("span", { className: "mono-value text-muted line-through", children: [
          e.previous_value_mm,
          " mm"
        ] }) : null,
        /* @__PURE__ */ k("span", { className: "mono-value text-ink", children: [
          e.value_mm,
          " mm"
        ] })
      ] }),
      /* @__PURE__ */ h("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      c || i ? /* @__PURE__ */ k("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
        c ? /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            onClick: () => n(e.name),
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft",
            children: "Accept"
          }
        ) : null,
        i ? /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            onClick: () => i(e.name),
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent border border-line px-2 py-1 text-ink-soft transition-colors hover:bg-raised",
            children: "Edit"
          }
        ) : null
      ] }) : null,
      a.length > 0 ? /* @__PURE__ */ k("div", { className: "mt-1 flex items-center gap-2 rounded-[6px] bg-warn-wash px-2.5 py-1.5", children: [
        /* @__PURE__ */ h("span", { className: "size-1.5 shrink-0 rounded-full bg-warn" }),
        /* @__PURE__ */ h("span", { className: "text-caption min-w-0 flex-1 truncate text-warn", children: a.length === 1 ? `${a[0]} is stale` : `${a.length} parts stale · ${a.join(", ")}` }),
        r ? /* @__PURE__ */ h(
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
function x6(e) {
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
function b6({ designs: e, onChoose: t }) {
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ h("div", { className: "chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ h("span", { className: "text-label text-ink", children: t ? "Choose a design" : "Two designs" }) }),
    /* @__PURE__ */ h("div", { className: "grid grid-cols-2 divide-x divide-line-soft", children: e.map((n, i) => /* @__PURE__ */ k("div", { className: "flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3", children: [
      /* @__PURE__ */ h(
        "img",
        {
          src: `data:image/png;base64,${n.picture}`,
          alt: n.method,
          className: "aspect-[4/3] w-full rounded-control bg-raised object-contain"
        }
      ),
      /* @__PURE__ */ k("span", { className: "text-xs leading-4 text-ink", children: [
        i + 1,
        ". ",
        n.method
      ] }),
      /* @__PURE__ */ h("p", { className: "flex-1 text-xs leading-4 text-muted", children: n.tradeoff }),
      t ? /* @__PURE__ */ h(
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
const l5 = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, c5 = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, be = oa(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ k(
    "button",
    {
      ref: c,
      type: a,
      className: K(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        l5[t],
        t !== "accent" && "disabled:opacity-50",
        c5[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ h(ee, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ h(ee, { name: r }) : null
      ]
    }
  );
});
function go({
  icon: e,
  label: t,
  active: n = !1,
  className: i,
  ...r
}) {
  return /* @__PURE__ */ k(
    "button",
    {
      type: "button",
      "aria-label": t,
      title: t,
      className: K(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ h(ee, { name: e }),
        /* @__PURE__ */ h("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const u5 = oe.out;
function Us({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  tall: s = !1,
  className: o
}) {
  const a = st(), l = ge(), c = I([]), [u, d] = F(null), f = e.findIndex((b) => b.value === n), p = f < 0 && n ? 0 : f, m = u ?? Math.max(p, 0), y = (b) => {
    const v = (b + e.length) % e.length;
    c.current[v]?.focus();
  }, x = (b) => {
    b !== n && (Zn("toggle"), i(b));
  };
  return /* @__PURE__ */ h(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (b) => {
        b.currentTarget.contains(b.relatedTarget) || d(null);
      },
      className: K(
        "chrome grid grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r ? "auto-cols-auto" : "auto-cols-fr",
        o
      ),
      children: e.map((b, v) => /* @__PURE__ */ k(
        "button",
        {
          ref: (w) => {
            c.current[v] = w;
          },
          type: "button",
          role: "radio",
          "aria-checked": v === p,
          tabIndex: v === m ? 0 : -1,
          onFocus: () => d(v),
          onClick: () => x(b.value),
          onKeyDown: (w) => {
            if (w.key === "ArrowRight" || w.key === "ArrowDown") y(v + 1);
            else if (w.key === "ArrowLeft" || w.key === "ArrowUp") y(v - 1);
            else if (w.key === "Home") y(0);
            else if (w.key === "End") y(e.length - 1);
            else if (w.key === "Enter" || w.key === " ") x(b.value);
            else return;
            w.preventDefault();
          },
          className: K(
            "text-label relative flex items-center justify-center rounded-[3px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            s ? "h-[30px]" : "h-6",
            s ? "px-[11px]" : r ? "px-2" : "px-2.5",
            v === p ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            v === p ? /* @__PURE__ */ h(
              q.span,
              {
                layoutId: a,
                "aria-hidden": !0,
                transition: { duration: l ? 0 : Q.settle, ease: u5 },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ h("span", { className: "relative", children: b.label })
          ]
        },
        b.value
      ))
    }
  );
}
const d5 = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], f5 = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function w6(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function v6({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, s] = F(""), [o, a] = F(null), [l, c] = F(""), [u, d] = F(null), [f, p] = F(null), m = e.filter((P) => P.state !== "open"), y = e.find((P) => P.state === "open"), [x, b] = F(y?.id);
  if (y && x !== y.id && (b(y.id), s(""), d(null)), !y) return null;
  const v = o ?? y.unit, w = f === y.id || !!i, M = async (P) => {
    if (!(!t || w)) {
      p(y.id), d(null);
      try {
        await t(y, P);
      } catch (N) {
        d(N instanceof Error ? N.message : String(N));
      } finally {
        p(null);
      }
    }
  }, A = (P) => {
    P.preventDefault(), r.trim() && M({ size: r.trim(), unit: v, how: l || void 0 });
  };
  return /* @__PURE__ */ k("section", { "aria-label": `Size needed: ${Qe(y.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ h("dl", { className: "flex flex-col gap-1.5", children: m.map((P) => /* @__PURE__ */ k("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ h("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Qe(P.name) }),
      /* @__PURE__ */ k("dd", { className: "mono-value text-ink", children: [
        P.state === "guessed" ? "~" : "",
        P.value_mm,
        " mm"
      ] })
    ] }, P.id)) }) : null,
    /* @__PURE__ */ k("form", { onSubmit: A, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ h("span", { className: "text-label truncate text-ink", children: Qe(y.name) }),
        /* @__PURE__ */ k("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ k("span", { className: "text-caption text-muted", children: [
            m.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${Qe(y.name)}`,
              disabled: w,
              onClick: () => {
                M({ skip: !0 });
              },
              className: "text-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ k("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ k("div", { className: "flex flex-col gap-[3px]", children: [
          y.diagram ? /* @__PURE__ */ h("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${y.diagram}`, alt: `Where to measure ${Qe(y.name)}` }) : null,
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: y.measure }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: y.why })
        ] }),
        t ? /* @__PURE__ */ k(Y, { children: [
          /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ k("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ h(
                "input",
                {
                  "aria-label": `${Qe(y.name)} in ${v === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": u ? !0 : void 0,
                  "aria-describedby": u ? `${y.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: v === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (P) => {
                    s(P.target.value), d(null);
                  },
                  className: K(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    u ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ h(Us, { label: "Unit", options: d5, value: v, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            u ? /* @__PURE__ */ h("p", { id: `${y.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: u }) : null
          ] }),
          /* @__PURE__ */ h(Us, { label: "Measured with", options: f5, value: l, onValueChange: c }),
          /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ h(be, { type: "submit", variant: "accent", size: "md", disabled: w || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ k("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ k(be, { className: "grow whitespace-nowrap", disabled: w, onClick: () => {
                M({ guess: !0 });
              }, children: [
                "I don't know, use ",
                y.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ h(be, { className: "grow whitespace-nowrap", disabled: w, onClick: () => n(y), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, y.id)
  ] });
}
const k6 = "3D printer";
function M6(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const Go = 120, h5 = 0.35, p5 = 0.25, m5 = 0.1, g5 = 0.5;
function Nu(e, [t, n, i]) {
  const r = Math.hypot(t, n), s = Math.hypot(r, i), o = new Float64Array(e.length);
  for (let a = 0; a < o.length; a += 3) {
    const l = (e[a] * t + e[a + 1] * n) / r;
    o[a] = (e[a + 1] * t - e[a] * n) / r, o[a + 1] = (e[a + 2] * r - l * i) / s, o[a + 2] = (l * r + e[a + 2] * i) / s;
  }
  return o;
}
const Pu = (e, t) => (e[t + 3] - e[t]) * (e[t + 7] - e[t + 1]) - (e[t + 6] - e[t]) * (e[t + 4] - e[t + 1]);
function Eu(e, t, n) {
  const i = Nu(e, n), r = Nu(t, n), s = [], o = [];
  let a = 0;
  for (let c = 0; c < i.length; c += 9) {
    const u = Pu(i, c);
    u <= 0 || (s.push(c), o.push(a += u));
  }
  if (!s.length || !r.length) return 1;
  let l = 0;
  for (let c = 0, u = 0; c < Go; c++) {
    for (; u < s.length - 1 && o[u] < (c + 0.5) / Go * a; ) u++;
    let d = c * 0.618034 % 1, f = c * 0.754878 % 1;
    d + f > 1 && ([d, f] = [1 - d, 1 - f]);
    const p = s[u], m = (v) => i[p + v] + d * (i[p + 3 + v] - i[p + v]) + f * (i[p + 6 + v] - i[p + v]), [y, x, b] = [m(0), m(1), m(2) + g5];
    for (let v = 0; v < r.length; v += 9) {
      const w = Pu(r, v);
      if (Math.abs(w) < 1e-9) continue;
      const M = y - r[v], A = x - r[v + 1], P = (M * (r[v + 7] - r[v + 1]) - (r[v + 6] - r[v]) * A) / w, N = ((r[v + 3] - r[v]) * A - M * (r[v + 4] - r[v + 1])) / w;
      if (!(P < 0 || N < 0 || P + N > 1) && !(r[v + 2] + P * (r[v + 5] - r[v + 2]) + N * (r[v + 8] - r[v + 2]) <= b)) {
        l++;
        break;
      }
    }
  }
  return 1 - l / Go;
}
function y5(e, t, n) {
  const i = Eu(e, t, n);
  if (i >= h5) return n;
  const [r, s, o] = n, a = [n, [-r, s, o], [-r, -s, o], [r, -s, o]], l = [i, ...a.slice(1).map((u) => Eu(e, t, u))], c = Math.max(...l);
  return c < i + p5 ? n : a[l.findIndex((u) => u >= c - m5)];
}
const qo = 1e4, Du = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), Lu = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function x5(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(mn.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = Du(n.count);
  for (let A = 0; A < n.count; A++) {
    const P = a[A] = Math.round(n.getX(A) * qo), N = l[A] = Math.round(n.getY(A) * qo), E = c[A] = Math.round(n.getZ(A) * qo);
    let T = Lu(P, N, E) & u.length - 1;
    for (; u[T] >= 0; T = T + 1 & u.length - 1) {
      const S = u[T];
      if (a[S] === P && l[S] === N && c[S] === E) break;
    }
    u[T] < 0 && (u[T] = A), o[A] = u[T];
  }
  const d = Du(r), f = new Int32Array(r), p = new Int32Array(r), m = new Float64Array(r * 3), y = new Uint8Array(r);
  let x = 0;
  const b = (A, P) => {
    let N = Lu(o[A], o[P], 0) & d.length - 1;
    for (; d[N] >= 0; N = N + 1 & d.length - 1) {
      const E = d[N];
      if (o[f[E]] === o[A] && o[p[E]] === o[P]) break;
    }
    return N;
  }, v = [], w = (A, P) => v.push(n.getX(A), n.getY(A), n.getZ(A), n.getX(P), n.getY(P), n.getZ(P)), M = [0, 0, 0];
  for (let A = 0; A + 2 < r; A += 3) {
    for (let G = 0; G < 3; G++) M[G] = i ? i.getX(A + G) : A + G;
    const [P, N, E] = M;
    if (o[P] === o[N] || o[N] === o[E] || o[E] === o[P]) continue;
    const [T, S, V] = [n.getX(E) - n.getX(N), n.getY(E) - n.getY(N), n.getZ(E) - n.getZ(N)], [z, W, se] = [n.getX(P) - n.getX(N), n.getY(P) - n.getY(N), n.getZ(P) - n.getZ(N)];
    let [B, J, H] = [S * se - V * W, V * z - T * se, T * W - S * z];
    const U = Math.sqrt(B * B + J * J + H * H);
    U > 0 && ([B, J, H] = [B / U, J / U, H / U]);
    for (let G = 0; G < 3; G++) {
      const [Ne, Re] = [M[G], M[(G + 1) % 3]], Pe = d[b(Re, Ne)];
      if (Pe >= 0 && y[Pe]) {
        B * m[Pe * 3] + J * m[Pe * 3 + 1] + H * m[Pe * 3 + 2] <= s && w(Ne, Re), y[Pe] = 0;
        continue;
      }
      const It = b(Ne, Re);
      d[It] >= 0 || (d[It] = x, f[x] = Ne, p[x] = Re, m.set([B, J, H], x * 3), y[x++] = 1);
    }
  }
  for (let A = 0; A < x; A++) y[A] && w(f[A], p[A]);
  return new Float32Array(v);
}
const Fi = 256, b5 = Fi * 8, Ru = /* @__PURE__ */ new WeakMap();
function w5(e) {
  const t = Ru.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (Fi * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + Fi * 3, i.count); o < c; o++) {
      const u = i.getX(o);
      for (let d = 0; d < 3; d++) {
        const f = n.getComponent(u, d);
        f < a[d] && (a[d] = f), f > l[d] && (l[d] = f);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return Ru.set(e, r), r;
}
function Vu(e, t, { origin: n, direction: i }) {
  let [r, s] = [0, 1 / 0];
  for (let o = 0; o < 3; o++) {
    const a = n.getComponent(o), l = i.getComponent(o);
    if (l === 0) {
      if (a < e[t + o] || a > e[t + 3 + o]) return !1;
      continue;
    }
    const [c, u] = [(e[t + o] - a) / l, (e[t + 3 + o] - a) / l];
    r = Math.max(r, Math.min(c, u)), s = Math.min(s, Math.max(c, u));
  }
  return r <= s;
}
function v5(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < b5 * 3) return le.prototype.raycast.call(this, e, t);
  const r = w5(n), s = new Um().copy(e.ray).applyMatrix4(new Gt().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!Vu(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && Vu(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * Fi * 3, count: (l / 6 + 1 - c) * Fi * 3 }, le.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const Ae = {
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
}, Hs = [Ae.part, 15131096, 5212803, 9202334, 5991296, 12159594], Jn = () => Kt() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Ae.stage, gridMinor: Ae.gridMinor, gridMajor: Ae.gridMajor, gridBorder: Ae.gridBorder }, k5 = { fail: 0.4, warn: 0.38 }, M5 = 0.62, S5 = 25, kp = (e, t) => e === "fail" ? t.fail : t.warn, xi = (e, t) => {
  const n = new Tn();
  return n.setAttribute("position", new Lt(new Float32Array(e), 3)), new Ci(n, t);
};
function T5([e, t], n = 10) {
  const i = e / 2, r = t / 2, s = n > 0 ? n : 10, o = s * 5, a = [], l = [];
  for (let p = s; p < i; p += s)
    (p % o === 0 ? l : a).push(p, -r, 0, p, r, 0, -p, -r, 0, -p, r, 0);
  for (let p = s; p < r; p += s)
    (p % o === 0 ? l : a).push(-i, p, 0, i, p, 0, -i, -p, 0, i, -p, 0);
  const c = [0, -r, 0, 0, r, 0, -i, 0, 0, i, 0, 0], u = [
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
  ], d = Jn(), f = new he();
  return f.add(
    xi(a, new At({ color: d.gridMinor, toneMapped: !1 })),
    xi(l, new At({ color: d.gridMajor, toneMapped: !1 })),
    xi(u, new At({ color: d.gridBorder, toneMapped: !1 })),
    xi(c, new At({ color: Ae.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), f;
}
function A5(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = Jn(), a = new he(), l = [new pt(o.gridMinor), new pt(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: f, shades: p } = l[u % 5 === 0 ? 1 : 0], m = u * r;
    for (let y = -Math.ceil(i / s); y < i / s; y++) {
      const x = [y * s, (y + 1) * s], b = x.map((v) => mn.clamp((i - Math.hypot(m, v)) / (i - n), 0, 1));
      if (!(!b[0] && !b[1])) {
        f.push(m, x[0], 0, m, x[1], 0, x[0], m, 0, x[1], m, 0);
        for (const v of [...b, ...b]) p.push(d.r, d.g, d.b, v);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const f = xi(u, new At({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    f.geometry.setAttribute("color", new Lt(new Float32Array(d), 4)), a.add(f);
  }
  return a;
}
function C5(e) {
  const t = new he(), n = new Ce({ color: Jn().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new le(new $i(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
function N5([e, t, n, i, r]) {
  const s = Math.max(r, 1), o = new le(new sa(n - e, i - t, s), new Ce({ color: Jn().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 }));
  return o.position.set((e + n) / 2, (t + i) / 2, s / 2), o;
}
const mr = 1.2;
function P5(e) {
  const t = new le(
    new sa(1, mr, mr),
    new Ce({ color: Ae.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + mr * 2, mr / 2), t;
}
const Mp = (e) => {
  const t = e.getSize(new R());
  return Math.max(t.x, t.y, t.z) || 10;
}, Iu = [0.8, 0.64], Sp = new R(0.7, -0.75, 0.6), Tp = new R(-0.375, -0.927, 0.364), E5 = [0.84, 0.78];
function Ap(e, t, n, i, r = Tp, s = E5) {
  Xi(e, t, i, r), e.updateMatrixWorld();
  const o = [];
  for (const P of n) {
    if (!P.isMesh || !P.visible || P.name === "target") continue;
    const N = P.geometry.getAttribute("position"), E = Math.ceil(N.count / 600);
    for (let T = 0; T < N.count; T += E) o.push(P.localToWorld(new R().fromBufferAttribute(N, T)));
  }
  if (!o.length) return;
  const [a, l, c] = [0, 1, 2].map((P) => new R().setFromMatrixColumn(e.matrixWorld, P)), u = Math.tan(e.fov * Math.PI / 180 / 2), [d, f] = [u * e.aspect * s[0], u * s[1]], p = (P, N, E) => Math.max(...o.map((T) => E * T.dot(P) + N * T.dot(c))), [m, y, x, b] = [p(a, d, 1), p(a, d, -1), p(l, f, 1), p(l, f, -1)], v = (m - y) / 2, w = (x - b) / 2, M = Math.max((m + y) / 2 / d, (x + b) / 2 / f), A = i.getCenter(new R()).dot(c);
  t.target.set(0, 0, 0).addScaledVector(a, v).addScaledVector(l, w).addScaledVector(c, A), e.position.copy(t.target).addScaledVector(c, M - A), t.update();
}
function Xi(e, t, n, i = Sp) {
  const r = n.getCenter(new R()), s = Mp(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new R().setFromMatrixColumn(e.matrixWorld, 0), l = new R().setFromMatrixColumn(e.matrixWorld, 1), c = new R().setFromMatrixColumn(e.matrixWorld, 2);
  let u = s / 2;
  const d = new R();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(r);
    const p = d.dot(c);
    u = Math.max(
      u,
      p + Math.abs(d.dot(a)) / (o * e.aspect * Iu[0]),
      p + Math.abs(d.dot(l)) / (o * Iu[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function D5(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Cp(e, t, n) {
  const i = Mp(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Np(e, t) {
  return e.updateMatrixWorld(), new Ym().setFromProjectionMatrix(
    new Gt().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const L5 = /^color-([0-9a-f]{6})-/, R5 = /^piece-\d+-1$/, V5 = /^hardware-(brass|steel|rubber|bulb)$/, Zi = (e) => V5.test(e), Ke = (e) => e === "context" || Zi(e);
function Pp(e) {
  const t = L5.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const I5 = /^body-\d+-(\d+)$/, Gs = (e) => e.userData.color;
function F5(e) {
  const t = e.filter(({ paint: o }) => !Ke(o)), n = /* @__PURE__ */ new Map(), i = ({ part: o, index: a }) => o || `#${a}`, r = t.flatMap(({ piece: o }) => o ?? []).sort((o, a) => o.index - a.index);
  for (const o of r) n.has(i(o)) || n.set(i(o), n.size);
  const s = t.some(({ paint: o }) => Pp(o) !== null);
  return e.map(({ paint: o, piece: a }) => {
    if (s || o === "text" || Ke(o)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % Hs.length : a.index % 2;
    const l = I5.exec(o);
    return l ? Number(l[1]) % Hs.length : null;
  });
}
const O5 = 1.15, B5 = (e) => new wn().setPositions(x5(e, S5)), dl = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, la).l < 0.2, z5 = 0.42;
function Rr(e, t = z5) {
  const n = new pt(e);
  return dl(n) ? n.lerp(new pt(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function $5(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) } };
  }), s = F5(r), o = new he(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], f = c.geometry;
    f.attributes.normal || f.computeVertexNormals();
    const p = new Ai({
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
    f.attributes.color && (p.vertexColors = !0);
    const m = new le(f, p);
    m.raycast = v5;
    for (const x of [].concat(c.material)) x.dispose();
    m.name = u, c.updateWorldMatrix(!0, !1), m.applyMatrix4(c.matrixWorld), d && (m.userData.piece = d), c.userData.placed && (m.userData.placed = c.userData.placed), typeof c.userData.body == "number" && (m.userData.body = c.userData.body), o.add(m);
    const y = (x) => {
      a.has(f) || a.set(f, B5(f)), m.add(new dt(a.get(f), new qt({ color: x, linewidth: O5, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (Zi(u)) {
      const x = u === "hardware-bulb", b = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : x ? n.bulb : n.steel;
      p.color.setHex(b), p.roughness = u === "hardware-rubber" ? 0.8 : 0.45, x ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, y(Rr(b));
      const v = new le(
        f,
        new Ce({ color: b, transparent: !0, opacity: 0.35, depthFunc: Hm, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      v.renderOrder = 2, m.add(v);
    } else if (u === "context") {
      const x = bn(c);
      x?.color ? p.color.set(x.color) : p.color.setHex(n.context), x && (m.userData.look = x), !x || x.clear ? (p.transparent = !0, p.opacity = x ? Ou : W5) : m.castShadow = m.receiveShadow = !0, x?.clear && Bu(m), x && y(Rr(p.color.getHex(), x.clear ? _5 : U5)), p.side = Dt;
    } else {
      const x = s[l], b = Pp(u) ?? (u === "text" ? n.text : R5.test(u) ? n.pieceAlt : x !== null ? Hs[x] : n.part);
      m.userData.color = b, p.color.setHex(b), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || y(Rr(b)), bn(c)?.clear && (m.userData.look = bn(c), p.transparent = !0, p.opacity = Ou, Bu(m));
    }
  }
  return o;
}
const bn = (e) => e.userData.look, j5 = (e) => e.children.some((t) => t.name === "context" && !!bn(t));
function Fu(e, t) {
  const n = e.children.filter((s) => s.isMesh && s.visible && s.name !== "target"), i = n.filter((s) => s.name === "context" && !bn(s)?.clear);
  if (!i.length || i.length === n.length) return t;
  const r = (s) => {
    const o = [], a = new R();
    for (const l of s) {
      l.updateWorldMatrix(!0, !1);
      const { index: c, attributes: u } = l.geometry, d = c ? c.count : u.position.count;
      for (let f = 0; f < d; f++)
        l.localToWorld(a.fromBufferAttribute(u.position, c ? c.getX(f) : f)), o.push(a.x, a.y, a.z);
    }
    return o;
  };
  return new R(...y5(r(n.filter((s) => s.name !== "context" && !bn(s)?.clear)), r(i), [t.x, t.y, t.z]));
}
const W5 = 0.9, Ou = 0.4, _5 = 0.3, U5 = 0.25;
function Bu(e) {
  e.material.depthWrite = !1, e.material.roughness = 0.2, e.castShadow = e.receiveShadow = !1, e.renderOrder = 3;
}
const H5 = 0.16;
function Ko(e, t) {
  for (const n of Ji(e)) {
    const { material: i } = n;
    i.transparent === t || bn(n)?.clear || (i.transparent = t, i.opacity = t ? H5 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Qi = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !Ke(t.name));
function G5(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Qi(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function q5(e, t) {
  for (const n of Qi(e)) n.visible = !t.includes(n.userData.piece.index);
}
const Oi = (e, t) => Qi(e).filter((n) => n.visible && n.userData.piece.index === t), K5 = 0.06, Y5 = 0.25, gr = 1e-3;
function X5(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new R();
  for (const r of e) {
    r.geometry.boundingBox || r.geometry.computeBoundingBox();
    const { min: s, max: o } = r.geometry.boundingBox, a = r.userData.piece.index, l = n.get(a) ?? { lo: [1 / 0, 1 / 0, 1 / 0], hi: [-1 / 0, -1 / 0, -1 / 0] };
    for (let c = 0; c < 8; c++)
      i.set(c & 1 ? o.x : s.x, c & 2 ? o.y : s.y, c & 4 ? o.z : s.z), t.forEach((u, d) => {
        const f = i.dot(u);
        l.lo[d] = Math.min(l.lo[d], f), l.hi[d] = Math.max(l.hi[d], f);
      });
    n.set(a, l);
  }
  return n;
}
const Z5 = (e, t) => e.lo[0] < t.hi[0] - gr && t.lo[0] < e.hi[0] - gr && e.lo[1] < t.hi[1] - gr && t.lo[1] < e.hi[1] - gr, zu = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Ep(e, t, n = [0, 0, 1]) {
  const i = Qi(e), r = new R(...n).normalize(), s = new R().crossVectors(r, Math.abs(r.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), o = [s, new R().crossVectors(r, s), r], a = X5(i, o), l = [...a.values()], c = [0, 1, 2].map((y) => Math.min(...l.map((x) => x.lo[y]))), u = [0, 1, 2].map((y) => Math.max(...l.map((x) => x.hi[y]))), d = K5 * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), f = [...a].sort(
    ([y, x], [b, v]) => x.lo[2] - v.lo[2] || zu(v) - zu(x) || y - b
  ), p = /* @__PURE__ */ new Map();
  for (const [y, x] of f) {
    let b = 0;
    for (const [v, w] of p) {
      const M = a.get(v);
      Z5(x, M) && (b = Math.max(b, M.hi[2] + w + d - x.lo[2]));
    }
    p.set(y, b);
  }
  const m = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const y of i) {
    const x = y.userData.piece.index, b = a.get(x), v = [0, 1].map((w) => ((b.lo[w] + b.hi[w]) / 2 - m[w]) * Y5);
    y.position.copy(o[0]).multiplyScalar(v[0]).addScaledVector(o[1], v[1]).addScaledVector(r, p.get(x)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function $u(e, t, n, i) {
  const s = t.intersectObjects(Ji(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const Q5 = 5592405, J5 = 0.75;
function ek(e, t) {
  for (const n of Qi(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Q5 : 0);
    for (const r of n.children) r instanceof dt && r.material.color.copy(Rr(Gs(n), i ? J5 : void 0));
  }
}
const Ji = (e) => e.children.filter((t) => t.isMesh && !Ke(t.name) && t.name !== "target");
function tk(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new tt();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new tt();
  for (const a of Ji(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new R()), s = new R(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Br()) : new Br();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function eo(e, t = !1) {
  const n = new tt(), i = new R();
  for (const r of Ji(e)) {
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
const ju = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: qm
};
function nk(e, t) {
  const n = new Ce({
    ...ju,
    clippingPlanes: [t],
    side: Gm,
    stencilFail: wo,
    stencilZFail: wo,
    stencilZPass: wo
  }), i = new Ce({
    ...ju,
    clippingPlanes: [t],
    side: Km,
    stencilFail: vo,
    stencilZFail: vo,
    stencilZPass: vo
  });
  return [n, i].map((r) => new le(e.geometry, r));
}
function ik(e, t, n, i) {
  const r = new Tn();
  r.setAttribute("position", new Lt(new Float32Array(e), 3));
  const s = new Ce({
    color: kp(t, i),
    transparent: !0,
    opacity: k5[t],
    side: Dt,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new le(r, s);
}
function rk(e, t, n) {
  const i = new Tn();
  i.setAttribute("position", new Lt(new Float32Array(e), 3));
  const r = new Ci(
    new aa(i, 1),
    new At({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function ok(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new Tn();
  o.setAttribute("position", new Lt(new Float32Array(s), 3));
  const a = new he(), l = new Ci(o, new At({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new Ci(
    o,
    new At({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new le(new ji(1, 12, 8), new Ce({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const Yo = { color: Ae.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function sk(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new le(new ji(1, 12, 8), new Ce({ ...Yo, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new dt(new wn().setPositions(l), new qt({ ...Yo, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new Tn();
  o.setAttribute("position", new Lt(e.slice(), 3));
  const a = new le(o, new Ce({ ...Yo, opacity: s, side: Dt, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function ak(e, t, n) {
  const i = new he(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new dt(new wn().setPositions(a), new qt({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, Kt() ? 10135221 : 4871523, 1.75, 1), r(o, Ae.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(fl(e[a].toArray(), "fail", n, Ae));
  return i;
}
function lk(e, t, n, i) {
  const r = new he();
  if (e.length === 0) return r;
  const s = new ji(1, 12, 8), o = new Ce({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new le(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Tn();
    c.setAttribute("position", new Lt(new Float32Array([...a, ...l]), 3));
    const u = new Ci(
      c,
      new At({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function fl(e, t, n, i) {
  const r = new Ce({ color: kp(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new le(new ji(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const ck = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function me(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), ck(n.material));
  });
}
function qs(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function Dp(e, t, n, i = new Gt()) {
  if ("axis" in e) {
    const r = new R(...e.origin);
    return i.makeRotationAxis(new R(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function uk(e, t) {
  const n = new Gt();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? qs(t.track, i) : -1;
    t && r >= 0 ? Dp(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function yo(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function dk(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(yo) ? "mm" : "°";
}
function fk(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && yo(a)) {
    const l = a[0], c = a[a.length - 1], u = new R(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), f = n.clone().project(r), p = new ot((d.x - f.x) * s / 2, (f.y - d.y) * o / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new ot(Math.min(260, s * 0.45), 0);
}
function hk(e, t) {
  const n = Wu(e, t.children.filter((i) => !Ke(i.name)));
  return n.path.length ? n : Wu(e, t.children);
}
function Wu(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((p) => "axis" in e ? qs(e, p) >= 0 : qs(e, p) === o), l = a.flatMap((p) => {
      const m = p.geometry.getAttribute("position"), y = Math.ceil(m.count / 4e3);
      return Array.from({ length: Math.ceil(m.count / y) }, (x, b) => new R().fromBufferAttribute(m, b * y));
    });
    if (!l.length) continue;
    const c = l.reduce((p, m) => p.add(m), new R()).divideScalar(l.length), u = new R();
    if ("axis" in e) {
      const p = new R(...e.axis).normalize(), m = new R(...e.origin), y = (w) => w.clone().sub(m).addScaledVector(p, -w.clone().sub(m).dot(p)), x = Math.max(...l.map((w) => y(w).length()));
      let b = y(c);
      b.length() < x * 0.05 && (b = y(l.reduce((w, M) => y(M).length() > y(w).length() ? M : w)));
      const v = l.map((w) => w.clone().sub(m).dot(p));
      u.copy(m).addScaledVector(p, (Math.min(...v) + Math.max(...v)) / 2).addScaledVector(b.normalize(), x * 1.12);
    } else {
      const p = e.matrices[o], m = p[i === n ? 0 : n], y = new R(m[3] - p[i][3], m[7] - p[i][7], m[11] - p[i][11]);
      yo(p) && y.length() ? (y.normalize(), u.copy(c).addScaledVector(y, Math.max(...l.map((x) => x.clone().sub(c).dot(y))) * 1.1)) : u.copy(l.reduce((x, b) => b.distanceTo(c) > x.distanceTo(c) ? b : x)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((p, m) => u.clone().applyMatrix4(Dp(e, m, o))), f = d.reduce((p, m, y) => y ? p + m.distanceTo(d[y - 1]) : 0, 0);
    (!r || f > r.far) && (r = { path: d, far: f, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function pk(e, t, n, i) {
  const r = (o) => Math.hypot(e[o].x - n, e[o].y - i);
  let s = t;
  for (const o of [1, -1]) {
    let a = 0, l = r(t);
    for (let c = t + o; c >= 0 && c < e.length; c += o) {
      a += Math.hypot(e[c].x - e[c - o].x, e[c].y - e[c - o].y);
      const u = r(c);
      if (u < r(s) && (s = c), l = Math.min(l, u), u > l + 40 && a > 60) break;
    }
  }
  return s;
}
const mk = (e) => "matrices" in e && e.matrices.every(yo);
function gk({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = I({ handle: null, tag: null }), o = I(null), a = I(!1), [l, c] = F(!1), u = () => {
    o.current = null, c(!1);
  }, d = (x) => (b) => {
    s.current[x] = b, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, f = mk(t), p = dk(t), m = t.positions[n] !== t.at, y = Number(t.positions[n].toFixed(p === "mm" ? 1 : 0));
  return /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h(
      "button",
      {
        ref: d("handle"),
        type: "button",
        tabIndex: -1,
        "aria-hidden": "true",
        "data-motion": t.name,
        title: f ? "Drag to slide it" : "Drag to swing it",
        className: "group absolute top-0 left-0 z-20 grid size-8 cursor-grab touch-none place-items-center rounded-full outline-none active:cursor-grabbing pointer-coarse:size-11",
        style: { visibility: "hidden" },
        onPointerDown: (x) => {
          if (a.current = !1, x.button !== 0) return;
          const b = i()[n], v = x.currentTarget.offsetParent?.getBoundingClientRect();
          !b || !v || (x.currentTarget.setPointerCapture(x.pointerId), o.current = { id: x.pointerId, dx: b.x - (x.clientX - v.left), dy: b.y - (x.clientY - v.top), frame: n }, c(!0));
        },
        onPointerMove: (x) => {
          x.stopPropagation();
          const b = o.current, v = x.currentTarget.offsetParent?.getBoundingClientRect();
          if (!b || b.id !== x.pointerId || !v) return;
          const w = pk(i(), b.frame, x.clientX - v.left + b.dx, x.clientY - v.top + b.dy);
          w !== b.frame && (b.frame = w, a.current = !0, r(w));
        },
        onPointerUp: (x) => {
          a.current && x.stopPropagation(), u();
        },
        onWheel: (x) => x.currentTarget.parentElement?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", x.nativeEvent)),
        onLostPointerCapture: u,
        onPointerCancel: u,
        children: /* @__PURE__ */ h("span", { className: "grid size-[18px] place-items-center rounded-full border border-panel-edge bg-ground text-ink-soft shadow-[var(--shadow-control)] transition-colors group-hover:border-ink group-hover:text-ink group-active:border-ink group-active:text-ink pointer-coarse:size-6", children: /* @__PURE__ */ h("svg", { width: "12", height: "12", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ h("path", { d: f ? "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" : "M2.6 12.6C5.6 7.2 14.4 7.2 17.4 12.6M2.2 8.6L2.6 12.6L6.5 12M17.8 8.6L17.4 12.6L13.5 12" }) }) })
      }
    ),
    /* @__PURE__ */ k(
      "div",
      {
        ref: d("tag"),
        "aria-hidden": "true",
        "data-motion-at": t.name,
        hidden: !l && !m,
        className: "mono-value pointer-events-none absolute top-0 left-0 z-30 rounded-[4px] border border-ink bg-ground px-2 py-1 text-ink",
        style: { visibility: "hidden" },
        children: [
          y,
          p === "mm" ? " mm" : "°"
        ]
      }
    )
  ] });
}
const hl = 5e3, Xo = 1e4, Zo = /* @__PURE__ */ new WeakMap();
function oi(e) {
  if (Zo.has(e)) return Zo.get(e);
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
      let u = s.get(c);
      u === void 0 && (s.set(c, u = a.length), a.push([])), o[l] = u, a[u].push(l);
    }
    n = { of: o, faces: a, round: /* @__PURE__ */ new Map(), border: /* @__PURE__ */ new Map() };
  }
  return Zo.set(e, n), n;
}
function ei(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const je = (e, t) => new R(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function Lp(e) {
  const t = e.length, n = e.reduce((m, y) => m + y[0], 0) / t, i = e.reduce((m, y) => m + y[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [m, y] of e) {
    const [x, b] = [m - n, y - i], v = x * x + b * b;
    r += x * x, s += x * b, o += b * b, a += x * v, l += b * v;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [u, d] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], f = Math.sqrt(u * u + d * d + (r + o) / t), p = Math.max(...e.map(([m, y]) => Math.abs(Math.hypot(m - n - u, y - i - d) - f)));
  return { x: u + n, y: d + i, r: f, off: p };
}
function yk(e) {
  const t = e.length / 9;
  if (t > hl) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let M = 0; M < t; M++) {
    const [A, P, N] = [je(e, M * 3), je(e, M * 3 + 1), je(e, M * 3 + 2)], E = P.sub(A).cross(N.sub(A));
    r.push(E.length()), i = Math.max(i, r[M]), n.push(E.normalize());
  }
  const s = n.filter((M, A) => r[A] > i * 1e-3);
  let o = new R();
  for (const M of s) {
    const A = new R().crossVectors(s[0], M);
    A.lengthSq() > o.lengthSq() && (o = A);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((M) => Math.abs(M) > 1e-3) < 0 && o.negate(), s.some((M) => Math.abs(M.dot(o)) > 4e-3))) return null;
  const l = new R().crossVectors(o, Math.abs(o.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), c = new R().crossVectors(o, l), u = [];
  let [d, f] = [1 / 0, -1 / 0];
  for (let M = 0; M < t * 3; M++) {
    const A = je(e, M);
    u.push([A.dot(l), A.dot(c)]), d = Math.min(d, A.dot(o)), f = Math.max(f, A.dot(o));
  }
  const p = Lp(u);
  if (!p || p.off > 5e-3 + p.r * 5e-4) return null;
  const m = [...new Set(u.map(([M, A]) => Math.round(Math.atan2(A - p.y, M - p.x) * 18e3 / Math.PI) / 100))].sort((M, A) => M - A);
  if (m.length < 4) return null;
  const y = m.map((M, A) => (m[(A + 1) % m.length] - M + 360) % 360 || 360).sort((M, A) => A - M), x = y[0] < 60 && y[0] < y[1] * 1.8, b = je(e, 0).add(je(e, 1)).add(je(e, 2)).divideScalar(3), v = l.clone().multiplyScalar(p.x).addScaledVector(c, p.y), w = b.sub(v);
  return w.addScaledVector(o, -w.dot(o)), { axis: o, foot: v, radius: p.r, hollow: n[0].dot(w) < 0, lo: d, hi: f, turn: x ? 360 : 360 - y[0], step: x ? y[0] : y[1] };
}
function ti(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > hl ? null : yk(ei(e, t.faces[n]))), t.round.get(n);
}
const Rp = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, Ye = (e) => [e.x, e.y, e.z], ut = (e) => `${Math.round(e.x * Xo)},${Math.round(e.y * Xo)},${Math.round(e.z * Xo)}`;
function Vp(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [je(e, n * 3), je(e, n * 3 + 1), je(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(ut);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function Ks([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function xk(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const f of e) for (const p of f) n.set(ut(p), [...n.get(ut(p)) ?? [], f]);
  const i = (f, p) => {
    const m = (n.get(ut(f)) ?? []).filter((b) => b !== p);
    if (m.length !== 1) return null;
    const [y, x] = m[0];
    return ut(y) === ut(f) ? [y, x] : [x, y];
  }, r = ([f, p]) => p.clone().sub(f).normalize(), s = (f, p) => Math.acos(Math.max(-1, Math.min(1, r(f).dot(r(p))))) * 180 / Math.PI, o = ([f, p]) => f.distanceTo(p), a = ([f, p]) => [p, f], l = [t, a(t)].some((f) => {
    const p = i(f[1], t);
    return !!p && s(f, p) > 0.3 && s(f, p) < 25 && o(p) < o(f) * 3 && o(f) < o(p) * 3;
  }), c = (f) => {
    const p = [];
    let m = t, y = f;
    for (let x = 0; x < e.length; x++) {
      const b = (n.get(ut(y[1])) ?? []).filter((M) => M !== m), v = i(y[1], m);
      if (!v || b[0] === t) break;
      const w = s(y, v);
      if (l ? w > 25 || o(v) > o(y) * 3 : w > 0.5) break;
      p.push(v[1]), m = b[0], y = v;
    }
    return p;
  }, u = c(t);
  return { points: l && u.length > 0 && ut(u[u.length - 1]) === ut(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const Bn = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...Ye(e[n]), ...Ye(t), ...Ye(t)]) : [0, 1, 2].flatMap(() => Ye(e[0]))), _u = (e) => e[0].distanceTo(e[e.length - 1]);
function Bi(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: Ye(n.clone().applyMatrix4(e.matrix)), normal: Ye(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (b) => Ye(b.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: Bn([n]) }), f = oi(o);
  if (!f) return d();
  const p = f.of[t];
  if (p === void 0 || f.faces[p].length > hl) return d();
  const m = ei(o, f.faces[p]);
  if (r > 0) {
    let b = null;
    f.border.has(p) || f.border.set(p, Vp(m));
    const v = f.border.get(p);
    for (const w of v) {
      const M = Ks(w, n).distanceTo(n);
      M <= r && (!b || M < b.far) && (b = { line: w, far: M });
    }
    if (b) {
      const { points: w, curved: M } = xk(v, b.line), A = [w[0], w[w.length - 1]].find((H) => H.distanceTo(n) <= r), P = ut(w[0]) === ut(w[w.length - 1]);
      if (A && !P && _u(w) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(A) }, mesh: e, shape: Bn([A]) };
      if (!M) return { feature: { ...c, kind: "edge", length: _u(w) }, mesh: e, shape: Bn(w) };
      const [N, E, T] = [w[0], w[Math.floor(w.length / 3)], w[Math.floor(w.length * 2 / 3)]], S = E.clone().sub(N).cross(T.clone().sub(N)).normalize(), V = E.clone().sub(N).normalize(), z = new R().crossVectors(S, V), W = S.lengthSq() ? Lp(w.map((H) => [H.dot(V), H.dot(z)])) : null, se = w.every((H) => Math.abs(H.clone().sub(N).dot(S)) < 0.01), B = Math.max(...w.slice(1).map((H, U) => H.distanceTo(w[U]))), J = w.slice(1).reduce((H, U, G) => H + U.distanceTo(w[G]), 0);
      if (W && se && W.off < 5e-3 + W.r * 5e-4) {
        const H = V.clone().multiplyScalar(W.x).addScaledVector(z, W.y).addScaledVector(S, N.dot(S)), U = W.r - Math.sqrt(Math.max(0, W.r ** 2 - (B / 2) ** 2));
        return {
          feature: { ...c, kind: P ? "rim" : "arc", across: W.r * 2, axis: Ye(S.transformDirection(e.matrix)), center: u(H), slack: U },
          mesh: e,
          shape: Bn(w)
        };
      }
      return { feature: { ...c, kind: "arc", length: J, slack: B / 8 }, mesh: e, shape: Bn(w) };
    }
  }
  const y = ti(o, f, p);
  if (y) {
    const b = f.faces.flatMap((P, N) => {
      const E = ti(o, f, N);
      return E && Rp(y, E) && E.lo < y.hi - 0.01 && E.hi > y.lo + 0.01 ? [{ i: N, other: E }] : [];
    }), w = Math.min(360, b.reduce((P, N) => P + N.other.turn, 0)) > 350, [M, A] = [Math.min(...b.map((P) => P.other.lo)), Math.max(...b.map((P) => P.other.hi))];
    return {
      feature: {
        ...c,
        kind: y.hollow ? w ? "hole" : "groove" : w ? "post" : "round",
        across: y.radius * 2,
        length: A - M,
        axis: Ye(y.axis.clone().transformDirection(e.matrix)),
        center: u(y.foot.clone().addScaledVector(y.axis, (M + A) / 2)),
        slack: y.radius * (1 - Math.cos(y.step * Math.PI / 360))
      },
      mesh: e,
      shape: b.length > 1 ? ei(o, b.flatMap((P) => f.faces[P.i])) : m
    };
  }
  let x = !0;
  for (let b = 0; x && b < m.length / 3; b++) x = Math.abs(je(m, b).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: x ? "face" : "curved", slack: x ? 0 : 0.1 }, mesh: e, shape: m };
}
function bk({ feature: e, mesh: t }) {
  const n = new R(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: Bn([n]) };
}
function wk(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = oi(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = ti(o.geometry, l, u);
      if (!d?.hollow) return;
      const f = a.direction.dot(d.axis);
      if (Math.abs(f) < 0.05) return;
      const p = f < 0 ? d.hi : d.lo, m = (p - a.origin.dot(d.axis)) / f;
      if (m <= 0 || n && m >= n.far) return;
      a.at(m, new R()).sub(d.foot).addScaledVector(d.axis, -p).length() < d.radius && (n = { mesh: o, triangle: c[0], far: m });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new R()).applyMatrix4(i.mesh.matrix.clone().invert()), s = Bi(i.mesh, i.triangle, r, new R(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: Ye(e.direction.clone().negate()) } }, far: i.far } : null;
}
function vk(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = oi(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, u) => {
      const d = l.has(u) ? null : ti(o.geometry, a, u);
      if (!d || Math.abs(d.radius * 2 - i) > 0.01) return;
      const f = ei(o.geometry, c.slice(0, 1)), p = je(f, 0).add(je(f, 1)).add(je(f, 2)).divideScalar(3), m = Bi(o, c[0], p, new R(0, 0, 1), 0);
      a.faces.forEach((x, b) => {
        const v = ti(o.geometry, a, b);
        v && Rp(d, v) && v.lo < d.hi - 0.01 && v.hi > d.lo + 0.01 && l.add(b);
      });
      const y = Math.max(m.feature.length, r) < Math.min(m.feature.length, r) * 1.5;
      m.feature.kind === n && y && s.push(m);
    });
  }
  return s.length ? s : [e];
}
const kk = new R(), Mk = new R();
function Sk(e, t, n, i) {
  const r = t.clone().sub(e), s = i.clone().sub(n), o = e.clone().sub(n), [a, l, c] = [r.lengthSq(), s.lengthSq(), s.dot(o)], u = (p) => Math.max(0, Math.min(1, p));
  let [d, f] = [0, 0];
  if (a < 1e-12) f = l < 1e-12 ? 0 : u(c / l);
  else {
    const p = r.dot(o);
    if (l < 1e-12) d = u(-p / a);
    else {
      const m = r.dot(s), y = a * l - m * m;
      d = y > 1e-12 ? u((m * c - p * l) / y) : 0, f = (m * d + c) / l, f < 0 ? (f = 0, d = u(-p / a)) : f > 1 && (f = 1, d = u((m - p) / a));
    }
  }
  return [r.multiplyScalar(d).add(e), s.multiplyScalar(f).add(n)];
}
function Uu(e, t, n) {
  const i = n.getNormal(new R());
  if (!i.lengthSq()) return null;
  const [r, s] = [kk.copy(e).sub(n.a).dot(i), Mk.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function Tk(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const u = l.distanceTo(c);
    u < (s?.far ?? n) && (s = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) o(...Sk(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [Uu(i[l], i[(l + 1) % 3], t), Uu(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new R()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new R()), l);
  return s;
}
function Hu(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => je(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Gd(r, s, o), lo: Ye(a), hi: Ye(l) };
  });
}
const Gu = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function Ak(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Hu(e.shape, e.mesh.matrix), Hu(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Gu(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Gu(a, c) >= o.far ** 2 || (o = Tk(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: Ye(o.from), to: Ye(o.to) };
}
function Ck(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new R(...i.at).distanceTo(new R(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = o ? { mm: s, from: i.at, to: r.at } : Ak(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new R(...i.axis);
    if (Math.abs(c.dot(new R(...r.axis))) > 0.9999) {
      const u = new R(...r.center).sub(new R(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const Nk = 20, Pk = 40, qu = 1.8, Ek = 60, Qo = (e) => [e.x, e.y, e.z];
function Ku(e, t, n, i) {
  const r = oi(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = ti(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = ei(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new R().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function Dk(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new R(), new R(), new R()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? oi(t.geometry)?.of : void 0;
    for (let f = 0; f < c.count / 3; f++) {
      if (d && d[f] === d[n]) continue;
      a.forEach((v, w) => v.fromBufferAttribute(u, c.getX(f * 3 + w)));
      const p = a.filter((v) => !o(v, r) && !o(v, s));
      if (p.length !== 1) continue;
      const m = r.clone().add(s).multiplyScalar(0.5), y = Ku(t, n, i, m), x = Ku(l, f, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), m);
      return Math.acos(Math.max(-1, Math.min(1, y.normal.dot(x.normal)))) * 180 / Math.PI >= (y.sure && x.sure ? Nk : Pk) && p[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function Lk(e, t, n, i, r, s) {
  const o = oi(t.geometry);
  if (!o) return null;
  const a = (m, y, x, b = !1) => ({
    found: x,
    spot: { id: `${t.uuid}:${x.shape.slice(0, 9).join()}`, kind: m, at: Qo(y), normal: Qo(r), shown: Qo(y.clone().applyMatrix4(t.matrix)), tight: b }
  }), l = Bi(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let m = null;
    for (let y = 0; y < l.shape.length; y += 9) {
      const [x, b] = [0, 3].map((M) => new R().fromArray(l.shape, y + M)), v = Ks([x, b], i), w = v.distanceTo(i);
      (!m || w < m.far) && (m = { at: v, a: x, b, far: w });
    }
    if (m && Dk(e, t, n, r, m.a, m.b)) return a("round", m.at, l);
  }
  const c = Bi(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = Vp(ei(t.geometry, u)), f = (m) => d.reduce((y, x) => Math.min(y, Ks(x, m).distanceTo(m)), 1 / 0);
  if (f(i) >= qu) return a("hole", i.clone(), c);
  const p = Math.ceil(u.length / Ek);
  for (let m = 0; m < u.length; m += p) {
    const [y, x, b] = [0, 3, 6].map((v) => new R().fromArray(c.shape, m * 9 + v));
    if (f(y.add(x).add(b).divideScalar(3)) >= qu) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function S6(e, t, n) {
  const i = new cs().setFromQuaternion(new Br().setFromUnitVectors(new R(0, 0, 1), new R(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const Rk = 2;
function Vk(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new R(), new R(), new R()];
  for (const f of e) {
    f.updateMatrix();
    const p = f.geometry.getAttribute("position"), m = f.geometry.index, y = m ? m.count : p.count;
    for (let x = 0; x < y; x += 3) {
      let b = 0;
      for (let v = 0; v < 3; v++) {
        const w = l[v].fromBufferAttribute(p, m ? m.getX(x + v) : x + v).applyMatrix4(f.matrix).dot(r) - o;
        if (w > 0.02) return null;
        w > -0.02 && b++;
      }
      if (b === 3) for (const v of l) a.push(v.x, v.y, v.z);
    }
  }
  if (Ik(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let f = 0; f < a.length; f += 3) new R(a[f], a[f + 1], a[f + 2]).applyMatrix4(c).toArray(u, f);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function Ik(e, t) {
  if (!e.length) return !0;
  const n = new R().crossVectors(t, Math.abs(t.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), i = new R().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new R(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * s + u.dot(i) * o;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < Rk) return !0;
  }
  return !1;
}
function Yu(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function Fk(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let s = null, o = null, a = null;
  function l(f, p) {
    (f.x !== p.x || f.y !== p.y) && t.pan(p.x - f.x, p.y - f.y);
    const m = p.span / f.span;
    m > 0 && Number.isFinite(m) && m !== 1 && t.pinchAt(p.x, p.y, m);
  }
  function c(f) {
    const { start: p, points: m } = f.detail;
    if (!m) {
      a && (t.enabled = !0), a = null;
      return;
    }
    if (!p && !a) return;
    const [y, x] = m.map(([v, w]) => ({ clientX: v * innerWidth, clientY: w * innerHeight }));
    if (p) {
      if (![y, x].every((v) => document.elementFromPoint(v.clientX, v.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const b = Yu(y, x);
    a && !p && l(a, b), a = b;
  }
  window.addEventListener("nurb-touch", c, r);
  function u(f) {
    if (!t.enabled || t.hasTouchPair()) return;
    const p = f.targetTouches;
    if (p.length !== 2) {
      s = null;
      return;
    }
    f.preventDefault(), n();
    const m = Yu(p[0], p[1]);
    s && f.type === "touchmove" && l(s, m), s = m;
  }
  function d(f) {
    if (f.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: p, clientY: m, scale: y } = f, x = { x: p, y: m, span: y };
    f.type === "gesturechange" && o && !s && l(o, x), o = f.type === "gestureend" ? null : x;
  }
  for (const f of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(f, u, r);
  for (const f of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(f, d, r);
  return () => i.abort();
}
class Ok extends wg {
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
const Xu = 0.9, Zu = 2.4, Bk = 1.6, zk = 1.5, Qu = 300, $k = 1e3, zn = [], jk = [0, 0, 0, 0, 0, 0], Ip = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let Ge = null, pl = -1 / 0, Ju = 0, Fp = -1 / 0;
const ml = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return zn.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, gl = () => performance.now() - Fp < $k || !!document.querySelector("dialog[open], [aria-modal='true']");
function ed(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (Fp = performance.now());
}
function T6({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Ju;
  Ju = t, e.some((s) => s) && (pl = performance.now());
  const r = ml();
  if (!r || gl()) {
    Ge = null;
    return;
  }
  Ge = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** zk * n), steps: Ip, at: performance.now() } : null, Ge && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function A6(e, t = 1) {
  pl = performance.now();
  const n = ml();
  if (!n || gl()) return;
  const i = (s) => (Ge?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  Ge = { axes: jk, steps: r, at: performance.now() }, n.wake();
}
function Wk(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  zn.length || window.addEventListener("keydown", ed, !0), zn.push(i);
  const s = (o) => {
    performance.now() - pl > Qu || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!Ge && !r) return !1;
      const o = performance.now();
      if (Ge && (o - Ge.at > Qu || gl()) && (Ge = null), !Ge || !t.enabled || ml() !== i) {
        const y = !!r;
        return r = 0, y && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , f], steps: p } = Ge;
      Ge = { ...Ge, steps: Ip };
      const m = t.domElement.clientHeight;
      return t.push(
        (l * Xu * a + p.right) * m,
        (u * Xu * a + p.sink) * m,
        -(f * Zu * a + p.twist),
        d * Zu * a + p.tip,
        Math.exp(c * Bk * a + p.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), zn.splice(zn.indexOf(i), 1), !zn.length && (window.removeEventListener("keydown", ed, !0), Ge = null);
    }
  };
}
const Wt = 8;
function _k(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (p) => Math.max(Wt, Math.min(p, n.width - Wt - t.width)), a = e.top - s - Wt, l = n.height - e.bottom - s - Wt, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, f = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(Wt, n.height - e.top + s) } : { top: Math.max(Wt, e.bottom + s) },
    maxWidth: n.width - 2 * Wt,
    maxHeight: Math.max(0, Math.min(f, n.height - 2 * Wt))
  };
}
function Op(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  qe(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [f, p] = [d.maxWidth, d.maxHeight].map((x) => parseFloat(x) || 1 / 0), m = _k(
        u,
        // offsetWidth, because a panel fading in is drawn a few pixels off its place.
        { width: c.offsetWidth, height: c.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
        { align: i, above: r, gap: s }
      ), y = (x) => x === void 0 ? "auto" : `${x}px`;
      Object.assign(c.style, {
        left: y(m.left),
        right: y(m.right),
        top: y(m.top),
        bottom: y(m.bottom),
        maxWidth: y(Math.min(f, m.maxWidth)),
        maxHeight: y(Math.min(p, m.maxHeight))
      });
    }, l = (c) => {
      e.current?.contains(c.target) || a();
    };
    return a(), window.addEventListener("resize", a), window.addEventListener("scroll", l, !0), () => {
      window.removeEventListener("resize", a), window.removeEventListener("scroll", l, !0);
    };
  }, [e, t, n, i, r, s, o]);
}
const Uk = oe.out;
function yl({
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
  disabled: u,
  triggerClassName: d,
  onOpenChange: f,
  filter: p
}) {
  const [m, y] = F(!1), [x, b] = F(""), v = I(null), w = I(null), M = I(null), A = st(), P = I(f);
  P.current = f, O(() => {
    P.current?.(m), m || b("");
  }, [m]);
  const N = x.trim().toLowerCase(), E = N ? t.filter((T) => typeof T.label == "string" && T.label.toLowerCase().includes(N)) : t;
  return Op(w, M, m, { align: n, above: i, gap: r }), qe(() => {
    const T = w.current, S = m && p ? T?.querySelector("[aria-checked=true]") : null;
    T && S && S.offsetTop + 3 * S.offsetHeight > T.clientHeight && (T.scrollTop = S.offsetTop - (T.clientHeight - S.offsetHeight) / 2);
  }, [m]), O(() => {
    if (!m) return;
    const T = (V) => {
      const z = V.target;
      !v.current?.contains(z) && !w.current?.contains(z) && y(!1);
    }, S = (V) => {
      V.key === "Escape" && (y(!1), M.current?.focus());
    };
    return document.addEventListener("pointerdown", T), document.addEventListener("keydown", S), () => {
      document.removeEventListener("pointerdown", T), document.removeEventListener("keydown", S);
    };
  }, [m]), /* @__PURE__ */ k("div", { ref: v, className: K("relative", s), children: [
    /* @__PURE__ */ h(
      "button",
      {
        ref: M,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": m,
        "aria-controls": A,
        disabled: u,
        onClick: (T) => {
          T.preventDefault(), T.stopPropagation(), y((S) => !S);
        },
        onKeyDown: (T) => {
          if ((T.key !== "Escape" || m) && T.stopPropagation(), T.key === "Escape" && y(!1), T.key === "Tab" && !T.shiftKey && m) {
            const S = td(w.current)[0];
            if (!S) return;
            T.preventDefault(), S.focus({ preventScroll: !0 });
          }
        },
        className: K(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (a ? "rounded-full" : "size-5"),
          !a && (m ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(m) : /* @__PURE__ */ h(ee, { name: "dots" })
      }
    ),
    $p(
      /* @__PURE__ */ h(_e, { children: m ? /* @__PURE__ */ k(
        zp,
        {
          id: A,
          ref: w,
          onKeyDown: (T) => {
            const S = td(w.current);
            if (T.key === "ArrowDown" || T.key === "ArrowUp") {
              T.preventDefault();
              const V = S.indexOf(document.activeElement);
              return S[(V + (T.key === "ArrowDown" ? 1 : -1) + S.length) % S.length]?.focus();
            }
            T.key === "Tab" && document.activeElement === (T.shiftKey ? S[0] : S[S.length - 1]) && (M.current?.focus({ preventScroll: !0 }), T.shiftKey ? T.preventDefault() : y(!1));
          },
          className: K(
            "fixed z-30 min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            p ? l || c ? null : "pb-1" : l || c ? "pt-1" : "py-1",
            o
          ),
          children: [
            p ? /* @__PURE__ */ k("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ h(ee, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ h(
                "input",
                {
                  ref: Hk,
                  value: x,
                  onChange: (T) => b(T.target.value),
                  onKeyDown: (T) => {
                    T.key === "Enter" && E[0] && (E[0].onSelect(), y(!1));
                  },
                  placeholder: p,
                  "aria-label": p,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            p && E.length === 0 ? /* @__PURE__ */ h("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ h(
              Ys,
              {
                items: E,
                onPick: (T) => {
                  T.onSelect(), T.keepOpen || y(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ h(
              Ys,
              {
                items: c,
                onPick: (T) => {
                  T.onSelect(), y(!1);
                }
              }
            ) }) : null,
            l ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-raised px-3 py-2 text-caption text-muted", children: l }) : null
          ]
        }
      ) : null })
    )
  ] });
}
function Bp() {
  const [e, t] = F(null), [n, i] = F(), r = I(null), s = st();
  qe(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), O(() => {
    if (!e) return;
    const l = (d) => {
      r.current?.contains(d.target) || t(null);
    }, c = (d) => d.key === "Escape" && t(null), u = () => t(null);
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), window.addEventListener("blur", u), window.addEventListener("scroll", u, !0), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c), window.removeEventListener("blur", u), window.removeEventListener("scroll", u, !0);
    };
  }, [e]);
  const o = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = $p(
    /* @__PURE__ */ h(_e, { children: e ? /* @__PURE__ */ h(
      zp,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ h(
          Ys,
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
function Ys({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ h(Y, { children: e.map((i, r) => /* @__PURE__ */ k(ra, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ k(Y, { children: [
      r > 0 ? /* @__PURE__ */ h("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ h("div", { className: "flex h-6 items-center px-3 text-caption font-medium text-faint", children: i.section })
    ] }) : null,
    /* @__PURE__ */ k(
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
        className: K(
          "chrome text-label flex h-[30px] w-full items-center gap-2 px-3 text-left font-normal transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ h(ee, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ h(ee, { name: i.icon }) : null,
          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ h("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function zp({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = Hx();
  return /* @__PURE__ */ h(
    q.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Q.tick, ease: Uk },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function Hk(e) {
  e?.focus({ preventScroll: !0 });
}
const td = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function $p(e) {
  return typeof document < "u" ? ua(e, document.body) : e;
}
const ze = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, jp = Object.keys(ze);
function Vn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = ze[e].map((d, f) => d + a * n[f] + l * i[f]), u = jp.filter((d) => ze[d].some((f, p) => f && f === c[p])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const Gk = [
  Vn("Front", "rotateY(0deg)", ze.Right, ze.Top),
  Vn("Right", "rotateY(90deg)", ze.Back, ze.Top),
  Vn("Back", "rotateY(180deg)", ze.Left, ze.Top),
  Vn("Left", "rotateY(-90deg)", ze.Front, ze.Top),
  Vn("Top", "rotateX(90deg)", ze.Right, ze.Back),
  Vn("Bottom", "rotateX(-90deg)", ze.Right, ze.Front)
];
function qk(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function Kk({ onSave: e, onClose: t }) {
  const [n, i] = F(""), [r, s] = F(!1), [o, a] = F(null);
  return /* @__PURE__ */ k(
    "form",
    {
      onSubmit: async (c) => {
        if (c.preventDefault(), !!n.trim()) {
          s(!0);
          try {
            await e(n.trim()), t();
          } catch (u) {
            a(u instanceof Error ? u.message : "The view did not save."), s(!1);
          }
        }
      },
      onKeyDown: (c) => c.key === "Escape" && t(),
      className: "absolute bottom-full left-0 z-30 mb-1 flex w-64 flex-col gap-2.5 rounded-[6px] border border-panel-edge bg-ground p-3 shadow-[var(--shadow-panel)]",
      children: [
        /* @__PURE__ */ h("label", { htmlFor: "view-name", className: "text-caption text-muted", children: "Name this view" }),
        /* @__PURE__ */ h(
          "input",
          {
            id: "view-name",
            ref: Yk,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ h("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ k("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ h(be, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ h(be, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const Yk = (e) => e?.focus({ preventScroll: !0 });
function Xk({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = F(""), [c, u] = F(!1), d = n.find((f) => f.name === i);
  return /* @__PURE__ */ k(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (f) => f.stopPropagation(),
      onPointerUp: (f) => f.stopPropagation(),
      onPointerMove: (f) => f.stopPropagation(),
      children: [
        /* @__PURE__ */ h("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ h("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: Gk.map(({ name: f, rotation: p, cells: m }) => /* @__PURE__ */ h(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${p} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: m.map(({ label: y, direction: x, center: b }) => /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                tabIndex: -1,
                "aria-label": `${y} view`,
                title: `${y} view`,
                className: `pointer-events-auto flex min-w-0 cursor-pointer items-center justify-center group-hover:ring-1 group-hover:ring-inset group-hover:ring-panel-edge/40 ${a === y ? "bg-accent text-white" : ""}`,
                onPointerEnter: () => l(y),
                onPointerLeave: () => l(""),
                onClick: () => {
                  l(""), t(x);
                },
                children: b && /* @__PURE__ */ h("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: f })
              },
              y
            ))
          },
          f
        )) }) }),
        /* @__PURE__ */ k("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ h("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ h(
            yl,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ h(ee, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64",
              items: [
                ...n.map((f) => ({ label: f.name, section: "Saved views", checked: f === d, onSelect: () => r?.(f) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => u(!0) }] : [],
                ...d && o ? [{ label: `Remove ${d.name}`, onSelect: () => {
                  o(d.name);
                } }] : [],
                ...jp.map((f, p) => ({ label: f, separated: p === 0 && (n.length > 0 || !!s), onSelect: () => t(ze[f]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ h(Kk, { onSave: s, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const Zk = (e, t) => Math.min(e / 5, t / 110);
function Qk(e, t, n) {
  const i = e.diameter / 2, r = Zk(i, n);
  return [-1, 1].map((s) => {
    const o = new R().setComponent(e.axis, s), a = new le(
      new Xm(i - r / 2, i + r / 2, 96),
      new Ce({
        toneMapped: !1,
        color: 1517367,
        side: Dt,
        clippingPlanes: [t],
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        depthWrite: !1
      })
    );
    return a.position.set(...e.center).addScaledVector(o, e.depth / 2), a.quaternion.setFromUnitVectors(new R(0, 0, 1), o), a;
  });
}
const Jk = 5088255, Xs = () => Kt() ? 7189503 : 2847945, Zs = 9226495, nd = 1.5, an = Math.PI / 180, e3 = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function t3({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new ji(t / 2, 24, 16);
  if (e === "cylinder") return new Zm(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new ot(c, u));
    return new Qm(l, 40).rotateX(Math.PI / 2);
  }
  return new sa(t, n, i);
}
function Wp(e) {
  let t = [new R()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new R(...i), o)));
  return t;
}
function Qs(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new he(), r = new he(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new Ce({ color: Jk, opacity: n, ...s }), a = new qt({ color: t ? Zs : Xs(), linewidth: nd, ...s }), l = new qt({ color: t ? Zs : Xs(), linewidth: nd, ...s, opacity: 0.4 }), { motion: c } = e, u = new he();
  if (c?.kind === "hinge") {
    const d = new Br().setFromAxisAngle(new R(...e3[c.axis]), c.angle * an), f = new R(...c.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], p = new Gt().makeRotationFromEuler(new cs(d.rotate[0] * an, d.rotate[1] * an, d.rotate[2] * an, "XYZ")).multiply(new Gt().makeRotationFromEuler(new cs(f[0] * an, f[1] * an, f[2] * an))).setPosition(...d.at), m = t3(d).applyMatrix4(p), y = new wn().fromEdgesGeometry(new aa(m, 25));
    for (const x of Wp(d)) {
      const b = new le(m, o), v = new dt(y, a);
      if (b.position.copy(x), v.position.copy(x), b.renderOrder = 3, v.renderOrder = 4, r.add(b, v), c?.moves.includes(d.label)) {
        const w = new dt(y, l);
        w.position.copy(x), w.renderOrder = 4, u.add(w);
      }
    }
  }
  return i.add(r, u), i;
}
function to(e) {
  return e.updateWorldMatrix(!0, !0), new tt().setFromObject(e.children[0]);
}
function n3(e) {
  e.traverse((t) => {
    t instanceof dt && t.material.color.getHex() !== Zs && t.material.color.setHex(Xs());
  });
}
function i3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => Wp(o).map((a) => a.add(new R(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new R()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const r3 = ["x", "y", "z"], o3 = 0.25;
function _p(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new R());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function s3(e, t) {
  const n = [], i = new Gd(), r = new R();
  for (const s of e.children) {
    if (!s.isMesh || Ke(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const u = (f) => a ? a.getX(c + f) : c + f;
      i.setFromAttributeAndIndices(o.position, u(0), u(1), u(2));
      const d = [i.a, i.b, i.c];
      if (!d.some((f) => Math.abs(f.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const f of d) n.push(f.x, f.y, f.z);
    }
  }
  return n.length ? new Tn().setAttribute("position", new Lt(new Float32Array(n), 3)) : null;
}
function a3(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = _p(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new R()).toArray(),
      at: l.getCenter(new R()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: r3[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new he().add(
    Qs({ shapes: i, motion: null }, !1, o3),
    Qs({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = s3(t, l);
    if (!u) continue;
    const d = new le(u, new Ce({ color: 5088255, opacity: 0.45, side: Dt, ...a })), f = new dt(
      new wn().fromEdgesGeometry(new aa(u)),
      new qt({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, f.renderOrder = 4;
    for (const p of [d, f]) p.position.setComponent(l.axis, c * l.travel);
    o.add(d, f);
  }
  return o;
}
const l3 = 5813488;
function c3(e, t, n) {
  const i = e.length / 3, r = /* @__PURE__ */ new Map(), s = new Int32Array(i), o = [];
  for (let y = 0; y < i; y++) {
    const x = [e[3 * y], e[3 * y + 1], e[3 * y + 2]], b = x.map((w) => Math.round(w * 100)).join(), v = r.get(b);
    s[y] = v ?? o.length, v === void 0 && (r.set(b, o.length), o.push(x));
  }
  const a = o.map(() => []), l = t ? t.length : i;
  for (let y = 0; y < l; y += 3) {
    const [x, b, v] = [0, 1, 2].map((w) => s[t ? t[y + w] : y + w]);
    for (const [w, M] of [[x, b], [b, v], [v, x]]) {
      const A = Math.hypot(o[w][0] - o[M][0], o[w][1] - o[M][1], o[w][2] - o[M][2]);
      a[w].push([M, A]), a[M].push([w, A]);
    }
  }
  const c = new Float64Array(o.length).fill(1 / 0);
  let u = 0;
  o.forEach((y, x) => {
    Math.hypot(y[0] - n[0], y[1] - n[1], y[2] - n[2]) < Math.hypot(o[u][0] - n[0], o[u][1] - n[1], o[u][2] - n[2]) && (u = x);
  }), c[u] = 0;
  const d = [[0, u]], f = (y, x) => d[y][0] < d[x][0], p = (y, x) => [d[y], d[x]] = [d[x], d[y]];
  for (; d.length; ) {
    const [y, x] = d[0], b = d.pop();
    if (d.length) {
      d[0] = b;
      for (let v = 0; ; ) {
        const w = 2 * v + 1;
        if (w >= d.length) break;
        const M = w + 1 < d.length && f(w + 1, w) ? w + 1 : w;
        if (!f(M, v)) break;
        p(M, v), v = M;
      }
    }
    if (!(y > c[x])) {
      for (const [v, w] of a[x])
        if (!(y + w >= c[v])) {
          c[v] = y + w, d.push([c[v], v]);
          for (let M = d.length - 1; M && f(M, M - 1 >> 1); M = M - 1 >> 1) p(M, M - 1 >> 1);
        }
    }
  }
  const m = c.reduce((y, x) => Number.isFinite(x) ? Math.max(y, x) : y, 0) || 1;
  return Float32Array.from(s, (y) => Math.min(c[y] / m, 1));
}
function u3(e, { piece: t, from: n }) {
  const i = Oi(e, t), r = new tt();
  for (const o of Oi(e, n)) r.expandByObject(o);
  if (!i.length || r.isEmpty()) return null;
  const s = i.map((o) => {
    const a = o.geometry;
    if (!a.getAttribute("along")) {
      const u = o.worldToLocal(r.getCenter(new R()));
      a.setAttribute("along", new Lt(c3(a.getAttribute("position").array, a.index?.array ?? null, [u.x, u.y, u.z]), 1));
    }
    const l = o.material, c = l.userData.reach ??= { value: 0 };
    return l.userData.flows || (l.userData.flows = !0, l.onBeforeCompile = (u) => {
      u.uniforms.reach = c, u.uniforms.water = { value: new pt(l3) }, u.vertexShader = `attribute float along;
varying float vAlong;
${u.vertexShader}`.replace("#include <begin_vertex>", `#include <begin_vertex>
vAlong = along;`), u.fragmentShader = `uniform float reach;
uniform vec3 water;
varying float vAlong;
${u.fragmentShader}`.replace("#include <color_fragment>", `#include <color_fragment>
if (vAlong < reach) diffuseColor.rgb = water;`);
    }, l.needsUpdate = !0), c;
  });
  return (o) => s.forEach((a) => a.value = o);
}
const id = 0.6, d3 = 0.8, rd = 0.88, Jo = 2;
function f3(e) {
  const t = document.createElement("canvas");
  t.width = t.height = 240 * Jo;
  const n = t.getContext("2d");
  if (!n) return null;
  n.scale(Jo, Jo), n.fillStyle = "#000", n.fillRect(0, 0, 240, 240);
  for (const i of e)
    n.fillStyle = "color" in i ? i.color : "#fff", n.beginPath(), "circle" in i ? n.arc(...i.circle, 0, 2 * Math.PI) : "smile" in i ? n.arc(...i.smile, 0, Math.PI) : "bar" in i ? n.rect(...i.bar) : (n.font = "24px 'JetBrains Mono', monospace", n.textAlign = "center", n.fillText(i.words, 120, i.y)), n.fill();
  return t;
}
function h3(e, t, [n, i]) {
  const r = /* @__PURE__ */ new Map(), [s, o, a, l, c] = [0, 0, 0, 0, 0].map(() => new R()), u = t ? t.length : e.length / 3;
  for (let d = 0; d < u; d += 3) {
    const [f, p, m] = [s, o, a].map((M, A) => M.fromArray(e, 3 * (t ? t[d + A] : d + A)));
    c.subVectors(p, f).cross(l.subVectors(m, f));
    const y = c.length() / 2;
    if (y < 1e-6 || Math.abs(c.normalize().z) > 0.3) continue;
    const x = new R(-c.y, c.x, 0).normalize(), b = new R().crossVectors(c, x), v = [c.x, c.y, c.z, c.dot(f)].map((M) => Math.round(M * 50)).join(), w = r.get(v) ?? { facing: c.clone(), low: [1 / 0, 1 / 0], top: [-1 / 0, -1 / 0], area: 0 };
    for (const M of [f, p, m]) [M.dot(x), M.dot(b)].forEach((A, P) => {
      w.low[P] = Math.min(w.low[P], A), w.top[P] = Math.max(w.top[P], A);
    });
    w.area += y, r.set(v, w);
  }
  for (const [d, { facing: f, low: p, top: m, area: y }] of r) {
    const [x, b] = [m[0] - p[0], m[1] - p[1]];
    if (Math.abs(x - n) > id || Math.abs(b - i) > id || y < 0.7 * x * b) continue;
    const v = new R(-f.y, f.x, 0).normalize(), w = new R().crossVectors(f, v), M = Number(d.split(",").at(-1)) / 50;
    return { middle: f.clone().multiplyScalar(M).addScaledVector(v, (p[0] + m[0]) / 2).addScaledVector(w, (p[1] + m[1]) / 2), facing: f, high: b };
  }
  return null;
}
function p3(e, { piece: t, size: n, dots: i }) {
  const r = Oi(e, t).flatMap((u) => {
    const d = h3(u.geometry.getAttribute("position").array, u.geometry.index?.array ?? null, n);
    return d ? [{ mesh: u, ...d }] : [];
  }), s = r.length ? f3(i) : null, o = r.sort((u, d) => d.middle.dot(d.facing) - u.middle.dot(u.facing))[0];
  if (!s || !o) return null;
  const a = new Jm(s);
  a.colorSpace = la;
  const l = new le(new $i(o.high * rd, o.high * rd), new Ce({ map: a, toneMapped: !1 })), c = new R(-o.facing.y, o.facing.x, 0).normalize();
  return l.applyMatrix4(new Gt().makeBasis(c, new R().crossVectors(o.facing, c), o.facing).setPosition(o.middle.clone().addScaledVector(o.facing, d3))), l.position.addScaledVector(c, (n[0] - n[1]) / 2), l.raycast = () => {
  }, o.mesh.add(l), () => {
    l.removeFromParent(), a.dispose(), l.geometry.dispose(), l.material.dispose();
  };
}
const od = 2.25;
class m3 {
  constructor() {
    this.mask = new eg(1, 1, { samples: 4 }), this.flat = new Ce({ color: 16777215 }), this.pieces = new us(), this.screen = new us(), this.eye = new tg(-1, 1, 1, -1, 0, 1), this.ink = new qd({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new ot() }, color: { value: new pt() } },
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
    }), this.screen.add(new le(new $i(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new ot());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(od * t.getPixelRatio() / s.x, od * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const o of i) {
      const a = new le(o.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(o.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const g3 = 5857901, sd = 0.03, y3 = 0.2, Up = (e) => new lg(e.map(([t, n]) => new ot(t, n)));
function ad(e, t, [n, i, r, s]) {
  const o = new sg(Up(e)), a = o.getAttribute("position"), l = [];
  for (let c = 0; c < a.count; c++)
    l.push((a.getX(c) - n) / r, 1 - (a.getY(c) - i) / s), a.setZ(c, t);
  return o.setAttribute("uv", new ag(l, 2)), o;
}
function x3(e, t) {
  const n = new he();
  n.applyMatrix4(new Gt().fromArray(e.matrix));
  const i = new Ai({ map: t, metalness: 0, roughness: 0.7 }), r = (s, o) => {
    const a = new le(s, o);
    a.castShadow = !0, n.add(a);
  };
  r(ad(e.board, sd, e.picture), i);
  for (const s of e.blocks) {
    const o = new og(Up(s.outline), { depth: s.high - s.low, bevelEnabled: !1 });
    o.translate(0, 0, s.low), r(o, new Ai({ color: s.side, metalness: 0, roughness: 0.6, side: Dt })), r(ad(s.outline, s.high + sd, e.picture), i);
  }
  return n;
}
function b3(e, t, n) {
  const i = new he(), r = new ng();
  for (const s of e.faces) {
    const o = r.load(t(s.picture_url), n);
    o.colorSpace = la, o.anisotropy = 8, i.add(x3(s, o));
  }
  for (const s of e.cables) {
    const o = new ig(s.points.map((l) => new R(...l)), !1, "centripetal"), a = new le(new rg(o, s.points.length * 10, s.r, 12), new Ai({ color: Kt() && dl(new pt(s.color)) ? g3 : s.color, metalness: 0, roughness: 0.5 }));
    a.castShadow = !0, i.add(a);
  }
  return i;
}
const Hp = (e) => {
  const t = e.userData.placed;
  return t?.length ? t.map((n) => ({ place: n.piece ?? "", name: n.name, corners: n.faces * 3 })) : [{ place: e.userData.piece ? String(e.userData.piece.index) : "", corners: 1 / 0 }];
}, w3 = (e, t) => e.children.filter((n) => n.name !== "context" && !Zi(n.name) && Hp(n).some(({ place: i }) => t.case.includes(i) || t.held.includes(i))), v3 = 0.15, k3 = 0.75;
function M3(e, t, n) {
  for (const i of e.children) {
    if (!i.isMesh) continue;
    const r = Hp(i), s = r.map(
      ({ place: l, name: c }) => Zi(i.name) ? "gone" : i.name === "context" ? t.beside.includes(c ?? "") ? "held" : "gone" : t.case.includes(l) ? "case" : t.held.includes(l) ? "held" : "gone"
    );
    if (i.visible = s.some((l) => l !== "gone"), !i.visible) continue;
    const o = s.every((l) => l === "case");
    if (!i.userData.closed) {
      const l = i.material, c = r.length > 1;
      i.userData.closed = { material: l, receiveShadow: i.receiveShadow, castShadow: i.castShadow, renderOrder: i.renderOrder, planes: l.clippingPlanes, split: c };
      const u = r.map(({ place: d }, f) => {
        const p = l.clone();
        return p.clippingPlanes = [...l.clippingPlanes ?? [], ...S3(i, t.faces.find((m) => m.piece === d))], p.visible = s[f] !== "gone", s[f] !== "case" || (p.transparent = !0, p.depthWrite = !1, p.side = Dt), p;
      });
      if (c) {
        i.geometry.clearGroups();
        let d = 0;
        r.forEach(({ corners: f }, p) => {
          i.geometry.addGroup(d, f, p), d += f;
        });
      }
      i.material = c ? u : u[0];
      for (const d of i.children)
        d.material.transparent = o, d.material.clippingPlanes = u[s.indexOf("held")]?.clippingPlanes ?? l.clippingPlanes, d.renderOrder = o ? 6 : 0, d.material.needsUpdate = !0;
    }
    const a = [].concat(i.material);
    if (s.forEach((l, c) => {
      l === "case" && (a[c].opacity = 1 + (v3 - 1) * n);
    }), !!o) {
      i.receiveShadow = i.castShadow = !1, i.renderOrder = 5;
      for (const l of i.children) l.material.opacity = 1 + (k3 - 1) * n;
    }
  }
}
function S3(e, t) {
  if (!t) return [];
  const n = t.matrix, i = new R(n[8], n[9], n[10]).negate();
  return e.updateWorldMatrix(!0, !1), [new ca().setFromNormalAndCoplanarPoint(i, new R(n[12], n[13], n[14]).addScaledVector(i, y3)).applyMatrix4(e.matrixWorld)];
}
function T3(e) {
  for (const t of e.children) {
    if (!t.isMesh) continue;
    t.visible = !0;
    const n = t.userData.closed;
    if (n) {
      delete t.userData.closed;
      for (const i of [].concat(t.material)) i.dispose();
      n.split && t.geometry.clearGroups(), t.material = n.material, t.receiveShadow = n.receiveShadow, t.castShadow = n.castShadow, t.renderOrder = n.renderOrder;
      for (const i of t.children)
        Object.assign(i.material, { transparent: !1, opacity: 1, clippingPlanes: n.planes, needsUpdate: !0 }), i.renderOrder = 0;
    }
  }
}
const ld = 22;
function A3(e, t, n, [i, r], s, o, a, l) {
  const c = (p) => {
    const m = t.localToWorld(new R(...p)).project(n);
    return [(m.x + 1) / 2 * i, (1 - m.y) / 2 * r, m.z];
  }, u = [], d = t && o ? [0, 1, 2, 3, 4, 5, 6, 7].map((p) => c([o[p & 1][0], o[p >> 1 & 1][1], o[p >> 2 & 1][2]])) : [], f = d.reduce((p, m) => p + m[0], 0) / (d.length || 1);
  e.forEach((p, m) => {
    const [y, x] = [a[m], l[m]];
    if (!y || !x) return;
    const [b, v] = t ? [c(p.from), c(p.to)] : [], w = !!b && !!v && b[2] <= 1 && v[2] <= 1;
    if (y.style.visibility = x.style.visibility = w ? "visible" : "hidden", !w) return;
    const M = y.querySelector("line");
    [["x1", b[0]], ["y1", b[1]], ["x2", v[0]], ["y2", v[1]]].forEach(([z, W]) => M.setAttribute(z, String(W))), y.querySelectorAll("circle").forEach((z, W) => {
      z.setAttribute("cx", String([b, v][W][0])), z.setAttribute("cy", String([b, v][W][1]));
    });
    const [A, P] = [x.offsetWidth, x.offsetHeight], N = (b[0] + v[0]) / 2, T = (Math.abs(N - f) < 12 ? u.some(([z]) => z < f) : N > f) ? Math.max(b[0], v[0]) + ld : Math.min(b[0], v[0]) - ld - A, S = Math.max(s.left + 8, Math.min(T, s.left + s.width - A - 8));
    let V = (b[1] + v[1]) / 2 - P / 2;
    for (const [z, W, se, B] of [...u].sort((J, H) => J[1] - H[1])) S < se + 8 && z < S + A + 8 && V < B + 8 && W < V + P + 8 && (V = B + 8);
    V = Math.max(s.top + 8, Math.min(V, s.top + s.height - P - 8)), u.push([S, V, S + A, V + P]), x.style.transform = `translate(${Math.round(S)}px, ${Math.round(V)}px)`;
  });
}
const C3 = 0.42, N3 = 1.75, P3 = new R(0.4, -0.9, 2.9).normalize();
class E3 {
  constructor(t) {
    this.scene = t, this.lamp = new cg(16777215, N3), this.ground = new le(
      new $i(1, 1),
      new ug({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = C3, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = dg, t.shadowMap.enabled = !0, t.shadowMap.type = fg, t.shadowMap.autoUpdate = !1;
    const n = new hg(t), i = new vg();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new R()), r = n.getSize(new R()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(P3, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(Kt() ? 0 : 2046556), this.ground.material.opacity = Kt() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let no = null;
function D3() {
  const e = no;
  if (no = null, e && !e.getContext().isContextLost()) return e;
  e && Gp(e);
  const t = document.createElement("canvas");
  t.addEventListener("webglcontextrestored", (i) => {
    n.getContext().isContextLost() && i.stopImmediatePropagation();
  });
  const n = new pg({ canvas: t, antialias: !0, stencil: !0 });
  return n;
}
function L3(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), no ? Gp(e) : no = e;
}
function Gp(e) {
  e.forceContextLoss(), e.dispose();
}
const cd = { x: new R(1, 0, 0), y: new R(0, 1, 0), z: new R(0, 0, 1) }, R3 = 0.07, V3 = 0.32, ud = 2e-3;
function I3(e, t, n) {
  const i = new pt(e), r = dl(i), s = new le(
    new $i(1, 1),
    new qd({
      side: Dt,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new pt(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: mg,
      stencilFail: ko,
      stencilZFail: ko,
      stencilZPass: ko
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class F3 {
  constructor(t) {
    this.plane = t, this.group = new he(), this.on = !1, this.away = new ca(), this.caps = [], this.drawn = [], this.frame = new dt(new wn(), new qt({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(Gs(o), [...n.get(Gs(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const d of nk(c, this.plane)) this.follow(d, c, r);
        this.follow(new le(c.geometry, new Ce({ color: o, opacity: R3, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof dt);
        u && this.follow(new dt(u.geometry, new qt({ color: u.material.color, linewidth: 1, opacity: V3, ...i })), c, 3);
      }
      const l = I3(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - ud, Math.max(ud, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(cd[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: f } of this.drawn) f.visible = d.visible;
    const l = n.getSize(new R()).length(), c = n.getCenter(new R());
    for (const d of this.caps)
      d.scale.set(l, l, 1), d.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, d.position), d.lookAt(d.position.clone().sub(this.plane.normal));
    const u = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new wn().setPositions(u.flatMap((d, f) => [...d.toArray(), ...u[(f + 1) % 4].toArray()]));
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
    const t = this.box, n = t.getSize(new R()).length() * 0.03, [i, r] = ["x", "y", "z"].filter((s) => s !== this.axis);
    return [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, o]) => {
      const a = new R();
      return a[this.axis] = this.at, a[i] = s ? t.max[i] + n : t.min[i] - n, a[r] = o ? t.max[r] + n : t.min[r] - n, a;
    });
  }
  /** Where the handle stands on screen, the way a drag moves the cut toward the high end, and how much of the part a pixel is. */
  handle(t, n, i) {
    if (!this.on || !this.box) return null;
    const r = this.box.max[this.axis] - this.box.min[this.axis] || 1, s = (f) => {
      const p = f.clone().project(t);
      return { x: (p.x + 1) / 2 * n, y: (1 - p.y) / 2 * i, z: p.z };
    }, o = this.corners(), a = o.map((f, p) => f.clone().lerp(o[(p + 1) % 4], 0.5)).map((f) => ({ p: f, at: s(f) })).filter(({ at: f }) => f.z <= 1).sort((f, p) => p.at.x - p.at.y / 2 - (f.at.x - f.at.y / 2))[0];
    if (!a) return null;
    const l = s(a.p.clone().addScaledVector(cd[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function O3({ ref: e, section: t, onSection: n, spot: i }) {
  const r = I(null), s = () => {
    r.current = null;
  };
  return /* @__PURE__ */ h(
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
      children: /* @__PURE__ */ h("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ h("path", { d: "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" }) })
    }
  );
}
const qp = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function B3(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * qp(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function Kp(e, t, n) {
  const i = new R(...e.at), r = new R(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / qp(n))), target: t.localToWorld(i) };
}
const Yp = 1e6, dd = 10, z3 = 42, $3 = 4e3, j3 = Math.PI / 12, W3 = [0.8, 0.83], fd = 1.8, _3 = 2, hd = 0.9, U3 = 320, Cn = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function er(e, t) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  const [n, i, r, s] = t, o = (l, c, u) => 3 * (1 - l) ** 2 * l * c + 3 * (1 - l) * l ** 2 * u + l ** 3;
  let a = e;
  for (let l = 0; l < 8; l++) {
    const c = o(a, n, r) - e;
    if (Math.abs(c) < 1e-4) break;
    const u = 3 * (1 - a) ** 2 * n + 6 * (1 - a) * a * (r - n) + 3 * a ** 2 * (1 - r);
    if (Math.abs(u) < 1e-6) break;
    a -= c / u;
  }
  return o(a, i, s);
}
const pd = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, md = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function H3(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), s = n.unschedule ?? ((p) => cancelAnimationFrame(p)), o = t ? pd(t) : [], a = e ? pd(e) : [];
  for (const p of o)
    p.material.transparent = !0, p.material.opacity = 0;
  for (const p of a)
    p.material.transparent = !0, p.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let u = 0, d = !0;
  const f = () => {
    if (u = 0, !d) return;
    const p = Math.min(1, (i() - l) / c);
    for (const m of o) m.material.opacity = m.opacity * p;
    for (const m of a) m.material.opacity = m.opacity * (1 - p);
    if (n.render(), p < 1) {
      u = r(f);
      return;
    }
    d = !1, md(o), n.onDone();
  };
  return u = r(f), () => {
    d && (d = !1, u && s(u), md(o));
  };
}
const G3 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), q3 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function xl(e, t, n) {
  if (!e.controls) return !1;
  const i = new R().fromArray(t.position), r = new R().fromArray(t.target);
  if (!Cp(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new R()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Np(e.camera, n);
}
function Xp(e, t) {
  return !e.controls || !Cp(e.camera.position, e.controls.target, t) ? !1 : Np(e.camera, t);
}
function ln(e, t) {
  e.plate && (e.scene.remove(e.plate), me(e.plate), e.plate = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? Y3(e) : null, i = e.floorGrid && n === null ? t ?? X3(e) : null;
  e.plateSize = i, n !== null && (e.plate = A5(n, e.pitch), e.plate.position.z = e.part ? K3(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = T5(i, e.pitch), e.keptClear && e.plate.add(C5(e.keptClear)), e.tower && e.plate.add(N5(e.tower)), e.scene.add(e.plate));
}
function K3(e) {
  const t = new tt();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function Y3(e) {
  const { min: t, max: n } = e.part ? new tt().setFromObject(e.part) : to(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function X3(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new tt().setFromObject(e.part) : to(e.sketch)).getSize(new R()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function es(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Ep(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, si(e), Js(e);
}
function ts(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? eo(e.part, e.previewing) : null;
  uk(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  si(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = eo(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    dn(e, l), n.onSection?.(l);
  }
  e.render();
}
function Vr(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (me(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = bl(e, i);
  o.length && e.trail.add(ak(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], u = (i.marks ?? []).filter((d) => d.kind === l).sort((d, f) => Math.abs(d.at - c) - Math.abs(f.at - c))[0];
    u && e.trail.add(fl(u.where, a === "catch" ? "warn" : "fail", s * 1.2, Ae));
  }
  e.render(!0);
}
function bl(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, hk(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function Zp(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), bl(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Mn = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function gd(e, t) {
  !e.controls || !e.part || (e.leaving = Mn(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Mn(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function yd(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Mn(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? Kp(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new R(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), Xn(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const wl = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new he();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(sk(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function Qp(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (me(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(wl(e, i));
      const n = t?.gap;
      n && e.ruler.add(lk([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Ae));
    }
    e.render(!0);
  }
}
function Jp(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (me(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(wl(e, n));
    }
    e.render(!0);
  }
}
function un(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, me(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(wl(e, t, !0))), e.render(!0));
}
function xd(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, Qp(e, null), Jp(e, null), un(e, null), Vr(e, void 0, !1);
}
const Z3 = 1.1;
function Ti(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new R(), added: 0 };
}
function Js(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, Ti(e), e.explode) {
    const t = eo(e.part), n = t.getCenter(new R()).sub(e.box.getCenter(new R())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new bg()).radius / Math.sin(r) * Z3, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
const vl = (e) => !!(e.keptClear || e.tower);
function kl(e) {
  e.controls && (vl(e) && e.plateSize ? D5(e.camera, e.controls, e.plateSize) : em(e));
}
function em(e) {
  e.controls && (e.part && j5(e.part) ? Ap(e.camera, e.controls, e.part.children, e.box, Fu(e.part, Tp)) : Xi(e.camera, e.controls, e.box, e.part ? Fu(e.part, Sp) : void 0));
}
function bd(e, t) {
  if (!e.part) return;
  Ti(e), e.explode && Ep(e.part, 0), e.box = tk(e.part, vl(e)), e.size = e.box.getSize(new R()).length(), e.quiet = !0, (e.framed ? Xp(e, e.box) : t && xl(e, t, e.box)) || kl(e), e.quiet = !1, e.framed = !0;
}
function wd(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Xi(e.camera, e.controls, new tt(new R(-50, -50, 0), new R(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function Q3(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), si(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = to(e.sketch), i = n.getCenter(new R());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = to(e.sketch), e.size = e.box.getSize(new R()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? Xp(e, e.box) : t ? xl(e, t, e.box) : !1;
  o || Xi(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && Xn(e, r);
}
function ns(e, t, n) {
  e.sketch = t ? Qs(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), Q3(e, n);
}
function pi(e, t) {
  e.change && (e.root.remove(e.change), me(e.change)), e.change = t && e.part ? a3(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? _p(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), si(e));
}
function vd(e, t) {
  const { part: n, controls: i } = e;
  if (!n || !i) return;
  bi(e), Ir(e);
  const r = !e.outside;
  e.outside ??= Mn(e);
  const s = b3(t, t.url, () => e.render());
  s.position.copy(n.position), e.root.add(s);
  const o = e.inside = { group: s, raf: 0 };
  e.marks.visible = !1;
  const a = performance.now(), l = () => {
    o.raf = 0;
    const d = !r || Cn() ? 1 : Math.min(1, (performance.now() - a) / (Q.settle * 1e3));
    M3(n, t, er(d, oe.out)), e.render(), d < 1 && (o.raf = requestAnimationFrame(l));
  };
  if (l(), !r) return;
  const c = Mn(e), u = new tt(new R(...t.box[0]), new R(...t.box[1])).applyMatrix4(n.matrixWorld);
  i.stopMotion(), e.quiet = !0, Ap(e.camera, i, w3(n, t), u, new R(...t.from), W3), e.quiet = !1, Xn(e, c);
}
function Ir(e) {
  e.inside && (e.inside.raf && cancelAnimationFrame(e.inside.raf), e.root.remove(e.inside.group), e.inside.group.traverse((t) => t.material?.map?.dispose()), me(e.inside.group), e.inside = null, e.part && T3(e.part));
}
function J3(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function e4(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, J3(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, kl(e), e.quiet = !1), e.render();
  };
  if (i || Cn()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (Q.settle * 1e3));
    s(er(l, oe.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const kd = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function Xn(e, t, n) {
  const i = e.controls;
  if (!i || Cn()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = kd(t.position, t.target), o = kd(r.position, r.target), a = mn.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (Q.arrive * 1e3)), d = er(u, oe.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const f = s.turn + a * d, p = mn.lerp(s.tilt, o.tilt, d), m = new R(Math.cos(f) * Math.cos(p), Math.sin(f) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, mn.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function is(e, t, n, i) {
  if (i || Cn()) {
    if (!t) return;
    e.root.remove(t), me(t);
    return;
  }
  const r = t ?? new he();
  e.fading = {
    group: r,
    cancel: H3(t, n, {
      seconds: Q.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), me(r), e.render();
      }
    })
  };
}
function bi(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), me(t.group));
}
function t4(e) {
  const t = e.controls;
  if (!t || Cn()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new R(0, 0, 1), s = performance.now(), o = Q.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, j3 * er(l, oe.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function ea(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), me(e.purge), e.purge = null);
}
function n4(e) {
  if (!e.plate || !e.plateSize || Cn()) return !1;
  const [t, n] = e.plateSize, i = P5(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * er(a / fd, oe.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - fd - _3;
    if (r.opacity = c <= 0 ? hd : hd * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    ea(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function Md(e, t, n) {
  !t || n.current || (n.current = n4(e));
}
function i4(e, t, n, i) {
  return (e.localToWorld(new R().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function dn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Ji(e.part)));
    const n = eo(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: i4(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(Yp);
  e.render();
}
function rs(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (me(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...Qk(r, e.plane, e.size));
    }
    e.render();
  }
}
function mi(e, t, n, i) {
  for (const o of e.marks.children) me(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = ik(o.face, o.severity, e.plane, Ae);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = M5, c.add(rk(o.face, e.plane, Ae))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = fl(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Ae
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = ok(o.line, o.at, s, e.plane, Ae);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function Sd(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function os(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function si(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) Zi(n.name) && (n.visible = t);
}
function ss(e, t, n) {
  q5(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, si(e);
}
function r4(e) {
  const t = new tt();
  for (const n of e.children) {
    if (!n.isMesh || Ke(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const o4 = 10;
function zi(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function s4(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((V) => V !== o), l = t.min.toArray(), c = t.max.toArray(), u = (V) => {
    const z = e.localToWorld(new R(V[0], V[1], V[2])).project(i);
    return { x: (z.x + 1) / 2 * r, y: (1 - z.y) / 2 * s, z: z.z, world: e.localToWorld(new R(V[0], V[1], V[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let f = null;
  for (const V of [l, c])
    for (const z of [l, c]) {
      const W = (U) => {
        const G = [0, 0, 0];
        return G[o] = U[o], G[a[0]] = V[a[0]], G[a[1]] = z[a[1]], G;
      }, se = u(W(l)), B = u(W(c)), J = u(W(l.map((U, G) => (U + c[G]) / 2)));
      if (J.z > 1) continue;
      const H = n === "z" ? J.x : z === l ? -J.world.distanceTo(i.position) : -1 / 0;
      (!f || H > f.score) && (f = { a: se, b: B, mid: J, score: H, ends: [W(l), W(c)] });
    }
  if (!f) return null;
  const p = c[o] - l[o];
  let m = f.b.x - f.a.x, y = f.b.y - f.a.y;
  const x = Math.hypot(m, y);
  if (!p || x < 1) return null;
  m /= x, y /= x, (m < -0.2 || Math.abs(m) <= 0.2 && y > 0) && (m = -m, y = -y);
  const b = f.ends[0].map((V, z) => (V + f.ends[1][z]) / 2), v = (V) => {
    const z = [...b];
    z[V] += Math.sign(b[V] - (l[V] + c[V]) / 2) * p * 0.1;
    const W = u(z);
    return { k: V, away: Math.hypot(W.x - f.mid.x, W.y - f.mid.y), right: W.x - f.mid.x };
  }, M = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(v).sort((V, z) => z.right - V.right)[0], A = Math.sign(b[M.k] - (l[M.k] + c[M.k]) / 2) * p * 0.1 * a4 / Math.max(M.away, 0.5), P = f.ends.map((V) => V.map((z, W) => W === M.k ? z + A : z)), N = [f.ends[0], P[0], P[1], f.ends[1]].map(u).map((V) => [V.x, V.y]);
  let E = f.mid.x - d.x, T = f.mid.y - d.y;
  const S = Math.hypot(E, T) || 1;
  return E /= S, T /= S, {
    edge: [f.mid.x, f.mid.y],
    out: [E, T],
    dir: [m, y],
    pxPerMm: x / p,
    line: N
  };
}
const a4 = 40, yr = 14, tm = 800;
function Td(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new R();
  for (const m of Oi(e.part, t)) {
    const y = m.geometry.getAttribute("position");
    for (let x = 0; x < y.count; x += Math.ceil(y.count / tm))
      m.localToWorld(a.fromBufferAttribute(y, x)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, y, x) => Math.max(y, Math.min(m, x)), u = l.left + l.width - n.offsetWidth, d = r + yr <= u ? r + yr : i - yr - n.offsetWidth >= l.left ? i - yr - n.offsetWidth : u, f = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = zi(e.covers, c(d, l.left, u), f, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function l4(e) {
  const t = new tt();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function c4(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = zi(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const u4 = 4;
function d4(e, t, n, i) {
  const r = [], s = new R(), o = Math.ceil(t.reduce((d, f) => d + f.geometry.getAttribute("position").count, 0) / tm);
  for (const d of t) {
    const f = d.geometry.getAttribute("position");
    for (let p = 0; p < f.count; p += o)
      d.localToWorld(s.fromBufferAttribute(f, p)).project(e.camera), r.push(new ot((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new xg().setFromPoints(r).getCenter(new ot()), l = new ot(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + u4));
}
function f4(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? Zp(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, f = u[d];
    for (const S of [l.handle, l.tag]) S && (S.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: p, top: m, width: y, height: x } = e.free, b = (S, V, z, W) => zi(e.covers, Math.max(p, Math.min(S, p + y - z)), Math.max(m, Math.min(V, m + x - W)), z, W), v = l.handle.offsetWidth, w = l.handle.firstElementChild?.offsetWidth ?? v, M = d4(e, bl(e, c).meshes, f, w);
    let [A, P] = b(M.x - v / 2, M.y - v / 2, v, v);
    r && Math.hypot(A + v / 2 - r[0], P + v / 2 - r[1]) < v / 2 + 12 && (A = r[0] - v - 14);
    for (let S = 0; S < 6 && s.some(([V, z]) => Math.hypot(V - A, z - P) < v); S++) A += 12;
    s.push([A, P]);
    const N = u[Math.max(0, d - 1)], E = u[Math.min(u.length - 1, d + 1)], T = Math.atan2(E.y - N.y, E.x - N.x);
    if (l.handle.style.transform = `translate(${A}px, ${P}px) rotate(${Math.abs(T) > Math.PI / 2 ? T + Math.PI : T}rad)`, l.tag) {
      const S = P - l.tag.offsetHeight - 8, V = b(A + v / 2 - l.tag.offsetWidth / 2, S < m ? P + v + 8 : S, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(V[0])}px, ${Math.round(V[1])}px)`;
    }
  }
}
const as = ({ scenery: e = !0, explode: t }) => e && !t;
function C6(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: f, explode: p, className: m } = e, y = as(e), [x, b] = F(!1), v = x || !!e.gridfinity, w = I(null), M = I(null), A = I(null), P = I(null), N = I(null), E = I(null), T = I(e);
  T.current = e;
  const S = I(!1), V = I([]), z = I([]), W = I(/* @__PURE__ */ new WeakSet()), se = I([]), B = I(null), J = I(null), H = I(null), U = I([]), [G, Ne] = F(0), [Re, Pe] = F(null), It = I([]), ai = I([]), kt = I([]), gt = ht(() => i3(e.sketch), [e.sketch?.id]), Zt = I(gt);
  Zt.current = gt;
  const Ft = e.anchors ?? [], Qt = e.sizes ?? [];
  O(() => {
    for (const { current: g } of e.covers ?? [])
      !g || W.current.has(g) || !A.current?.watch || (W.current.add(g), A.current.watch(g));
  });
  const tr = [...Ft.map((g) => `${g.key}@${g.point.join(",")}`), ...Qt.map((g) => `${g.key}@${g.axis}`)].join("|");
  qe(() => {
    e.anchors?.length && A.current?.place();
  }, [e.anchors]), O(() => {
    A.current?.render();
  }, [tr]), O(() => {
    const g = M.current;
    if (!g) return;
    const D = new us();
    D.background = new pt(Jn().stage);
    const L = new gg(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const _ = new he(), X = new he(), [$, Z, ne, ae] = [new he(), new he(), new he(), new he()];
    _.add(X, $, Z, ne, ae), D.add(_);
    const ce = new ca(new R(0, 0, -1), Yp), Ve = new F3(ce);
    D.add(Ve.group);
    const ue = new E3(D), C = {
      renderer: null,
      scene: D,
      camera: L,
      controls: null,
      plane: ce,
      studio: ue,
      cut: Ve,
      shade: !0,
      root: _,
      rims: new he(),
      marks: X,
      ruler: $,
      picks: Z,
      hover: ne,
      over: "",
      measured: [],
      chosen: null,
      trail: ae,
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
      tower: e.tower,
      plateSize: null,
      pitch: dd,
      purge: null,
      glows: [],
      previewing: !1,
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new R(), added: 0 },
      free: { left: 0, top: 0, width: 0, height: 0 },
      freeRaf: 0,
      outline: null,
      box: new tt(),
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
      localBox: null,
      inside: null,
      outside: null
    };
    A.current = C, g.__nurbViewer = C;
    try {
      C.renderer = D3();
    } catch {
      g.setAttribute("data-nogl", "");
    }
    const Ue = C.renderer?.domElement ?? null;
    let zt, $t;
    const ci = () => {
      ue.furnish(C.renderer), C.render();
    };
    if (C.renderer && Ue) {
      C.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), C.renderer.localClippingEnabled = !0, Ue.className = "block h-full w-full";
      const { renderer: de } = C;
      ue.furnish(de), Ue.addEventListener("webglcontextrestored", ci), g.appendChild(Ue), C.controls = new Ok(L, Ue), zt = Fk(Ue, C.controls, () => {
        P.current = N.current = null;
      }), $t = Wk(g, C.controls, { wake: () => C.render(!0), whole: Pm });
    }
    const Te = () => {
      if (C.raf = 0, !C.renderer || !C.controls) return;
      const de = $t.push(), fe = C.controls.update() || de;
      fe || C.controls.stopMotion(), C.shade && (C.shade = !1, ue.cast(C.renderer, l4(C))), C.renderer.render(D, L);
      const Fe = T.current.piece;
      Fe && C.part && C.loaded === C.generation && (C.outline ??= new m3(), C.outline.draw(C.renderer, L, Oi(C.part, Fe.index), Kt() ? 15593974 : 1185825)), w.current && qk(w.current, L), C.place(), fe && C.render(!0);
    };
    C.place = () => {
      const de = g.getBoundingClientRect();
      C.covers = (T.current.covers ?? []).flatMap(({ current: He }) => {
        const De = He?.getBoundingClientRect();
        return De?.width ? [[De.left - de.left, De.top - de.top, De.bottom - de.top]] : [];
      });
      const fe = C.part?.children.find((He) => He.isMesh && !Ke(He.name));
      let Fe = null;
      for (const [He, De] of (T.current.anchors ?? []).entries()) {
        const te = V.current[He];
        if (!te) continue;
        const Oe = De.asShown ? C.part : fe, ye = Oe ? Oe.localToWorld(new R(...De.point)).project(L) : null;
        if (!ye || ye.z > 1 || !De.asShown && (C.explode || C.previewing) || C.loaded !== C.generation) {
          te.style.visibility = "hidden";
          continue;
        }
        const it = (ye.x + 1) / 2 * C.lastW, rt = C.free.left + C.free.width, Le = it > rt - U3;
        te.toggleAttribute("data-flip", Le), te.style.visibility = "visible";
        const Be = (1 - ye.y) / 2 * C.lastH;
        if (De.asShown && (Fe = [it, Be]), De.keepVisible) {
          const jt = it - (Le ? te.offsetWidth : 0), nn = Math.max(C.free.left + 10, Math.min(jt, rt - te.offsetWidth - 10)), En = C.free.top + C.free.height, Dn = Be + te.offsetHeight + 24 < En, sr = jt === nn ? 0 : Dn ? 20 : -te.offsetHeight - 10, ar = Math.max(C.free.top + 12, Math.min(Be + sr, En - te.offsetHeight - 10));
          te.style.setProperty("--pin-x", `${jt - nn}px`), te.style.setProperty("--pin-y", `${Be - ar}px`), te.style.transform = `translate(${nn}px, ${ar}px)`;
        } else
          te.style.transform = `translate(${it}px, ${Be}px)${Le ? " translateX(-100%)" : ""}`;
      }
      for (const [He, De] of (T.current.sizes ?? []).entries()) {
        const te = z.current[He], Oe = se.current[He];
        if (Oe && (Oe.style.visibility = "hidden"), !te) continue;
        const ye = !fe || !C.localBox || C.explode ? null : s4(fe, C.changeBox ?? C.localBox, De.axis, L, C.lastW, C.lastH);
        if (!ye || ye.edge[0] < 0 || ye.edge[0] > C.lastW || ye.edge[1] < 0 || ye.edge[1] > C.lastH) {
          te.style.visibility = "hidden";
          continue;
        }
        te.style.visibility = "visible", te.dataset.dx = String(ye.dir[0]), te.dataset.dy = String(ye.dir[1]), te.dataset.pxMm = String(ye.pxPerMm);
        const [it, rt] = ye.out, Le = te.offsetWidth / 2, Be = te.offsetHeight / 2;
        if (De.line && Oe) {
          const [Dm, Ln, Rn, Lm] = ye.line, [Rm, Vm, Im] = Oe.querySelectorAll("line");
          for (const [rn, fi, jl] of [[Rm, Dm, Ln], [Vm, Ln, Rn], [Im, Rn, Lm]])
            rn.setAttribute("x1", String(fi[0])), rn.setAttribute("y1", String(fi[1])), rn.setAttribute("x2", String(jl[0])), rn.setAttribute("y2", String(jl[1]));
          Oe.querySelectorAll("circle").forEach((rn, fi) => {
            rn.setAttribute("cx", String([Ln, Rn][fi][0])), rn.setAttribute("cy", String([Ln, Rn][fi][1]));
          }), Oe.style.visibility = "visible";
          const { left: Bl, top: zl, width: Fm, height: Om } = C.free, $l = zi(C.covers, Math.max(Bl + 4, Math.min((Ln[0] + Rn[0]) / 2 - Le, Bl + Fm - 2 * Le - 4)), Math.max(zl + 4, Math.min((Ln[1] + Rn[1]) / 2 - Be, zl + Om - 2 * Be - 4)), 2 * Le, 2 * Be);
          te.style.transform = `translate(${$l[0]}px, ${$l[1]}px)`;
          continue;
        }
        const jt = o4 + Math.min(it ? Le / Math.abs(it) : 1 / 0, rt ? Be / Math.abs(rt) : 1 / 0), nn = ye.edge[0] + it * jt - Le, En = ye.edge[1] + rt * jt - Be, { left: Dn, top: sr, width: ar, height: Em } = C.free, Ol = zi(C.covers, Math.max(Dn + 4, Math.min(nn, Dn + ar - 2 * Le - 4)), Math.max(sr + 4, Math.min(En, sr + Em - 2 * Be - 4)), 2 * Le, 2 * Be);
        te.style.transform = `translate(${Ol[0]}px, ${Ol[1]}px)`;
      }
      A3(T.current.rulers ?? [], C.inside ? C.part : null, L, [C.lastW, C.lastH], C.free, typeof T.current.inside == "object" ? T.current.inside?.box ?? null : null, ai.current, kt.current), Td(C, T.current.piece?.index, J.current), c4(C, H.current), f4(C, T.current.playback, U.current, H.current, Fe);
      const Ee = [];
      for (const [He, De] of Zt.current.entries()) {
        const te = It.current[He];
        if (!te) continue;
        const Oe = C.sketch?.visible ? C.sketch.localToWorld(De.point.clone()).project(L) : null, [ye, it] = [te.offsetWidth, te.offsetHeight], rt = Oe ? (Oe.x + 1) / 2 * C.lastW - ye / 2 : 0, Le = Oe ? (1 - Oe.y) / 2 * C.lastH - it / 2 : 0, Be = !!Oe && Oe.z <= 1 && Ee.every(([jt, nn, En, Dn]) => rt > En || rt + ye < jt || Le > Dn || Le + it < nn);
        te.style.visibility = Be ? "visible" : "hidden", Be && (te.style.transform = `translate(${rt}px, ${Le}px)`, Ee.push([rt - 4, Le - 4, rt + ye + 4, Le + it + 4]));
      }
    }, C.render = (de) => {
      de || (C.shade = !0), !(!C.renderer || C.raf) && (C.raf = requestAnimationFrame(Te));
    };
    const ui = (de, fe) => {
      const Fe = Math.floor(de), Ee = Math.floor(fe);
      !Fe || !Ee || Fe === C.lastW && Ee === C.lastH || (C.lastW = Fe, C.lastH = Ee, C.renderer?.setSize(Fe, Ee, !1), di(!0));
    }, di = (de) => {
      const fe = T.current.free?.current?.getBoundingClientRect(), Fe = g.getBoundingClientRect(), Ee = fe?.width && fe.height ? { left: fe.left - Fe.left, top: fe.top - Fe.top, width: fe.width, height: fe.height } : { left: 0, top: 0, width: C.lastW, height: C.lastH }, He = (T.current.covers ?? []).flatMap(({ current: De }) => {
        const te = De?.getBoundingClientRect();
        return te?.width && te.height > Ee.height * (C.beside ? 0.28 : 0.34) ? [te.left - Fe.left - 16 - Ee.left] : [];
      });
      C.beside = He.length > 0, fe && (Ee.width = Math.max(Ee.width / 2, Math.min(Ee.width, ...He))), fe && (g.style.setProperty("--free-left", `${Ee.left}px`), g.style.setProperty("--free-bottom", `${C.lastH - Ee.top - Ee.height}px`)), e4(C, Ee, !!T.current.camera || C.touched || !!C.nudgeRaf || !!C.before, de || !C.free.width);
    }, en = new ResizeObserver((de) => {
      const fe = de[de.length - 1].contentRect;
      ui(fe.width, fe.height);
    });
    en.observe(g), ui(g.clientWidth, g.clientHeight);
    const Ie = T.current.free?.current, tn = Ie ? new ResizeObserver(() => {
      g.clientWidth === C.lastW && g.clientHeight === C.lastH && di(!1);
    }) : null;
    Ie && tn?.observe(Ie), C.watch = (de) => tn?.observe(de);
    const Ll = C.report = () => {
      C.camTimer = null, C.controls && T.current.onCamera?.({
        position: C.camera.position.toArray(),
        target: C.controls.target.toArray()
      });
    }, bo = () => {
      C.before && (C.before = null, T.current.onTurned?.());
    }, Rl = () => {
      C.render(!0), !(C.quiet || !C.part && !C.sketch) && (C.touched = !0, Pe(null), bo(), C.camTimer && clearTimeout(C.camTimer), C.camTimer = setTimeout(Ll, 250));
    };
    C.controls?.addEventListener("change", Rl);
    function Pm(de) {
      if (!C.controls || !(C.part || C.sketch)) return;
      const fe = Mn(C), Fe = fe.position.clone().sub(fe.target);
      C.controls.stopMotion(), C.quiet = !0, Ti(C), de && !vl(C) ? Xi(C.camera, C.controls, C.box, Fe) : kl(C), Js(C), C.quiet = !1, C.touched = !0, Pe(null), bo(), Xn(C, fe, C.report);
    }
    const Vl = () => {
      C.hand = !0, C.nudgeRaf && (cancelAnimationFrame(C.nudgeRaf), C.nudgeRaf = 0, C.quiet = !1, bo());
    }, Il = () => {
      C.hand = !!C.controls?.hasPointer() || !!$t?.holds();
    };
    C.controls?.addEventListener("start", Vl), C.controls?.addEventListener("end", Il);
    const Fl = new MutationObserver(() => {
      D.background = new pt(Jn().stage), C.plate && ln(C, C.plateSize), C.sketch && n3(C.sketch), Vr(C, C.previewing || T.current.trail ? T.current.playback : void 0, T.current.trail), ue.tint(), C.render();
    });
    return Fl.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Fl.disconnect(), en.disconnect(), tn?.disconnect(), C.freeRaf && cancelAnimationFrame(C.freeRaf), C.outline?.dispose(), C.raf && cancelAnimationFrame(C.raf), C.nudgeRaf && cancelAnimationFrame(C.nudgeRaf), C.camTimer && (clearTimeout(C.camTimer), Ll()), C.generation++, C.targetGeneration++;
      for (const de of [C.rims, C.ruler, C.picks, C.hover, C.trail]) me(de);
      C.controls?.removeEventListener("change", Rl), C.controls?.removeEventListener("start", Vl), C.controls?.removeEventListener("end", Il), zt?.(), $t?.leave(), C.controls?.dispose(), Ve.dispose(), ue.dispose(), ea(C);
      for (const de of X.children) me(de);
      bi(C), Ir(C), C.part && me(C.part), C.sketch && me(C.sketch), C.change && me(C.change), C.ghost && (C.ghost.geometry.dispose(), C.ghost.material.dispose()), C.plate && me(C.plate), Ue?.removeEventListener("webglcontextrestored", ci), C.renderer && L3(C.renderer), delete g.__nurbViewer, A.current = null;
    };
  }, []), O(() => {
    const g = A.current;
    if (!g || !g.controls) return;
    const D = ++g.generation;
    bi(g);
    const L = () => {
      g.part && (g.root.remove(g.part), g.ghost && g.part.remove(g.ghost), me(g.part), g.part = null, g.localBox = null);
    };
    if (!t && !e.comparison) {
      xd(g), L(), pi(g, null), Bt(g, null), g.pieces = 0, T.current.onPieces?.([]), ln(g, T.current.bed), wd(g), g.cut.detach(), mi(g, [], null, null), dn(g, T.current.section);
      return;
    }
    const _ = new Wl();
    (e.comparison ? _.parseAsync(Uint8Array.from(atob(e.comparison.glb), ($) => $.charCodeAt(0)).buffer, "") : _.loadAsync(t)).then(($) => {
      if (D !== g.generation) {
        me($.scene);
        return;
      }
      const Z = $5($.scene, g.plane, Ae);
      if (g.loaded = D, g.loadedUrl = t ?? void 0, !Z.children.length) {
        L(), me(Z), g.cut.detach(), mi(g, [], null, null), dn(g, T.current.section);
        return;
      }
      xd(g);
      const ne = g.part;
      ne && g.ghost && ne.remove(g.ghost), g.ghost && Z.add(g.ghost), os(Z, as(T.current)), T.current.comparison && Sd(Z, T.current.comparison.layer), g.hardware = T.current.hardware ?? !0, T.current.seeThrough && Ko(Z, !0), g.root.add(Z, g.rims), g.part = Z, g.localBox = r4(Z), pi(g, null), Bt(g, null);
      const ae = G5(Z);
      g.pieces = ae.length, ss(g, Z, T.current.hiddenPieces ?? []), bd(g, T.current.camera), es(g, T.current.explode ?? 0, T.current.up), g.posed = "", ts(g, T.current.playback, { ...T.current, section: null }), Vr(g, T.current.playback, T.current.trail), T.current.onPieces?.(ae), Ne((C) => C + 1), ln(g, T.current.bed), Md(g, T.current.purge, S), E.current = T.current.camera ?? null, pi(g, T.current.change), g.cut.detach(), dn(g, T.current.section), rs(g, T.current), mi(g, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges);
      const ce = g.sketch;
      ns(g, T.current.sketch, null);
      const Ve = ne && ce ? new he().add(ne, ce) : ne ?? ce;
      Ve && (g.root.add(Ve), is(g, Ve, Z, !!T.current.instantSwap));
      const { inside: ue } = T.current;
      ue && ue !== "soon" ? vd(g, ue) : Ir(g), T.current.follow && (gd(g, !0), yd(g, T.current.follow, T.current.onTurned)), g.render();
    }).catch(($) => {
      if (D !== g.generation) return;
      pi(g, T.current.change), T.current.comparison?.failed();
      const Z = g.sketch;
      ns(g, T.current.sketch, null), is(g, Z, g.sketch, !0), g.render(), console.warn(`ViewerIsland: could not load ${t}`, $);
    });
  }, [t, e.comparison?.glb]), O(() => {
    const g = A.current;
    !g || !e.comparison || (Sd(g.part, e.comparison.layer), g.render());
  }, [e.comparison?.layer]), O(() => {
    const g = A.current;
    if (!g) return;
    const { sketch: D } = T.current;
    if (t && g.loaded !== g.generation || !D && !g.sketch) return;
    bi(g);
    const L = g.sketch;
    ns(g, D, T.current.camera), g.part || ln(g, T.current.bed), is(g, L, g.sketch, !1), g.render();
  }, [e.sketch?.id]);
  const nr = JSON.stringify(e.change ?? null);
  O(() => {
    const g = A.current;
    !g || t && g.loaded !== g.generation || !e.change && !g.change || (pi(g, e.change), g.render());
  }, [nr]);
  const at = (i ?? [0, 0, 0]).join(",");
  O(() => {
    const g = A.current;
    if (!g || !g.controls) return;
    const D = ++g.targetGeneration;
    if (g.ghost && (g.ghost.parent?.remove(g.ghost), g.ghost.geometry.dispose(), g.ghost.material.dispose(), g.ghost = null), !n) {
      g.render();
      return;
    }
    new Wl().loadAsync(n).then((L) => {
      if (D !== g.targetGeneration) {
        me(L.scene);
        return;
      }
      const _ = q3(L.scene);
      if (!_) return;
      _.attributes.normal || _.computeVertexNormals();
      const X = new le(
        _,
        new Ai({
          color: Ae.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Dt,
          clippingPlanes: [g.plane]
        })
      );
      X.name = "target";
      const $ = at.split(",").map(Number);
      X.position.set($[0], $[1], $[2]), g.ghost = X, g.part?.add(X), g.render();
    }).catch(() => {
    });
  }, [n, at]), qe(() => {
    const g = A.current;
    g && rs(g, T.current);
  }, [t, e.holes, e.activeSize]), qe(() => {
    P.current = N.current = null, M.current && (M.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Nn = e.follow?.id;
  qe(() => {
    const g = A.current;
    g && gd(g, !!Nn);
  }, [Nn]);
  const Pn = I(e.posedBy);
  qe(() => {
    const g = A.current;
    if (!g) return;
    const D = g.loadedUrl === t ? e.playback : void 0, L = Pn.current !== e.posedBy;
    L && !Pn.current && (g.recut = g.cut.keep()), L && !e.posedBy && (g.recut?.(), g.recut = null), Pn.current = e.posedBy, ts(g, D, L ? { ...T.current, section: null } : T.current), Vr(g, D, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), qe(() => {
    const g = A.current;
    g && Qp(g, e.measurement);
  }, [e.measurement]), qe(() => {
    const g = A.current;
    g && Jp(g, e.selected);
  }, [e.selected]), O(() => {
    const g = A.current;
    g && !e.measuring && un(g, null);
  }, [e.measuring]), O(() => {
    const g = A.current;
    !g || g.loaded !== g.generation || mi(g, r ?? [], s, o);
  }, [r, s, o]), O(() => {
    const g = A.current;
    g && (os(g.part, y), g.render());
  }, [y]), O(() => A.current?.render(!0), [e.motionHandles]), O(() => {
    const g = A.current;
    g && (g.hardware = e.hardware ?? !0, si(g), g.render());
  }, [e.hardware]), O(() => {
    const g = A.current;
    g && (g.floorGrid = e.floorGrid ?? !0, g.openFloor = !!e.openFloor, g.keptClear = e.keptClear, g.tower = e.tower, g.floorGrid || ea(g), ln(g, a), wd(g), g.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear), JSON.stringify(e.tower)]);
  const ir = !!e.seeThrough;
  O(() => {
    const g = A.current;
    g?.part && (bi(g), Ko(g.part, ir), g.render());
  }, [ir]);
  const rr = typeof e.inside == "string" ? e.inside : e.inside?.id;
  O(() => {
    const g = A.current;
    if (!g || t && g.loaded !== g.generation) return;
    const { inside: D } = T.current;
    if (D && D !== "soon") return vd(g, D);
    if (!(!g.controls || !g.inside && !g.outside)) {
      if (Ir(g), g.part && (Ko(g.part, !!T.current.seeThrough), ss(g, g.part, T.current.hiddenPieces ?? []), os(g.part, as(T.current))), g.outside && !D) {
        const L = Mn(g);
        g.quiet = !0, g.camera.position.copy(g.outside.position), g.controls.target.copy(g.outside.target), g.controls.update(), g.quiet = !1, g.outside = null, Xn(g, L);
      }
      g.render();
    }
  }, [rr]);
  const Ot = I(d);
  O(() => {
    const g = A.current, D = Ot.current;
    Ot.current = d, !(!g || d === void 0 || d === D || g.before) && t4(g);
  }, [d]), O(() => {
    const g = A.current;
    g && Md(g, f, S);
  }, [f, a?.[0], a?.[1]]), O(() => {
    let g = null;
    const D = () => {
      b(!0), g && clearTimeout(g), g = setTimeout(() => b(!1), $3);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), g && clearTimeout(g);
    };
  }, []), O(() => {
    const g = A.current;
    g && (g.pitch = v ? z3 : dd, ln(g, T.current.bed), g.render());
  }, [v]);
  const Al = (l ?? [0, 0, 1]).join(",");
  O(() => {
    const g = A.current;
    if (!g) return;
    const D = new R(...Al.split(",").map(Number)).normalize();
    g.root.quaternion.setFromUnitVectors(D, new R(0, 0, 1)), g.root.updateMatrixWorld(!0), g.part && (bd(g, T.current.camera), es(g, g.explode, T.current.up), ln(g, T.current.bed), dn(g, T.current.section), rs(g, T.current), mi(g, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges)), g.render();
  }, [Al]), O(() => {
    const g = A.current;
    if (g) {
      g.measured.length && g.explode !== (p ?? 0) && T.current.onMeasure?.(null), es(g, p ?? 0, T.current.up), !p && g.loadedUrl === t && ts(g, T.current.playback, { ...T.current, section: null });
      for (const D of g.picks.children) D.matrixWorldNeedsUpdate = !0;
    }
  }, [p]), O(() => {
    const g = A.current;
    g && dn(g, c);
  }, [c]);
  const xo = e.screen ? JSON.stringify(e.screen) : null;
  O(() => {
    const g = A.current, D = xo && g?.part ? p3(g.part, JSON.parse(xo)) : null;
    if (!(!g || !D))
      return g.render(!0), () => {
        D(), A.current === g && g.render(!0);
      };
  }, [xo, G]);
  const Jt = e.flow ?? null;
  O(() => {
    const g = A.current, D = Jt && g?.part ? u3(g.part, Jt) : null;
    if (!g || !D || !Jt) return;
    let L = 0;
    const _ = performance.now(), X = Cn(), $ = () => {
      D(X ? 1.01 : Math.min((performance.now() - _) / (Jt.seconds * 1e3), 1) * 1.01), g.render(), !X && performance.now() - _ < Jt.seconds * 1e3 && (L = requestAnimationFrame($));
    };
    $();
    const Z = setTimeout(() => {
      D(0), g.render();
    }, Jt.seconds * 1e3 + 600);
    return () => {
      cancelAnimationFrame(L), clearTimeout(Z), D(0), A.current === g && g.render();
    };
  }, [Jt?.key]);
  const Tm = (e.hiddenPieces ?? []).join(",");
  O(() => {
    const g = A.current;
    g?.part && (ss(g, g.part, T.current.hiddenPieces ?? []), dn(g, T.current.section));
  }, [Tm]), O(() => {
    const g = A.current;
    g && yd(g, T.current.follow, T.current.onTurned);
  }, [Nn]), qe(() => {
    const g = A.current;
    g && (Td(g, e.piece?.index, J.current), g.render());
  }, [e.piece]);
  const Cl = !!e.onPick || !!e.measuring;
  O(() => {
    const g = A.current;
    g && Cl && Bt(g, null);
  }, [Cl]), O(() => {
    const g = A.current;
    if (!g || !(g.part || g.sketch) || !u || G3(u, E.current) || (E.current = u, g.before)) return;
    g.nudgeRaf && cancelAnimationFrame(g.nudgeRaf), g.nudgeRaf = 0, g.quiet = !0;
    const D = xl(g, u, g.box);
    g.quiet = !1, D && g.render();
  }, [u]);
  function Am(g) {
    const D = A.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), Ti(D), g === "home")
        em(D);
      else {
        const L = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(g), g[0] === 0 && g[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(L).add(D.controls.target), D.controls.update();
      }
      Js(D);
    }
  }
  function Cm(g) {
    const D = A.current;
    if (!D?.controls || !D.part) return;
    const L = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), Ti(D);
    const { position: _, target: X } = Kp(g, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(_), D.controls.target.copy(X), D.controls.update(), D.quiet = !1, D.touched = !0, D.before && (D.before = null, T.current.onTurned?.()), Xn(D, L, () => {
      Pe(g.name), D.report();
    }), D.render(!0);
  }
  function Nl() {
    const g = A.current;
    g?.before && (g.nudgeRaf && cancelAnimationFrame(g.nudgeRaf), g.nudgeRaf = 0, g.quiet = !1, g.before = null, T.current.onTurned?.());
  }
  const li = (g, D) => {
    const L = M.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const _ = new yg();
    return _.setFromCamera(
      new ot((g.clientX - L.left) / L.width * 2 - 1, -((g.clientY - L.top) / L.height) * 2 + 1),
      D.camera
    ), _;
  };
  function or(g, D, L, _ = !1, X = L) {
    const $ = (g.part?.children ?? []).filter((C) => C.isMesh && C.visible), Z = (C) => !g.cut.on || g.plane.distanceToPoint(C.point) >= 0, ne = D.intersectObjects($.filter((C) => !Ke(C.name)), !1).find(Z), ae = X ? D.intersectObjects($.filter((C) => C.name === "context"), !1).find(Z) : void 0, ce = ae && (!ne || ae.distance < ne.distance) ? ae : ne, Ve = (C) => 2 * Math.tan(mn.degToRad(g.camera.fov / 2)) * C / (g.free.height || g.lastH || 1);
    if (g.part && !g.cut.on) {
      const C = wk(D.ray.clone().applyMatrix4(g.part.matrixWorld.clone().invert()), $.filter((zt) => !Ke(zt.name)));
      if (C && (!ce || ce.distance > C.far && C.found.feature.across < Ve(C.far) * 40)) return C.found;
    }
    if (!ce?.face || ce.faceIndex == null) return null;
    const ue = Ve(g.camera.position.distanceTo(ce.point));
    return Bi(ce.object, ce.faceIndex, ce.object.worldToLocal(ce.point.clone()), ce.face.normal, L ? ue * (_ ? 14 : 7) : 0, ce === ne ? "part" : "object");
  }
  function Pl(g, D, L) {
    const _ = L ?? or(g, D, !1, !1, !0);
    if (!_) return null;
    const X = _.feature.on === "object" || ["spot", "curved"].includes(_.feature.kind), $ = X ? bk(_) : _, Z = X ? [$] : vk($, g.part.children.filter((ae) => ae.isMesh && !Ke(ae.name))), ne = `${$.mesh.uuid}:${$.shape.slice(0, 9).join()}`;
    return g.chosen = { id: ne, found: Z }, { ...$.feature, id: ne, count: Z.length };
  }
  function Nm(g, D, L) {
    if (or(g, D, !1)?.feature.kind === "hole") return null;
    const _ = (g.part?.children ?? []).filter((ne) => ne.isMesh && ne.visible && !Ke(ne.name)), X = (g.part?.children ?? []).filter((ne) => ne.isMesh && ne.visible && ne.name === "context"), $ = D.intersectObjects([..._, ...X], !1).find((ne) => !g.cut.on || g.plane.distanceToPoint(ne.point) >= 0);
    if (!$?.face || $.faceIndex == null || $.object.name === "context") return null;
    const Z = 2 * Math.tan(mn.degToRad(g.camera.fov / 2)) * g.camera.position.distanceTo($.point) / (g.free.height || g.lastH || 1);
    return Lk(_, $.object, $.faceIndex, $.object.worldToLocal($.point.clone()), $.face.normal, Z * (L ? 14 : 7));
  }
  function El(g, D) {
    const L = (g.part?.children ?? []).filter(($) => $.isMesh && $.visible && !Ke($.name)), _ = D.intersectObjects(L, !1)[0];
    if (!_?.face) return;
    const X = _.object.userData.piece?.index;
    return Vk(L.filter(($) => $.userData.piece?.index === X), {
      mesh: _.object,
      point: _.object.worldToLocal(_.point.clone()),
      normal: _.face.normal
    });
  }
  function Dl(g, D) {
    const L = T.current.playback;
    if (!L || !D || !g.part || g.loadedUrl !== t || g.loaded !== g.generation) return;
    const _ = D.intersectObjects(g.part.children.filter((Z) => Z.visible && Z.isMesh), !1).find((Z) => !g.cut.on || g.plane.distanceToPoint(Z.point) >= 0), X = _?.object.userData.piece;
    if (!_ || !X) return;
    const $ = L.tracks.findIndex((Z) => Z.pieces.includes(X.index));
    if ($ >= 0) return { index: $, piece: X, point: _.point };
  }
  const Bt = (g, D, L, _ = "") => {
    const X = B.current, $ = M.current?.getBoundingClientRect();
    if (X && $ && D && L) {
      X.textContent = Qe(D) + _;
      const Z = Math.min(L.clientX - $.left + 14, $.width - X.offsetWidth - 8), ne = Math.min(L.clientY - $.top + 14, $.height - X.offsetHeight - 8);
      X.style.transform = `translate(${Z}px, ${ne}px)`, X.style.visibility = "visible";
    } else X && (X.style.visibility = "hidden");
    M.current && (M.current.style.cursor = D ? "pointer" : ""), !(D === g.lit || !g.part) && (g.lit = D, ek(g.part, D), g.render(!0));
  };
  return /* @__PURE__ */ k(
    "div",
    {
      ref: M,
      className: K("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", m),
      onPointerDown: (g) => {
        const D = A.current, L = T.current.playback;
        if (P.current = null, N.current = g.isPrimary === !1 || D?.controls?.enabled === !1 ? null : [g.clientX, g.clientY], !N.current || !L || !D?.part || g.target !== D.renderer?.domElement || g.button !== 0 || g.shiftKey || g.ctrlKey || g.metaKey) return;
        const _ = Dl(D, li(g, D));
        if (!_) return;
        D.controls?.stopMotion();
        const X = L.tracks[_.index], { width: $, height: Z } = g.currentTarget.getBoundingClientRect();
        P.current = {
          id: g.pointerId,
          origin: new ot(g.clientX, g.clientY),
          index: _.index,
          active: !1,
          start: X === L.track ? L.frame : X.positions.indexOf(X.at),
          path: fk(X, _.piece.index, _.point, D.part, D.camera, $, Z)
        };
      },
      onLostPointerCapture: () => {
        P.current = null;
      },
      onPointerCancel: () => {
        P.current = N.current = null;
      },
      onPointerMove: (g) => {
        const D = A.current, L = P.current, { onPiece: _, onPick: X, playback: $ } = T.current;
        if (L && $ && L.id === g.pointerId) {
          const ae = new ot(g.clientX, g.clientY).sub(L.origin);
          if (!L.active) {
            if (ae.length() <= 5) return g.stopPropagation();
            if (N.current = null, D && Bt(D, null), Math.abs(ae.cross(L.path)) > Math.abs(ae.dot(L.path))) {
              P.current = null;
              return;
            }
            L.active = !0, g.currentTarget.style.cursor = "grabbing";
          }
          g.stopPropagation();
          const ce = $.tracks[L.index], Ve = ce.positions.length - 1, ue = Math.round(ae.dot(L.path) / L.path.lengthSq() * Ve);
          Nl(), $.seek(ce, Math.max(0, Math.min(Ve, L.start + ue)), !0);
          return;
        }
        if (T.current.onSide) {
          if (!D?.part || g.buttons || g.target !== D.renderer?.domElement) return;
          const ae = li(g, D);
          return un(D, ae && El(D, ae) || null);
        }
        if (T.current.measuring) {
          if (!D?.part || g.buttons || g.target !== D.renderer?.domElement) return;
          const ae = li(g, D);
          return un(D, ae && or(D, ae, !0));
        }
        if (!D?.part || !D.pieces || !_ && !$ || X || g.buttons) return;
        const Z = li(g, D), ne = Dl(D, Z);
        ne ? (Bt(D, ne.piece.part || null, g, " · Drag to move"), g.currentTarget.style.cursor = "grab") : Bt(D, Z && _ && $u(D.part, Z, D.plane, D.cut.on)?.part || null, g);
      },
      onPointerLeave: () => {
        const g = A.current;
        g && (Bt(g, null), un(g, null));
      },
      onPointerUp: (g) => {
        P.current && (g.currentTarget.style.cursor = ""), P.current = null;
        const D = N.current;
        N.current = null;
        const L = A.current, { onHighlight: _, onPick: X, onPiece: $, measuring: Z, onMeasure: ne, onSelect: ae, onSide: ce, onHand: Ve } = T.current;
        if (!D || !L || !_ && !X && !$ && !Z && !ae && !ce || Math.hypot(g.clientX - D[0], g.clientY - D[1]) > 5) return;
        const ue = li(g, L);
        if (!ue) return;
        if (ce) {
          if (g.button !== 0 || L.loaded !== L.generation) return;
          const Te = El(L, ue);
          return Te === void 0 ? void 0 : (un(L, null), ce(Te && { normal: Te.feature.normal, piece: Te.feature.piece }));
        }
        if (Z) {
          if (g.button !== 0 || L.loaded !== L.generation) return;
          const Te = or(L, ue, !0, g.pointerType === "touch");
          if (!Te) return;
          L.measured = L.measured.length === 1 ? [L.measured[0], Te] : [Te], un(L, null), ne?.(Ck(L.measured[0], L.measured[1], L.explode > 0 || L.previewing));
          return;
        }
        if (X) {
          if (g.button !== 0 || L.loaded !== L.generation) return;
          const Te = (L.part?.children ?? []).filter((Ie) => Ie.isMesh && Ie.visible), ui = (Ie) => !L.cut.on || L.plane.distanceToPoint(Ie.point) >= 0, di = ue.intersectObjects(Te.filter((Ie) => !Ke(Ie.name)), !1).find(ui), en = di ?? ue.intersectObjects(Te.filter((Ie) => Ie.name === "context"), !1).find(ui);
          if (en?.face) {
            const Ie = en.object.worldToLocal(en.point.clone()), tn = en.face.normal;
            X({ point: [Ie.x, Ie.y, Ie.z], normal: [tn.x, tn.y, tn.z], on: di ? "part" : "object" });
          }
          return;
        }
        const C = L.marks.visible ? ue.intersectObjects(L.glows, !1).find((Te) => !L.cut.on || L.plane.distanceToPoint(Te.point) >= 0) : void 0, Ue = g.shiftKey;
        if (C && !Ue) {
          _?.(C.object.userData.finding);
          return;
        }
        const zt = $ && L.part ? $u(L.part, ue, L.plane, L.cut.on) : null, $t = Ve && g.button === 0 && L.loaded === L.generation ? Nm(L, ue, g.pointerType === "touch") : null;
        Ve?.(!Ue && $t?.spot || null, zt);
        const ci = $t?.spot.kind === "round" ? $t.found : void 0;
        if (zt && $ && !Ue) {
          Bt(L, null), $(zt, L.loaded === L.generation ? Pl(L, ue, ci) : null);
          return;
        }
        if ($?.(null), ae && g.button === 0 && L.loaded === L.generation) {
          const Te = Pl(L, ue, ci);
          (Te || !Ue) && ae(Te, Ue);
        }
        _?.(null);
      },
      children: [
        Ft.map((g, D) => /* @__PURE__ */ h(
          "div",
          {
            ref: (L) => {
              V.current[D] = L;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            children: g.node
          },
          g.key
        )),
        Qt.some((g) => g.line) ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: Qt.map((g, D) => /* @__PURE__ */ k("g", { ref: (L) => {
          se.current[D] = L;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, g.key)) }) : null,
        Qt.map((g, D) => /* @__PURE__ */ h(
          "div",
          {
            ref: (L) => {
              z.current[D] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            onWheel: (L) => M.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", L.nativeEvent)),
            children: g.node
          },
          g.key
        )),
        e.rulers?.length ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: e.rulers.map((g, D) => /* @__PURE__ */ k("g", { ref: (L) => {
          ai.current[D] = L;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, g.key)) }) : null,
        e.rulers?.map((g, D) => /* @__PURE__ */ h("div", { ref: (L) => {
          kt.current[D] = L;
        }, className: "pointer-events-none absolute top-0 left-0 z-10", style: { visibility: "hidden" }, children: g.node }, g.key)),
        e.piece ? /* @__PURE__ */ h(
          "div",
          {
            ref: J,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (g) => g.stopPropagation(),
            onPointerUp: (g) => g.stopPropagation(),
            onPointerMove: (g) => g.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        gt.map(({ text: g }, D) => /* @__PURE__ */ h(
          "div",
          {
            ref: (L) => {
              It.current[D] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: g
          },
          g
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((g, D) => /* @__PURE__ */ h(
          gk,
          {
            ref: (L) => {
              U.current[D] = L;
            },
            track: g,
            frame: g === e.playback.track ? e.playback.frame : g.positions.indexOf(g.at),
            path: () => A.current ? Zp(A.current, g) : [],
            onSeek: (L) => {
              Nl(), T.current.playback?.seek(g, L, !0);
            }
          },
          D
        )),
        c && e.onSection ? /* @__PURE__ */ h(
          O3,
          {
            ref: H,
            section: c,
            onSection: e.onSection,
            spot: () => {
              const g = A.current;
              return g ? g.cut.handle(g.camera, g.lastW, g.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ h(
          "div",
          {
            ref: B,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ k(
          "div",
          {
            className: K("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              v && e.floorGrid !== !1 && /* @__PURE__ */ h("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ k("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ h("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ h(
                Xk,
                {
                  cube: w,
                  snap: Am,
                  views: e.views,
                  at: Re,
                  onView: Cm,
                  onSave: e.onSaveView && t ? async (g) => {
                    const D = A.current;
                    !D?.controls || !D.part || (await e.onSaveView?.(B3(g, D.part, D.camera, D.controls.target)), Pe(g));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (g) => {
                    await e.onRemoveView?.(g), Pe(null);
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
const h4 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function p4(e, t) {
  return `${Gh(e, t)} ${t ?? "mm"}`;
}
function m4(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function N6({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ h("div", { className: "chrome border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ k("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ h(Ad, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ h(Ad, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ h("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ k("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${h4[e.joint]}` : null
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ h(be, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ k("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        m4(e.meshes)
      ] })
    ) : null
  ] });
}
function Ad({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ k("span", { className: K("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ h("span", { className: "mono-value font-normal", children: p4(t, n) })
  ] });
}
const nm = oa(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = I(null);
  return Hd(l, () => c.current), Op(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : ua(
    /* @__PURE__ */ h(
      "div",
      {
        ref: c,
        style: { width: n },
        className: K("fixed overflow-y-auto", s),
        ...a,
        children: o
      }
    ),
    document.body
  );
}), im = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], rm = "nurb.exportFormat";
function g4() {
  try {
    const e = localStorage.getItem(rm);
    if (im.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function P6({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = F(g4), [c, u] = F(!1), [d, f] = F(null), [p, m] = F(null), y = I(null), x = I(null), b = I(null), v = I(null), w = I(0);
  Hd(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => b.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const M = I({ partId: t, revision: r, runId: s });
  O(() => {
    const E = M.current;
    E.partId === t && Object.is(E.revision, r) && Object.is(E.runId, s) || (M.current = { partId: t, revision: r, runId: s }, w.current += 1, f(null), m(null));
  }, [t, r, s]), O(() => {
    if (!c) return;
    const E = (S) => {
      const V = S.target;
      y.current?.contains(V) || v.current?.contains(V) || u(!1);
    }, T = (S) => {
      if (S.key === "Escape") {
        u(!1), x.current?.focus();
        return;
      }
      if (S.key !== "ArrowDown" && S.key !== "ArrowUp") return;
      const V = Array.from(b.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (V.length === 0) return;
      S.preventDefault();
      const z = S.key === "ArrowDown" ? 1 : -1, W = V.indexOf(document.activeElement), se = W === -1 ? z === 1 ? 0 : V.length - 1 : (W + z + V.length) % V.length;
      V[se].focus();
    };
    return document.addEventListener("pointerdown", E), document.addEventListener("keydown", T), () => {
      document.removeEventListener("pointerdown", E), document.removeEventListener("keydown", T);
    };
  }, [c]);
  const A = async (E, T) => {
    const S = ++w.current;
    f(E), m(null);
    try {
      await T(), S === w.current && u(!1);
    } catch (V) {
      if (S !== w.current) return;
      m(V instanceof Error ? V.message : "The download did not finish."), u(!0);
    } finally {
      S === w.current && f(null);
    }
  }, P = (E) => A(E, () => n(E)), N = (E) => {
    l(E);
    try {
      localStorage.setItem(rm, E);
    } catch {
    }
    P(E);
  };
  return /* @__PURE__ */ k("div", { ref: y, className: "relative flex-1", children: [
    /* @__PURE__ */ k("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-on-accent has-[button:disabled:last-child]:bg-raised has-[button:disabled:last-child]:text-muted", children: [
      /* @__PURE__ */ k(
        "button",
        {
          type: "button",
          disabled: i || d !== null,
          title: o ? `Saves a 3MF to Downloads and opens it in ${o.name}` : void 0,
          onClick: () => {
            o ? A("slicer", o.open) : P(a);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: [
            o ? null : /* @__PURE__ */ h(ee, { name: "download" }),
            d ? "Preparing…" : o ? `Open in ${o.name}` : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ h(
        "button",
        {
          ref: x,
          type: "button",
          disabled: i,
          "aria-haspopup": "menu",
          "aria-expanded": c,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => u((E) => !E),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-on-accent/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ k(
      nm,
      {
        ref: v,
        anchor: x,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ h("span", { className: "text-label text-muted", children: o ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: nl(r) }) : null
          ] }),
          p ? /* @__PURE__ */ k("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ h("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ h("p", { className: "mt-0.5", children: p })
          ] }) : null,
          /* @__PURE__ */ k(
            "div",
            {
              ref: b,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                im.map((E) => {
                  const T = d === E.format, S = !o && a === E.format;
                  return /* @__PURE__ */ k(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": S || void 0,
                      onClick: () => N(E.format),
                      className: K(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        S && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ k("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ h("span", { className: "text-label text-ink", children: E.format.toUpperCase() }),
                          S ? /* @__PURE__ */ h(ee, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          T ? /* @__PURE__ */ k("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ h("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "Preparing"
                          ] }) : E.recommended ? /* @__PURE__ */ h("span", { className: "text-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ h("span", { className: "text-xs leading-4 text-ink-soft", children: E.caption })
                      ]
                    },
                    E.format
                  );
                }),
                /* @__PURE__ */ k(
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
                      /* @__PURE__ */ k("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ h("span", { className: "text-label text-ink", children: "Turntable GIF" }),
                        d === "gif" ? /* @__PURE__ */ k("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ h("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "Preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ h("span", { className: "text-xs leading-4 text-ink-soft", children: "The part turning on a loop, to post with your print." })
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
function E6({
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
  return O(() => {
    const u = (f) => {
      const p = f.target;
      c.current?.contains(p) || a.current?.contains(p) || l();
    }, d = (f) => {
      f.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", u), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", u), document.removeEventListener("keydown", d);
    };
  }, [l, a]), /* @__PURE__ */ k(
    nm,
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
        /* @__PURE__ */ k("div", { className: "flex h-6 items-center justify-between px-3 text-caption font-medium text-faint", children: [
          /* @__PURE__ */ h("span", { children: "Print on" }),
          /* @__PURE__ */ h("span", { children: e ? "Whole project" : "This part" })
        ] }),
        t.map((u) => {
          const d = u.name === n;
          return /* @__PURE__ */ k(
            "button",
            {
              type: "button",
              role: "menuitemradio",
              "aria-checked": d,
              onClick: () => r(u.name),
              className: K(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                d ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ h(ee, { name: "check" }) : null }),
                /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", children: u.label }),
                u.name === i ? /* @__PURE__ */ h("span", { className: "shrink-0 rounded-[2px] border border-line px-1 text-caption text-muted", children: "Default" }) : null
              ]
            },
            u.name
          );
        }),
        /* @__PURE__ */ h("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ k(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: s,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ h("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
            ]
          }
        ),
        o ? /* @__PURE__ */ k(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left text-caption text-muted transition-colors hover:text-ink focus-visible:outline-none",
            children: [
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ h("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ h(ee, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function om({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ k(
    "div",
    {
      className: `chrome flex h-10 shrink-0 items-center justify-between border-b border-line-soft ${n === 14 ? "px-3.5" : "px-[18px]"}`,
      children: [
        /* @__PURE__ */ h("div", { className: "text-label shrink-0 font-semibold text-ink", children: e }),
        t ? /* @__PURE__ */ h("div", { className: "text-caption min-w-0 text-muted tabular-nums", children: t }) : null
      ]
    }
  );
}
const Cd = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", In = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", xr = "text-caption text-muted";
function D6({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const [a, l] = F("catalog"), [c, u] = F(""), [d, f] = F(null), [p, m] = F(""), [y, x] = F("256"), [b, v] = F("256"), [w, M] = F("256"), [A, P] = F(""), [N, E] = F(""), [T, S] = F(null);
  O(() => {
    const B = (J) => {
      J.key === "Escape" && o();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [o]);
  const V = ht(() => {
    const B = c.trim().toLowerCase(), J = B ? e.filter(
      (G) => G.label.toLowerCase().includes(B) || G.brand.toLowerCase().includes(B) || Cd(G.bed).toLowerCase().includes(B)
    ) : e, H = [], U = /* @__PURE__ */ new Map();
    for (const G of J)
      U.has(G.brand) || (U.set(G.brand, []), H.push(G.brand)), U.get(G.brand).push(G);
    return H.map((G) => ({ brand: G, rows: U.get(G) }));
  }, [e, c]), z = (B) => {
    B && !p.trim() && m(B.trim()), S(null), l("custom");
  }, W = () => {
    if (!s) return;
    const B = p.trim();
    if (!B) {
      S("Give this printer a name.");
      return;
    }
    const J = [Number(y), Number(b), Number(w)];
    if (J.some((H) => !Number.isFinite(H) || H < 10 || H > 2e3)) {
      S("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    S(null), s({
      label: B,
      bed: [J[0], J[1], J[2]],
      ...A.trim() ? { slicer: A.trim() } : {},
      ...N ? { slicer_app: N } : {}
    });
  }, se = T || i;
  return ua(
    /* @__PURE__ */ h(
      "div",
      {
        className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
        onClick: (B) => B.target === B.currentTarget && o(),
        children: /* @__PURE__ */ k(
          "div",
          {
            className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": "Add a printer",
            children: [
              /* @__PURE__ */ h(
                om,
                {
                  label: "Add a printer",
                  inset: 14,
                  trailing: /* @__PURE__ */ h(go, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
                }
              ),
              /* @__PURE__ */ k("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
                /* @__PURE__ */ k("div", { className: "flex items-center justify-between gap-3", children: [
                  /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                  s ? /* @__PURE__ */ h(
                    Us,
                    {
                      label: "Printer source",
                      options: [
                        { value: "catalog", label: "Catalog" },
                        { value: "custom", label: "Custom" }
                      ],
                      value: a,
                      onValueChange: (B) => {
                        S(null), l(B);
                      },
                      className: "shrink-0"
                    }
                  ) : null
                ] }),
                a === "catalog" ? /* @__PURE__ */ k("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                  /* @__PURE__ */ h("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ h(ee, { name: "search" }) }),
                  /* @__PURE__ */ h(
                    "input",
                    {
                      name: "printer-search",
                      "aria-label": "Search printers",
                      placeholder: "Search printers or bed size",
                      value: c,
                      onChange: (B) => u(B.target.value),
                      autoFocus: !0,
                      className: "min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
                    }
                  )
                ] }) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ k(Y, { children: [
                /* @__PURE__ */ h("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: V.length === 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                  /* @__PURE__ */ h("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                  s ? /* @__PURE__ */ k(
                    "button",
                    {
                      type: "button",
                      onClick: () => z(c),
                      className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                      children: [
                        "+ Add ",
                        c.trim() ? `"${c.trim()}"` : "a custom printer"
                      ]
                    }
                  ) : null
                ] }) : V.map((B) => /* @__PURE__ */ k("div", { className: "flex flex-col", children: [
                  /* @__PURE__ */ h("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: B.brand }),
                  B.rows.map((J) => {
                    const H = d === J.name;
                    return /* @__PURE__ */ k(
                      "button",
                      {
                        type: "button",
                        disabled: n,
                        "aria-pressed": H,
                        onClick: () => f(J.name),
                        className: K(
                          "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                          H ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                        ),
                        children: [
                          /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: H ? /* @__PURE__ */ h(ee, { name: "check" }) : null }),
                          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: J.label }),
                          /* @__PURE__ */ h("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: Cd(J.bed) })
                        ]
                      },
                      J.name
                    );
                  })
                ] }, B.brand)) }),
                se ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: se }) : null,
                /* @__PURE__ */ k("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                  s ? /* @__PURE__ */ k("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                    "Not listed?",
                    " ",
                    /* @__PURE__ */ h(
                      "button",
                      {
                        type: "button",
                        onClick: () => z(c),
                        className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                        children: "Add a custom printer"
                      }
                    )
                  ] }) : /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                  /* @__PURE__ */ h(be, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                  /* @__PURE__ */ h(
                    be,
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
              ] }) : /* @__PURE__ */ k(
                "form",
                {
                  className: "flex min-h-0 flex-1 flex-col",
                  onSubmit: (B) => {
                    B.preventDefault(), W();
                  },
                  children: [
                    /* @__PURE__ */ k("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: xr, children: "Printer name" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "custom-printer-name",
                            className: In,
                            placeholder: "e.g. Custom CoreXY 270",
                            value: p,
                            onChange: (B) => m(B.target.value),
                            autoFocus: !0
                          }
                        )
                      ] }),
                      /* @__PURE__ */ k("div", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: xr, children: "Build volume (mm)" }),
                        /* @__PURE__ */ k("div", { className: "grid grid-cols-3 gap-2.5", children: [
                          /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Width (X)" }),
                            /* @__PURE__ */ h(
                              "input",
                              {
                                name: "bed-x",
                                inputMode: "decimal",
                                className: `${In} font-mono tabular-nums`,
                                value: y,
                                onChange: (B) => x(B.target.value)
                              }
                            )
                          ] }),
                          /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                            /* @__PURE__ */ h(
                              "input",
                              {
                                name: "bed-y",
                                inputMode: "decimal",
                                className: `${In} font-mono tabular-nums`,
                                value: b,
                                onChange: (B) => v(B.target.value)
                              }
                            )
                          ] }),
                          /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                            /* @__PURE__ */ h(
                              "input",
                              {
                                name: "bed-z",
                                inputMode: "decimal",
                                className: `${In} font-mono tabular-nums`,
                                value: w,
                                onChange: (B) => M(B.target.value)
                              }
                            )
                          ] })
                        ] })
                      ] }),
                      t && t.length > 0 ? /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: xr, children: "Preferred slicer" }),
                        /* @__PURE__ */ k(
                          "select",
                          {
                            name: "slicer-app",
                            className: In,
                            value: N,
                            onChange: (B) => E(B.target.value),
                            children: [
                              /* @__PURE__ */ h("option", { value: "", children: "Automatic" }),
                              t.map((B) => /* @__PURE__ */ h("option", { value: B.name, children: B.label }, B.name))
                            ]
                          }
                        )
                      ] }) : null,
                      /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: xr, children: "Slicer machine profile (optional)" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "slicer-profile",
                            className: In,
                            placeholder: "e.g. Voron 2.4 300",
                            value: A,
                            onChange: (B) => P(B.target.value)
                          }
                        ),
                        /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                      ] })
                    ] }),
                    se ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: se }) : null,
                    /* @__PURE__ */ k("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ h(be, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                      /* @__PURE__ */ h(be, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
                    ] })
                  ]
                }
              )
            ]
          }
        )
      }
    ),
    document.body
  );
}
function y4(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -x4(e));
  return { lo: Nd(Math.floor(n / r) * r, r), hi: Nd(Math.ceil(i / r) * r, r), step: r };
}
function L6(e, t) {
  const n = y4(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function sm(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const ta = 25.4;
function Fr(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? sm(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : ta);
}
function Ml(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < ta, s = i === "int" ? 1 : (t === "mm" ? 1 : ta / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? il(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: s,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && Fr(l, t) === Fr(a(c), t),
    read: (l) => {
      const c = o(Fr(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
function R6(e, t) {
  const n = Ml(e);
  if (n) return n.read(t);
  const i = sm(t);
  return Number.isFinite(i) || lm(e) || cm(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +Fr(t, "mm").toFixed(6);
}
function V6(e, t) {
  const n = e && Ml(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function x4(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Nd(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const b4 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function am(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : b4.has(e.kind);
}
function I6(e, t) {
  const n = {};
  for (const i of e) {
    if (!am(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function F6(e, t, n, i) {
  const r = e.filter(am), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const w4 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, lm = (e) => e.kind === "int" && !w4.test(e.name);
function O6(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const v4 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, k4 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, M4 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function cm(e) {
  const t = Ml(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return M4.test(n) || n.endsWith("_mm") ? "mm" : v4.test(n) ? "°" : k4.test(n) ? "" : "mm";
}
const B6 = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !lm(e) && ["mm", "in"].includes(cm(e)), S4 = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, z6 = (e) => Qe(S4(e)), T4 = [
  ["Black", "#1a1a1a"],
  ["Black", "#000000"],
  ["Dark gray", "#4a4d52"],
  ["Gray", "#8e9094"],
  ["Light gray", "#c8cbd0"],
  ["White", "#f2f2ef"],
  ["White", "#ffffff"],
  ["Cream", "#f6ecd2"],
  ["Beige", "#dcc9a3"],
  ["Tan", "#c19a6b"],
  ["Brown", "#7a4a26"],
  ["Dark brown", "#43291a"],
  ["Red", "#c8312a"],
  ["Red", "#f02020"],
  ["Dark red", "#7d1a1a"],
  ["Orange", "#f2752e"],
  ["Orange", "#ff5230"],
  ["Orange", "#ffa01f"],
  ["Peach", "#fbc3a0"],
  ["Gold", "#c9992b"],
  ["Yellow", "#f4c430"],
  ["Yellow", "#ffee33"],
  ["Lime", "#a6d92f"],
  ["Green", "#3a9a4a"],
  ["Green", "#19e637"],
  ["Light green", "#9bd9a0"],
  ["Dark green", "#1e4d2b"],
  ["Olive", "#6f7030"],
  ["Teal", "#137b7b"],
  ["Turquoise", "#35c4bd"],
  ["Light blue", "#9cccf0"],
  ["Sky blue", "#4da3ff"],
  ["Blue", "#2a5bb8"],
  ["Blue", "#1f35e0"],
  ["Navy", "#1c2748"],
  ["Purple", "#6b3fa0"],
  ["Lavender", "#c0aee6"],
  ["Magenta", "#c72a8c"],
  ["Pink", "#f49ac1"],
  ["Light pink", "#f9d3e0"]
];
function um(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), s = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), o = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * s - 0.0040720468 * o, 1.9779984951 * r - 2.428592205 * s + 0.4505937099 * o, 0.0259040371 * r + 0.7827717662 * s - 0.808675766 * o];
}
const A4 = T4.map(([e, t]) => ({ name: e, at: um(t) }));
function $6(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = um(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return A4.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const C4 = "" + new URL("nurb-lockup.svg", import.meta.url).href, N4 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, P4 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, E4 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, D4 = "" + new URL("favicon.svg", import.meta.url).href, L4 = "" + new URL("auth-plane.svg", import.meta.url).href, R4 = "" + new URL("ghost-bracket.svg", import.meta.url).href, V4 = "" + new URL("404-squiggle.svg", import.meta.url).href, Sl = { lockup: C4, mark: N4, markOutline: P4, markSmall: E4, favicon: D4, authPlane: L4, ghostBracket: R4, squiggle: V4 }, Tl = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), gi = 240, br = 148;
function _t(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function dm({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((S) => S > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((S) => S / s), c = [
    _t(0, 0, 0),
    _t(o, 0, 0),
    _t(o, a, 0),
    _t(0, a, 0),
    _t(0, 0, l),
    _t(o, 0, l),
    _t(o, a, l),
    _t(0, a, l)
  ], u = c.map((S) => S[0]), d = c.map((S) => S[1]), f = Math.min(...u), p = Math.max(...u), m = Math.min(...d), y = Math.max(...d), x = Math.min((gi - 60) / (p - f), (br - 40) / (y - m)), b = gi / 2 - (f + p) / 2 * x, v = br / 2 - (m + y) / 2 * x, w = (S) => `${(c[S][0] * x + b).toFixed(1)},${(c[S][1] * x + v).toFixed(1)}`, M = `${w(4)} ${w(5)} ${w(6)} ${w(7)}`, A = `${w(3)} ${w(2)} ${w(6)} ${w(7)}`, P = `${w(1)} ${w(2)} ${w(6)} ${w(5)}`, N = gi / 2, E = Math.max(...c.map((S) => S[1])) * x + v + 6, T = (p - f) * x / 2 + 8;
  return t || !i ? /* @__PURE__ */ h("svg", { viewBox: `0 0 ${gi} ${br}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ k("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ h("polygon", { points: M }),
    /* @__PURE__ */ h("polygon", { points: A }),
    /* @__PURE__ */ h("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ k("svg", { viewBox: `0 0 ${gi} ${br}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ h("ellipse", { cx: N, cy: E, rx: T, ry: T * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ k("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("polygon", { points: M, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ h("polygon", { points: A, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ h("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const fm = oe.out, hm = 2.5, wr = 20, I4 = 10;
function F4({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [s, o] = F("idle"), a = I("idle"), l = I(!1), c = I(0), u = I(0), d = I(0), f = I(null), p = I(e);
  p.current = e;
  const m = xe((w) => {
    a.current = w, o(w);
  }, []), y = xe(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, f.current = null, r(0), m("idle");
  }, [m]), x = xe(
    (w) => {
      if (n || a.current === "committed" || a.current === "holding" || (f.current = w ?? null, l.current = !0, m("holding"), Zn("press"), d.current)) return;
      u.current = performance.now();
      const M = (A) => {
        const P = Math.max(0, Math.min(64, A - u.current));
        if (u.current = A, c.current += l.current ? P : -P * hm, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, f.current = null, r(wr), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, f.current = null, r(0), m("idle");
          return;
        }
        const N = Math.min(wr, Math.floor(c.current / t * wr));
        r((E) => E === N ? E : N), d.current = requestAnimationFrame(M);
      };
      d.current = requestAnimationFrame(M);
    },
    [n, t, m]
  ), b = xe(() => {
    a.current === "holding" && (l.current = !1, f.current = null, m("releasing"));
  }, [m]);
  return O(() => {
    const w = () => b(), M = () => {
      document.hidden && b();
    };
    return window.addEventListener("blur", w), document.addEventListener("visibilitychange", M), () => {
      window.removeEventListener("blur", w), document.removeEventListener("visibilitychange", M), cancelAnimationFrame(d.current), d.current = 0;
    };
  }, [b]), { bind: {
    onPointerDown: (w) => {
      w.pointerType === "mouse" && w.button !== 0 || (w.currentTarget.setPointerCapture?.(w.pointerId), x({ x: w.clientX, y: w.clientY }));
    },
    onPointerMove: (w) => {
      const M = f.current;
      a.current !== "holding" || !M || Math.hypot(w.clientX - M.x, w.clientY - M.y) > I4 && b();
    },
    onPointerUp: b,
    onPointerCancel: b,
    onPointerLeave: b,
    onKeyDown: (w) => {
      if (w.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (w.preventDefault(), y());
        return;
      }
      w.repeat || (w.key === " " || w.key === "Enter") && (w.preventDefault(), x());
    },
    onKeyUp: (w) => {
      (w.key === " " || w.key === "Enter") && b();
    },
    onBlur: b,
    onClick: (w) => w.preventDefault(),
    onContextMenu: (w) => w.preventDefault()
  }, phase: s, progress: i / wr, reset: y };
}
function O4({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = F4({ onConfirm: i, holdMs: n, disabled: s }), u = ge(), d = st(), f = l === "committed", p = Math.round(n / 100) / 10, m = Xr(0), y = Dr(m, (x) => `inset(0 ${(1 - x) * 100}% 0 0)`);
  return O(() => {
    if (!f) return;
    const x = setTimeout(c, 1600);
    return () => clearTimeout(x);
  }, [f, c]), O(() => {
    if (u) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const v = Yn(m, 1, { duration: Q.tick, ease: "linear" });
      return () => v.stop();
    }
    const x = m.get();
    if (l === "holding") {
      const v = Yn(m, 1, { duration: n * (1 - x) / 1e3, ease: "linear" });
      return () => v.stop();
    }
    const b = Yn(m, 0, { duration: n * x / hm / 1e3, ease: fm });
    return () => b.stop();
  }, [l, n, u, m]), /* @__PURE__ */ k(
    be,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || f,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ h(Pd, { committed: f, label: e, confirmLabel: t }),
        /* @__PURE__ */ h(
          q.span,
          {
            "aria-hidden": "true",
            style: { clipPath: y },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ h(Pd, { committed: f, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ k("span", { id: d, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: f ? t : "" })
      ]
    }
  );
}
function Pd({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: fm };
  return /* @__PURE__ */ k("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ h(
      q.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ k(
      q.span,
      {
        initial: !1,
        animate: { opacity: e ? 1 : 0 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
        children: [
          /* @__PURE__ */ h(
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
              children: /* @__PURE__ */ h("path", { d: "M2.5 6.4 4.7 8.6 9.5 3.5" })
            }
          ),
          n
        ]
      }
    )
  ] });
}
const B4 = oe.out;
function j6({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = I(null), a = I(null);
  return O(() => {
    o.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ k(
    q.dialog,
    {
      ref: o,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Q.settle, ease: B4 },
      onCancel: (l) => {
        l.preventDefault(), s();
      },
      onClick: (l) => {
        l.target === l.currentTarget && s();
      },
      "data-tauri-drag-region": "false",
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ h("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ k("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ h(be, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ h(O4, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ h(be, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const z4 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', $4 = z4.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function W6({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ h(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: $4 }
    }
  );
  return t ? /* @__PURE__ */ h(
    "button",
    {
      type: "button",
      onClick: t,
      className: "inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
      children: i
    }
  ) : /* @__PURE__ */ h("div", { className: "inline-flex", children: i });
}
const j4 = oe.out, W4 = { duration: 0 }, _4 = typeof window > "u" ? O : qe;
function U4({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = I(null), [r, s] = F({ status: "loading", instant: !1 }), o = I(t);
  o.current = t;
  const a = I(n);
  return a.current = n, _4(() => {
    const l = i.current, c = (m, y) => s((x) => x.status === m && x.instant === y ? x : { status: m, instant: y });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let u = !0;
    const d = l.complete && l.naturalWidth > 0, f = () => {
      u && (c("ready", d), o.current?.());
    }, p = () => {
      u && (c("error", d), a.current?.());
    };
    return l.complete ? (d ? f() : p(), () => {
      u = !1;
    }) : (c("loading", !1), l.addEventListener("load", f), l.addEventListener("error", p), () => {
      u = !1, l.removeEventListener("load", f), l.removeEventListener("error", p);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function H4({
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
  className: u
}) {
  const d = ge() === !0, { ref: f, status: p, instant: m } = U4({ src: e, onReady: l, onError: c }), y = p === "ready", x = d || m, b = x ? W4 : { duration: Q.arrive, ease: j4 };
  return /* @__PURE__ */ k(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: K("relative w-full overflow-hidden rounded-[6px]", u),
      children: [
        /* @__PURE__ */ h(
          q.img,
          {
            ref: f,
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
              x ? { opacity: y ? 1 : 0, filter: "blur(0px)", scale: 1 } : y ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${s}px)`, scale: 1.06 }
            ),
            transition: b
          }
        ),
        p === "error" ? /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ h(ee, { name: "image" }) }) : null
      ]
    }
  );
}
const Ed = 3e4;
function G4(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return O(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + Ed - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Ed : !1;
}
function _6({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = Gh(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Hh(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = G4(c, e.buildingSince), f = Bp(), p = Zd(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ k(
    "div",
    {
      onContextMenu: (y) => f.open(y, i ? void 0 : n),
      className: "group relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]",
      children: [
        f.menu,
        /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            onClick: t,
            "aria-label": `Open ${e.name}`,
            className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ),
        /* @__PURE__ */ h(
          "div",
          {
            className: `relative h-[148px] overflow-hidden rounded-t-[6px] border-b border-line-soft ${u ? "bg-raised/60" : "bg-ground"}`,
            children: u ? null : e.thumbnailUrl ? (
              // The card owns the box, so the frame fills it instead of its own ratio,
              // and the whole part stays in frame rather than being cropped to it.
              /* @__PURE__ */ h(
                H4,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ h(dm, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
          yl,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ h(q4, { name: e.name, onDone: (y) => r?.(y) }) : /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ h("span", { className: "text-warn", children: /* @__PURE__ */ h(ee, { name: "warning" }) }) : c ? /* @__PURE__ */ h(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ h("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ h(ee, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(ee, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ h("p", { className: "text-caption truncate text-muted normal-case", children: [s ? `${s} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ k("div", { className: `text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted ${e.mark && !l ? "h-[33px] flex-row-reverse flex-wrap content-start overflow-hidden [&>*]:h-8 [&>*]:leading-8" : "py-2"}`, children: [
          u ? /* @__PURE__ */ k("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ h("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          e.mark && !l ? /* @__PURE__ */ k("span", { title: e.mark.says, className: `order-first flex min-w-0 items-center gap-1.5 pl-3 normal-case ${e.mark.seen ? "text-ink" : ""}`, children: [
            e.mark.seen ? /* @__PURE__ */ h(ee, { name: "eye", className: "shrink-0" }) : null,
            /* @__PURE__ */ h("span", { className: "truncate", children: e.mark.says })
          ] }) : /* @__PURE__ */ h("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (u ? "" : nl(e.revision)) })
        ] })
      ]
    }
  );
}
function q4({ name: e, onDone: t }) {
  const [n, i] = F(e), r = I(!1), s = (o) => {
    r.current || (r.current = !0, t(o && o.trim() && o.trim() !== e ? o.trim() : null));
  };
  return /* @__PURE__ */ h(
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
function U6({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Bp(), r = Zd(), s = Hh(e.builtAt), o = e.pictures.slice(0, 4);
  return /* @__PURE__ */ k("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ k("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
      /* @__PURE__ */ h(
        "button",
        {
          type: "button",
          onClick: t,
          "aria-label": `Open ${e.name}`,
          className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        }
      ),
      /* @__PURE__ */ h(
        "div",
        {
          className: K(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            o.length > 1 ? "grid-cols-2" : "grid-cols-1",
            o.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: o.length === 0 ? /* @__PURE__ */ h("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ h(ee, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...o, ...o.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ h("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ h(
              "img",
              {
                loading: "lazy",
                decoding: "async",
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ h(dm, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
        yl,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ h("span", { className: "text-muted", children: /* @__PURE__ */ h(ee, { name: "folder" }) }),
          /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ k("p", { className: "text-caption truncate text-muted normal-case", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ k("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
        /* @__PURE__ */ k("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : s ? `Built ${s}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ h("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function H6({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: s
}) {
  return /* @__PURE__ */ k("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    s ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", style: Tl(Sl.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ h("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ h("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ h(be, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ h(be, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    s
  ] });
}
function G6({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ k("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: Tl(Sl.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const K4 = 300, pm = "nurb.odd-drawer", Dd = 40, mm = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function Y4() {
  try {
    return localStorage.getItem(pm) !== mm();
  } catch {
    return !1;
  }
}
function q6({ query: e, onAsk: t }) {
  const [n, i] = F(null), [r] = F(Y4), s = n !== null;
  O(() => {
    const l = setTimeout(() => i(e.trim()), K4);
    return () => clearTimeout(l);
  }, [e]), O(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(pm, mm());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > Dd ? `${o.slice(0, Dd).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    s ? /* @__PURE__ */ h(X4, {}) : null,
    /* @__PURE__ */ k("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: s ? `Nothing here matches “${a}”.` : null }),
      s && r ? /* @__PURE__ */ h("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    s ? /* @__PURE__ */ h(be, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ k("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const Ht = "#2B3748", gm = "#CBD3DE", vr = "#8E6D3C", Ld = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function kr({ shaft: e, head: [t, n], slot: i, color: r = gm }) {
  return /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: e, stroke: Ht, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: Ht }),
    i ? /* @__PURE__ */ h("path", { d: i, stroke: Ht, strokeWidth: "0.9" }) : null
  ] });
}
function X4() {
  return /* @__PURE__ */ k("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ h("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ k("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: vr }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ h(kr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ h(kr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: Ht, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: gm, stroke: Ht }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: vr, stroke: Ht }),
    /* @__PURE__ */ h("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: Ht }),
    /* @__PURE__ */ h("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: vr, stroke: Ht }),
    /* @__PURE__ */ h("path", { d: Ld, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ h("path", { d: Ld, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: vr, stroke: "#6E5216" }),
    /* @__PURE__ */ h(kr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ h("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ h(kr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
    /* @__PURE__ */ k("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "16.6,36.8 115.3,83.7 111.5,85.5 12.8,38.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "180.8,48.9 184.6,50.7 115.3,83.7 111.5,81.9", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "12.8,56.8 111.5,103.7 111.5,85.5 12.8,38.6", fill: "#D5AC6C" }),
      /* @__PURE__ */ h("polygon", { points: "184.6,68.9 111.5,103.7 111.5,85.5 184.6,50.7", fill: "#B28B4E" })
    ] }),
    /* @__PURE__ */ k("g", { stroke: "#A32409", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "49.4,61.2 73.3,72.5 67.5,75.2 43.7,63.9", fill: "#FF7050" }),
      /* @__PURE__ */ h("polygon", { points: "43.7,71.8 67.5,83.1 67.5,75.2 43.7,63.9", fill: "#F0421F" }),
      /* @__PURE__ */ h("polygon", { points: "73.3,80.4 67.5,83.1 67.5,75.2 73.3,72.5", fill: "#C42D12" })
    ] })
  ] });
}
function K6({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
  return /* @__PURE__ */ k(
    "div",
    {
      className: K("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...s ? { "data-tauri-drag-region": !0 } : {},
      children: [
        s ? /* @__PURE__ */ h("div", { className: "fixed inset-x-0 top-0 z-[1] h-[84px]", "data-tauri-drag-region": !0 }) : null,
        e,
        /* @__PURE__ */ h("div", { className: "relative ml-[var(--side-bar,0px)] flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function Z4({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ h(
    "div",
    {
      onContextMenu: n,
      className: K("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function Y6({ children: e, className: t }) {
  return /* @__PURE__ */ h(Z4, { className: K("items-center justify-center", t), children: e });
}
const Rd = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, ym = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function xm(e, t) {
  return ym.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const X6 = (e, t) => ym.has(e.kind) && xm(e, t), Q4 = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function Z6({ items: e, saved: t, onManage: n, plain: i, using: r }) {
  return /* @__PURE__ */ k("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ h("ul", { className: "flex flex-col", children: e.map((s) => {
      const o = !!t?.length && !xm(s, t);
      return /* @__PURE__ */ k("li", { "aria-current": r?.includes(s.name) ? "step" : void 0, className: i ? Q4(!!r?.includes(s.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ h("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ h(
          "span",
          {
            className: "size-2 rounded-full",
            style: s.kind === "oring" ? { border: `2px solid ${Rd.oring}` } : { backgroundColor: Rd[s.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ k("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ h("span", { className: "text-[13px] leading-[18px]", children: s.name }),
          s.note ? /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 font-normal text-muted", children: s.note }) : null,
          o ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ k("span", { className: i ? `text-label shrink-0 text-ink ${r?.includes(s.name) ? "font-semibold" : ""}` : "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
          "×",
          s.count
        ] })
      ] }, s.name);
    }) }),
    n ? /* @__PURE__ */ h(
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
function Q6(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function J6({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ k(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ k(Y, { children: [
          /* @__PURE__ */ h("div", { className: r ? "min-w-12 flex-1" : "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function e7() {
  return /* @__PURE__ */ h("div", { className: "h-full w-px bg-line" });
}
function J4({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: K("flex h-full items-center px-4", t), children: e });
}
function t7({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ h(J4, { className: n, children: /* @__PURE__ */ k("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function n7({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: K("flex h-full items-center gap-1 px-3", t), children: e });
}
const eM = Sn(null);
function i7({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Me(eM);
  return /* @__PURE__ */ k("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ h("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ h(
      om,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ k("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ h(go, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ h("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ h("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const tM = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function r7({ hand: e, problem: t, print: n, actions: i, printRef: r, handRef: s }) {
  return /* @__PURE__ */ k("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ h("section", { ref: s, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    /* @__PURE__ */ k("section", { ref: r, "aria-label": "Print", className: `panel mt-auto min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ k("div", { className: "min-h-0 overflow-y-auto", style: tM, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ h("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null
    ] })
  ] });
}
function o7({ children: e, plain: t }) {
  return /* @__PURE__ */ k("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ h("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ h("span", { className: "text-label text-ink", children: e })
  ] });
}
const Vd = oe.out;
function s7({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ h(_e, { children: e ? /* @__PURE__ */ h(nM, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function nM({ expected: e, label: t, onStop: n }) {
  const i = ge(), [r] = F(() => performance.now()), [s, o] = F(0), [a, l] = F(!1);
  return O(() => {
    const c = setInterval(() => o((performance.now() - r) / 1e3), 100), u = requestAnimationFrame(() => l(!0));
    return () => {
      clearInterval(c), cancelAnimationFrame(u);
    };
  }, [r]), /* @__PURE__ */ k(
    q.div,
    {
      role: "status",
      initial: { opacity: 0, y: i ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: Q.settle, ease: Vd, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Q.settle, ease: Vd },
      className: "panel chrome pointer-events-none relative flex h-8 shrink-0 items-center gap-2.5 overflow-hidden rounded-[8px] pr-3.5 pl-3",
      children: [
        /* @__PURE__ */ h(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ h("span", { className: "text-label whitespace-nowrap text-ink", children: t }),
        /* @__PURE__ */ h("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: ri(s) }),
        n ? /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            title: "Stop, and put the old value back",
            onClick: n,
            className: "text-label pointer-events-auto -mr-1.5 rounded-[4px] px-1.5 py-0.5 font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-accent",
            children: "Stop"
          }
        ) : null,
        e ? /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ h(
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
const iM = oe.out, rM = oe.inOut, Ut = 31, Or = 226, na = Or - Ut, oM = 700, sM = 7;
function aM(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => na / e * i >= sM) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: Ut - 1 + (r + 1) * n * na / e, long: (r + 1) % 5 === 0 }));
}
function lM({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = ge() === !0, o = st(), a = Xr(Ut), l = Xr(0), c = I(r);
  c.current = r;
  const [u, d] = F(t), f = Ut + na * Math.min(1, Math.max(0, e / t)), p = I({ to: f, total: t });
  p.current = { to: f, total: t };
  const m = I(Ut), y = I(void 0);
  O(() => {
    if (i) return;
    const w = (M) => {
      clearTimeout(y.current), y.current = void 0, m.current = p.current.to, d(p.current.total), s ? a.jump(m.current) : Yn(a, m.current, M ? { duration: Q.arrive, ease: rM } : { duration: Q.settle, ease: iM });
    };
    f >= m.current ? w(!1) : y.current ??= setTimeout(() => w(!0), oM);
  }, [f, t, i, s]), O(() => () => {
    clearTimeout(y.current), y.current = void 0;
  }, []), O(() => {
    if (!i) return;
    if (clearTimeout(y.current), y.current = void 0, m.current = Ut, s) return c.current?.();
    let w;
    const M = Yn(a, Ut, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        w = Yn(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      M.stop(), w?.stop();
    };
  }, [i, s]);
  const x = Dr(a, (w) => Math.min(w + 4, Or)), b = Dr(a, (w) => Math.max(0, w - 24)), v = Dr(a, (w) => w > Ut + 0.5 ? 1 : 0);
  return /* @__PURE__ */ h("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ k("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ k("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ h(q.line, { x1: x, x2: Or, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ h("path", { d: `M${Or} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ h("clipPath", { id: o, children: /* @__PURE__ */ h(q.rect, { x: "24", y: "0", width: b, height: "30" }) }),
    /* @__PURE__ */ k(q.g, { style: { opacity: v }, children: [
      /* @__PURE__ */ h(q.rect, { x: "24", y: "17", width: b, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ h("path", { clipPath: `url(#${o})`, d: aM(u).map(({ at: w, long: M }) => `M${w.toFixed(1)} 17.5v${M ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
    ] }),
    /* @__PURE__ */ k(q.g, { style: { x: a }, children: [
      /* @__PURE__ */ h("path", { d: "M0 16V28.5", stroke: "#2B3748", strokeWidth: "3.4" }),
      /* @__PURE__ */ h("path", { d: "M0 16V28.5", stroke: "#CBD3DE", strokeWidth: "1.4" })
    ] }),
    /* @__PURE__ */ k(q.g, { style: { x: l }, stroke: "#A32409", strokeWidth: "1.1", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("path", { d: "M1 8.5A7 7 0 0 1 8 1.5H20A9 9 0 0 1 29 10.5V27.5H3A2 2 0 0 1 1 25.5Z", fill: "#F0421F" }),
      /* @__PURE__ */ h("circle", { cx: "14.5", cy: "14", r: "7", fill: "#FF7050" }),
      /* @__PURE__ */ h("circle", { cx: "14.5", cy: "14", r: "2", fill: "#A32409", stroke: "none" })
    ] })
  ] }) });
}
const cM = 12, uM = 700;
function a7({ open: e = !0, ...t }) {
  return /* @__PURE__ */ h(_e, { children: e ? /* @__PURE__ */ h(dM, { ...t }, "waiting") : null });
}
function dM({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = Qa(), [a] = F(() => performance.now()), [l, c] = F(0);
  O(() => {
    const v = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(v);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, f] = F(null), [p, m] = F(!1);
  O(() => {
    if (u)
      return f({ done: n, total: i }), m(!1);
    const v = setTimeout(() => m(!0), uM);
    return () => clearTimeout(v);
  }, [u, n, i]);
  const y = u ? { done: n, total: i } : d, x = I(!1), b = () => {
    if (!s) return o();
    x.current = !0, f(null);
  };
  return O(() => {
    !s && !y && o();
  }, [s, y === null]), /* @__PURE__ */ k("div", { "aria-hidden": s ? void 0 : !0, className: K("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: Tl(Sl.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ k("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ k("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        y ? /* @__PURE__ */ k("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ h(lM, { ...y, label: e, over: !s || p && !u, onGone: b }),
          /* @__PURE__ */ h("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${y.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        y ? null : /* @__PURE__ */ k(q.span, { initial: x.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: Q.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ h("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ h("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: ri(l) })
        ] })
      ] }),
      /* @__PURE__ */ h("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= cM ? r : null })
    ] })
  ] });
}
const bm = oe.out, fM = 3e3;
function l7({ on: e }) {
  const t = ge();
  return /* @__PURE__ */ h(_e, { children: e ? /* @__PURE__ */ h(
    q.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Q.settle, ease: bm },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function c7({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = ge(), a = I(e), [l, c] = F(!1), [u, d] = F(!1), f = u || r;
  O(() => {
    const y = a.current;
    if (a.current = e, d(!1), e || !y || !i) return c(!1);
    c(!0);
    const x = setTimeout(() => c(!1), fM);
    return () => clearTimeout(x);
  }, [e]);
  const p = e ? "working" : l ? "finished" : null, m = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : Q.settle, ease: bm }
  };
  return /* @__PURE__ */ h("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ h(_e, { mode: "popLayout", initial: !1, children: p ? /* @__PURE__ */ h(
    q.div,
    {
      ...m,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: p === "working" ? /* @__PURE__ */ k(Y, { children: [
        /* @__PURE__ */ h(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ k("span", { className: "shrink-0 font-semibold whitespace-nowrap text-ink", children: [
          e,
          " is working"
        ] }),
        t ? /* @__PURE__ */ k(Y, { children: [
          /* @__PURE__ */ h("span", { className: "truncate text-muted", children: t.where }),
          /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              onClick: t.onOpen,
              className: "shrink-0 rounded-[3px] font-medium whitespace-nowrap text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              children: t.open
            }
          )
        ] }) : n ? /* @__PURE__ */ h("span", { className: "truncate text-muted max-sm:hidden", children: n }) : null,
        s ? /* @__PURE__ */ k(
          "button",
          {
            type: "button",
            disabled: f,
            onClick: () => {
              d(!0), s();
            },
            className: "ml-1 flex h-7 shrink-0 items-center gap-[7px] rounded-[3px] border border-line px-2.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:text-muted",
            children: [
              /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-2 rounded-[1px] bg-current" }),
              f ? "Stopping" : "Stop"
            ]
          }
        ) : /* @__PURE__ */ h("span", { className: "w-1.5" })
      ] }) : /* @__PURE__ */ k(Y, { children: [
        /* @__PURE__ */ h("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ h("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ h("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    p
  ) : null }) });
}
const hM = oe.out;
function u7({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = ge() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ k(
    q.div,
    {
      ...o,
      transition: { duration: s ? 0 : Q.settle, ease: hM },
      className: K("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: "Update" }),
        /* @__PURE__ */ k("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ k("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ h("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ k("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ h(be, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ h(be, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const pM = oe.out, mM = { duration: Q.settle, ease: pM }, gM = { duration: 0 };
function yM({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = F("idle"), r = I("idle"), s = I(0), o = I(null), a = I(!0), l = I(e);
  l.current = e;
  const c = xe(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), u = xe(() => {
    if (r.current === "pending") return;
    c();
    const d = ++s.current;
    r.current = "pending", i("pending");
    const f = (p) => {
      !a.current || d !== s.current || (r.current = p, i(p), o.current = setTimeout(() => {
        !a.current || d !== s.current || (r.current = "idle", i("idle"));
      }, t));
    };
    Promise.resolve().then(() => l.current()).then(
      () => f("success"),
      () => f("error")
    );
  }, [c, t]);
  return O(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: u, pending: n === "pending" };
}
function xM({ still: e }) {
  return /* @__PURE__ */ k(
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
        /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ h("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Id({ d: e, extra: t }) {
  return /* @__PURE__ */ k(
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
        /* @__PURE__ */ h("path", { d: e }),
        t ? /* @__PURE__ */ h("path", { d: t }) : null
      ]
    }
  );
}
function d7({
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
  const c = ge(), { status: u, run: d, pending: f } = yM({ action: r, resetAfter: s }), p = c ? gM : mM, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ h(xM, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ h(Id, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ h(Id, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], y = m.find((x) => x.key === u) ?? m[0];
  return /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h(
      be,
      {
        variant: o,
        disabled: a,
        "aria-label": y.text,
        "aria-busy": f || void 0,
        "aria-disabled": f || void 0,
        className: l,
        onClick: () => {
          f || (Zn("press"), d());
        },
        children: /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((x) => /* @__PURE__ */ k(
          q.span,
          {
            initial: !1,
            animate: x.key === u ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: p,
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
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: u === "success" ? n : u === "error" ? i : "" })
  ] });
}
const Fd = oe.out;
function bM(e, t = 900) {
  const [n, i] = F({ direction: null, from: e, changeId: 0, flashing: !1 }), r = I(e), s = I(null);
  return O(() => {
    const o = r.current;
    Object.is(o, e) || (r.current = e, e - o !== 0 && (i((a) => ({
      direction: e > o ? "up" : "down",
      from: o,
      changeId: a.changeId + 1,
      flashing: !0
    })), s.current && clearTimeout(s.current), s.current = setTimeout(() => {
      s.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), O(() => () => s.current ? clearTimeout(s.current) : void 0, []), n;
}
function f7({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = bM(e, i), l = ge(), c = t ? t(e) : String(e), [u, d] = F(c);
  O(() => {
    const m = setTimeout(() => d(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const f = { duration: l ? 0 : Q.settle, ease: Fd }, p = { duration: l ? 0 : Q.tick * 2, ease: Fd };
  return /* @__PURE__ */ k(
    "span",
    {
      "data-direction": o ? s : void 0,
      className: K(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        o ? s === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        s ? /* @__PURE__ */ h(
          q.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: o ? 1 : 0 },
            transition: f,
            className: K(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              s === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ h(_e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
          q.span,
          {
            initial: l ? { opacity: 0 } : { opacity: 0, y: s === "down" ? "-0.85em" : "0.85em" },
            animate: { opacity: 1, y: "0em" },
            exit: { opacity: 0, y: s === "down" ? "0.7em" : "-0.7em", transition: p },
            transition: p,
            className: "col-start-1 row-start-1",
            children: c
          },
          a
        ) }) }),
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ h(_e, { initial: !1, children: o && s ? /* @__PURE__ */ h(
          q.svg,
          {
            viewBox: "0 0 256 256",
            fill: "currentColor",
            initial: l ? { opacity: 0 } : { opacity: 0, scale: 0.4 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, transition: f },
            transition: f,
            className: "col-start-1 row-start-1 block size-[0.68em]",
            children: s === "up" ? /* @__PURE__ */ h("path", { d: "M128 68 L210 180 H46 Z" }) : /* @__PURE__ */ h("path", { d: "M128 188 L46 76 H210 Z" })
          },
          `${a}-${s}`
        ) : null }) }),
        /* @__PURE__ */ h("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${u}` : u })
      ]
    }
  );
}
const wM = oe.out, Od = [100, 93, 97, 88, 95, 91];
function vM(e, t) {
  return t > 1 && e === t - 1 ? 62 : Od[(e * 7 + 3) % Od.length];
}
function kM({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = F(!1), s = I(0);
  return O(() => {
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
function h7({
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
  const { showSkeleton: c } = kM({ loading: e, delay: s, minVisible: o }), u = ge(), d = I(null), f = I(null), [p, m] = F(!1), y = r ?? n * i, x = { duration: u ? 0 : Q.settle, ease: wM };
  return O(() => {
    const b = d.current;
    if (!b || typeof ResizeObserver > "u") return;
    const v = () => m(b.scrollHeight - b.clientHeight > 1);
    v();
    const w = new ResizeObserver(v);
    return w.observe(b), f.current && w.observe(f.current), () => w.disconnect();
  }, []), /* @__PURE__ */ k(
    "div",
    {
      ref: d,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
      style: { height: y },
      className: K("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ h(
          q.div,
          {
            ref: f,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: c ? 0 : 1 },
            transition: x,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ h(_e, { initial: !1, children: c ? /* @__PURE__ */ h(
          q.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: x,
            children: Array.from({ length: n }, (b, v) => /* @__PURE__ */ h("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ h("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${vM(v, n)}%` } }) }, v))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ h("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Bd = oe.out, zd = 0.35, MM = 2200;
function p7({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = ge(), l = st(), [c, u] = F(0), d = e === null;
  O(() => {
    if (!d || a) return;
    const w = performance.now();
    let M = requestAnimationFrame(function A() {
      const P = zd * (1 - Math.exp(-(performance.now() - w) / MM));
      u((N) => Math.max(N, P)), zd - P > 2e-3 && (M = requestAnimationFrame(A));
    });
    return () => cancelAnimationFrame(M);
  }, [d, a]);
  const f = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(d ? c : 0, f), m = n ? Math.round(p * n) / n : p, y = Math.round(m * 100), x = !d && m >= 1, b = d ? {} : { "aria-valuenow": Math.round(f * t * 100) / 100, "aria-valuetext": `${y}%` }, v = { duration: a ? 0 : Q.settle, ease: Bd };
  return /* @__PURE__ */ k("div", { className: K("w-full", o), children: [
    /* @__PURE__ */ k("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ h("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ k("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ h(
          q.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: d ? 1 : 0 },
            transition: v,
            children: r
          }
        ),
        /* @__PURE__ */ k(
          q.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: d ? 0 : 1 },
            transition: v,
            children: [
              y,
              "%"
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ h(
      "div",
      {
        role: "progressbar",
        "aria-labelledby": l,
        "aria-valuemin": 0,
        "aria-valuemax": t,
        ...b,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ h("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (w, M) => /* @__PURE__ */ h(
          q.span,
          {
            "data-lit": M < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: M < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Q.tick, ease: Bd }
          },
          M
        )) }) : /* @__PURE__ */ h(
          q.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: v
          }
        )
      }
    ),
    /* @__PURE__ */ h("span", { "aria-live": "polite", className: "sr-only", children: x ? s : d ? r : "" })
  ] });
}
const ls = oe.out, $d = { duration: 0 }, jd = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function SM({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = F(t), o = e ?? r, a = I(n);
  a.current = n;
  const l = I(i);
  l.current = i;
  const c = xe((m) => {
    s(m), a.current?.(m);
  }, []), u = xe(() => c("folded"), [c]), d = xe(() => c("open"), [c]), f = xe(() => c(o === "open" ? "folded" : "open"), [c, o]), p = xe(() => {
    c("dismissed"), l.current?.();
  }, [c]);
  return {
    state: o,
    open: o === "open",
    folded: o === "folded",
    dismissed: o === "dismissed",
    fold: u,
    expand: d,
    toggle: f,
    dismiss: p
  };
}
function m7({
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
  dismissLabel: u = "Dismiss notice",
  className: d
}) {
  const f = ge() === !0, p = st(), m = `${p}-body`, y = `${p}-title`, { state: x, open: b, dismissed: v, toggle: w, fold: M, dismiss: A } = SM({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), N = { duration: f ? 0 : Q.settle, ease: ls };
  return /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h(
      q.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: v ? 0 : "auto", opacity: v ? 0 : 1 },
        transition: N,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ k(
          "div",
          {
            role: "region",
            "aria-labelledby": y,
            className: K("rounded-[12px] border", jd[r].surface, d),
            children: [
              /* @__PURE__ */ k("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: K("flex shrink-0", jd[r].mark), children: /* @__PURE__ */ h(ee, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ k(
                  "button",
                  {
                    type: "button",
                    onClick: w,
                    onKeyDown: (E) => {
                      E.key !== "Escape" || !b || (E.stopPropagation(), M());
                    },
                    "aria-expanded": b,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ h("span", { id: y, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ h(
                        q.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: b ? 180 : 0 },
                          transition: f ? $d : { duration: Q.tick, ease: ls },
                          children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ h("span", { id: y, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ h(go, { icon: "xmark", label: u, onClick: A }) : null
              ] }),
              P ? /* @__PURE__ */ h(
                q.div,
                {
                  id: m,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: f ? $d : { height: N, opacity: { duration: Q.tick, ease: ls, delay: b ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ k("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
                    t ? /* @__PURE__ */ h("p", { className: "text-[12.5px] leading-relaxed text-muted", children: t }) : null,
                    n,
                    i ? /* @__PURE__ */ h("div", { className: "mt-2", children: i }) : null
                  ] })
                }
              ) : null
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: x === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const TM = oe.out, wm = { duration: 0 }, AM = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function g7({ linger: e = 2e3 } = {}) {
  const [t, n] = F(null), i = I(0), r = I(null), s = xe(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = xe(
    (d) => {
      s(), i.current += 1;
      const f = `activity-${i.current}`;
      return n({ ...d, id: f, tone: "working" }), f;
    },
    [s]
  ), a = xe((d) => {
    n((f) => f && { ...f, ...d });
  }, []), l = xe(() => {
    s(), n(null);
  }, [s]), c = xe(
    (d) => {
      n((f) => f && { ...f, ...d, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), u = xe(
    (d) => {
      s(), n((f) => f && { ...f, ...d, tone: "fail" });
    },
    [s]
  );
  return O(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: u, dismiss: l };
}
function y7({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = ge() === !0, s = CM(e, r ? 0 : Q.settle * 1e3), o = !e && s !== null, [a, l] = F(""), c = I(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
  return O(() => {
    if (!e) return;
    const d = `${e.id}:${u}`;
    c.current.has(d) || (c.current.add(d), l(
      u === "working" ? `${e.title} started.` : u === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, u]), /* @__PURE__ */ k("div", { role: "region", "aria-label": n, className: K("pointer-events-none flex justify-center", i), children: [
    s ? /* @__PURE__ */ k(
      q.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: o ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? wm : { duration: Q.settle, ease: TM },
        style: { transformOrigin: "50% 0%" },
        className: K(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ h(NM, { tone: u, reduced: r }),
          /* @__PURE__ */ k("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ h("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: s.title }),
            s.detail ? /* @__PURE__ */ h(
              "span",
              {
                className: K(
                  "block",
                  u === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "text-caption truncate text-muted"
                ),
                children: s.detail
              }
            ) : null
          ] }),
          t && u !== "working" ? /* @__PURE__ */ h(go, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function CM(e, t) {
  const [n, i] = F(e);
  return e && e !== n && i(e), O(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function NM({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ h(ee, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ h(ee, { name: "warning" }) }) : /* @__PURE__ */ h(
    q.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? wm : AM,
      children: /* @__PURE__ */ h(ee, { name: "loader" })
    }
  );
}
const PM = oe.out, Wd = { duration: 0 }, EM = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function x7({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = EM,
  className: r
}) {
  const s = ge() === !0, [o, a] = F(0);
  O(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const u = setTimeout(() => a(e), 700);
    return () => clearTimeout(u);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ k(
    "div",
    {
      className: K(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ h(_e, { initial: !1, children: e > 0 ? /* @__PURE__ */ k(
          q.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: Wd } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? Wd : { duration: Q.settle, ease: PM },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ h("span", { "aria-hidden": "true", className: K("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ h(ee, { name: "arrow-up" }) }),
              /* @__PURE__ */ h("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const vm = oe.out, $n = { duration: 0 };
function DM({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function LM({ reduced: e }) {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h(
    q.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Q.settle, ease: vm }
    }
  ) });
}
function RM() {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function VM({ reduced: e }) {
  return /* @__PURE__ */ k(
    q.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? $n : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ h("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ h("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const IM = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function b7({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = DM({ steps: e, current: t, failed: n }), l = ge() === !0, [c, u] = F("");
  O(() => {
    if (!a) return;
    const f = setTimeout(() => u(a), 500);
    return () => clearTimeout(f);
  }, [a]);
  const d = { duration: l ? 0 : Q.settle, ease: vm };
  return /* @__PURE__ */ k("div", { className: K("w-full", r), children: [
    /* @__PURE__ */ h("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((f) => /* @__PURE__ */ k(
      "li",
      {
        "data-status": f.status,
        "aria-current": f.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ h("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ h(_e, { initial: !1, children: f.status === "done" ? /* @__PURE__ */ h(
            q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: $n },
              transition: d,
              children: /* @__PURE__ */ h(LM, { reduced: l })
            },
            "done"
          ) : f.status === "failed" ? /* @__PURE__ */ h(
            q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: $n },
              transition: d,
              children: /* @__PURE__ */ h(RM, {})
            },
            "failed"
          ) : f.status === "active" ? /* @__PURE__ */ h(
            q.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: $n },
              transition: d,
              children: /* @__PURE__ */ h(VM, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ h(
            q.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: $n },
              transition: $n
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ h("span", { className: K("text-caption min-w-0 flex-1 truncate transition-colors", IM[f.status]), children: f.label }),
          f.meta ? /* @__PURE__ */ h(
            "span",
            {
              "aria-hidden": f.status !== "done",
              className: K(
                "text-caption shrink-0 text-faint transition-opacity",
                f.status === "done" ? "opacity-100" : "opacity-0"
              ),
              children: f.meta
            }
          ) : null
        ]
      },
      f.id
    )) }),
    /* @__PURE__ */ h("span", { role: "status", className: "sr-only", children: c }),
    /* @__PURE__ */ h("span", { className: "sr-only", "aria-live": o || n ? "polite" : "off", children: o ? "Run complete" : n ? "Run failed" : "" })
  ] });
}
const FM = oe.out, km = /-?\d*\.?\d+/g, OM = "12", BM = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function zM(e) {
  const t = e.match(km);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function $M(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(km, OM);
    return { key: s, d: l, visible: !zM(l) };
  });
}
function w7({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = BM[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = ht(() => $M(o, a), [o, a]), u = ge() ? { duration: 0 } : { duration: Q.settle, ease: FM };
  return /* @__PURE__ */ h(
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
      children: l.map((d) => /* @__PURE__ */ h(
        q.path,
        {
          initial: !1,
          animate: { d: d.d, opacity: d.visible ? 1 : 0 },
          transition: u
        },
        d.key
      ))
    }
  );
}
const Mm = oe.out;
function jM({ value: e }) {
  const t = ge() === !0;
  return /* @__PURE__ */ h("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ h(_e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
    q.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: Mm },
      children: e
    },
    e
  ) }) });
}
function v7({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = F(0), s = I(!1), o = e.length;
  O(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, Zn("scan"));
  }, [o]);
  const a = rl(!0), l = e[0];
  if (!l) return null;
  const c = i + o, u = Math.min(i + 1, c), d = (f) => {
    r((p) => p + 1), t(l.id, f);
  };
  return /* @__PURE__ */ k("div", { className: K("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ k("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ k("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ h(jM, { value: u }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ k("span", { className: "sr-only", children: [
        "Question ",
        u,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ h(q.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: a.ref, children: /* @__PURE__ */ h(_e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ k(
      q.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Q.settle, ease: Mm },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ h("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((f) => /* @__PURE__ */ h(be, { variant: f.variant ?? "outline", onClick: () => d(f.id), children: f.label }, f.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const WM = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function _M(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function _d(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(WM);
  if (!n) return t;
  for (const i of _M(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function UM(e, t) {
  const n = _d(e), i = _d(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function HM(e, t) {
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
function GM(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Ud = 12;
function k7({ input: e, className: t }) {
  const [n, i] = F(null), [r, s] = F(!1), o = rl(n !== null), a = GM(e), l = a?.before !== void 0 ? UM(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = HM(a.before ?? "", a.after), d = r ? u : u.slice(0, Ud);
  return /* @__PURE__ */ k("div", { className: K("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1", children: c.map((f) => /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        "aria-expanded": n === f,
        onClick: () => i((p) => p === f ? null : f),
        className: K(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === f && "text-ink"
        ),
        children: f
      },
      f
    )) }),
    /* @__PURE__ */ h(q.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: o.ref, children: n !== null && u.length > 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((f, p) => /* @__PURE__ */ k(
        "span",
        {
          className: K(
            "px-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap",
            f.sign === "+" ? "bg-pass-wash text-ink-soft" : "bg-fail-wash text-ink-soft"
          ),
          children: [
            f.sign,
            " ",
            f.text
          ]
        },
        p
      )),
      !r && u.length > Ud ? /* @__PURE__ */ h(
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
const Sm = oe.out;
function M7({ active: e, label: t = "Drop the photo here" }) {
  const n = ge() === !0;
  return /* @__PURE__ */ h(_e, { initial: !1, children: e ? /* @__PURE__ */ h(
    q.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: Sm },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ h("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function S7({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = F(0), o = ge() === !0;
  return O(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: K("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ h(_e, { initial: !1, children: /* @__PURE__ */ h(
    q.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : Q.settle, ease: Sm },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function T7(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  t5 as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  D6 as AddPrinterDialog,
  v7 as ApprovalCard,
  m6 as AssistantMarkdown,
  H4 as BlurUpImage,
  p6 as BuildCard,
  be as Button,
  i7 as ChatPanel,
  m7 as CollapsibleBanner,
  j6 as ConfirmDialog,
  S7 as CyclingPlaceholder,
  b6 as DesignsCard,
  M7 as DropHint,
  k7 as EditChips,
  G6 as EmptyProject,
  H6 as EmptyShelf,
  P6 as ExportMenu,
  nm as Floating,
  J6 as FloatingHeader,
  eM as FoldChatContext,
  Z6 as HardwareList,
  J4 as HeaderCell,
  e7 as HeaderDivider,
  n7 as HeaderIcons,
  t7 as HeaderStack,
  O4 as HoldToConfirm,
  ee as Icon,
  go as IconButton,
  w7 as IconMorph,
  dm as IsoBox,
  y7 as LiveActivity,
  d7 as LoadingButton,
  W6 as Lockup,
  y6 as MeasurementCard,
  yl as Menu,
  x7 as NewItemsPill,
  q6 as NothingMatches,
  k6 as PRINTER,
  om as PanelStrip,
  _6 as PartCard,
  r7 as PartRail,
  N6 as PartSize,
  E6 as PrinterMenu,
  p7 as ProgressBar,
  U6 as ProjectCard,
  Us as SegmentedControl,
  v6 as SizeCard,
  h7 as SkeletonSwap,
  g6 as SpecCard,
  K6 as Stage,
  s7 as StageBuilding,
  Z4 as StageColumn,
  Y6 as StageEmpty,
  o7 as StageNotice,
  a7 as StageWaiting,
  c7 as StageWorking,
  b7 as TaskSteps,
  Yh as ToolStepCard,
  S2 as ToolStepGroup,
  u7 as UpdateCard,
  f7 as ValueFlash,
  C6 as ViewerIsland,
  l7 as WorkingFrame,
  w6 as askedSizes,
  Cd as bedLine,
  Sl as brand,
  HM as changedLines,
  a5 as changedSize,
  Uh as clock,
  $6 as colorName,
  O6 as countName,
  Zn as cue,
  F6 as currentVariant,
  x4 as decimals,
  UM as diffDefaults,
  o5 as dimensionSource,
  I6 as dirtyValues,
  Q as duration,
  oe as ease,
  ri as elapsedLabel,
  Gh as formatBbox,
  il as inches,
  h6 as initials,
  lm as isCount,
  Kt as isDark,
  B6 as isLength,
  _d as keywordDefaults,
  dk as motionUnit,
  X6 as owned,
  z6 as paramWords,
  T7 as photoDescription,
  Q4 as plainRow,
  S6 as plug,
  L6 as rangeFor,
  R6 as readSize,
  o6 as readSoundPrefs,
  Og as readThemeChoice,
  Hh as relativeTime,
  nl as rev,
  Ml as saidIn,
  s6 as setSoundEnabled,
  a6 as setSoundVolume,
  l6 as setThemeChoice,
  x6 as settledDesigns,
  V6 as sizeSaid,
  GM as sourceEdit,
  f6 as stackLabel,
  c6 as startTheme,
  T6 as steer,
  A6 as step,
  Nd as tidy,
  M6 as toolUnits,
  Q6 as totalHardware,
  sm as typedNumber,
  cm as unitOf,
  yM as useAsyncAction,
  rl as useAutoHeight,
  Op as useBeside,
  U4 as useBlurUpImage,
  SM as useCollapsibleBanner,
  Bp as useContextMenu,
  u6 as useCopyToClipboard,
  F4 as useHoldToConfirm,
  Zd as useIsDark,
  g7 as useLiveActivity,
  kM as useSkeletonSwap,
  DM as useTaskSteps,
  bM as useValueFlash,
  Qe as words
};
