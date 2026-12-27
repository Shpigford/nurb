import * as eo from "react";
import { useSyncExternalStore as Mm, useState as F, useRef as I, useEffect as O, useCallback as be, createContext as vn, useLayoutEffect as qe, useId as at, useContext as Se, useInsertionEffect as Qs, useMemo as ht, Children as Sm, isValidElement as Tm, Fragment as Js, createElement as Am, forwardRef as ea, Component as Cm, useImperativeHandle as Pd } from "react";
import { jsx as h, jsxs as k, Fragment as Y } from "react/jsx-runtime";
import K from "clsx";
import Nm from "react-markdown";
import { MathUtils as fn, Mesh as he, Ray as Pm, Matrix4 as gn, Vector3 as R, Group as fe, MeshStandardMaterial as Ti, MeshBasicMaterial as ze, GreaterDepth as Em, DoubleSide as Lt, IncrementWrapStencilOp as yo, BackSide as Dm, AlwaysStencilFunc as Lm, DecrementWrapStencilOp as xo, FrontSide as Rm, Color as bt, LineBasicMaterial as Ct, BufferAttribute as qt, PlaneGeometry as to, SphereGeometry as zi, BufferGeometry as kn, LineSegments as Ai, EdgesGeometry as ta, Box3 as st, Quaternion as Ir, Frustum as Vm, SRGBColorSpace as Ed, BoxGeometry as Dd, Vector2 as ot, Triangle as Ld, Euler as rs, RingGeometry as Im, CylinderGeometry as Fm, LatheGeometry as Om, WebGLRenderTarget as Bm, Scene as os, OrthographicCamera as zm, ShaderMaterial as Rd, TextureLoader as $m, CatmullRomCurve3 as jm, TubeGeometry as Wm, ExtrudeGeometry as _m, ShapeGeometry as Um, Float32BufferAttribute as Hm, Shape as Gm, Plane as na, DirectionalLight as qm, ShadowMaterial as Km, NeutralToneMapping as Ym, PCFShadowMap as Xm, PMREMGenerator as Zm, WebGLRenderer as Qm, ReplaceStencilOp as bo, NotEqualStencilFunc as Jm, PerspectiveCamera as eg, Raycaster as tg, Box2 as ng, Sphere as ig } from "three";
import { LineMaterial as Ut } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as dt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as yn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as rg } from "three/addons/controls/OrbitControls.js";
import { createPortal as Vd } from "react-dom";
import { GLTFLoader as Ll } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as og } from "three/addons/environments/RoomEnvironment.js";
const Id = {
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
function sg(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Id, e);
}
const ia = 0.05, ag = 0.05, lg = 1e-3, cg = 4;
function ug(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + ia);
}
function dg(e, t, n, i) {
  const r = n.attack + n.decay + ia, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let d = 0; d < s; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function fg(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function hg(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + ia));
}
function pg(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(lg) / Math.log(e.feedback)));
}
let wo = null;
function mg(e) {
  if (wo)
    return wo;
  const t = e.createGain();
  t.gain.value = cg;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), wo = t, t;
}
function Rl(e, t, n) {
  const i = e.currentTime, r = mg(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? fg(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? ug(e, s, l, c) : dg(e, s, l, c);
  }
  const a = (hg(t) + pg(t.shimmer) + ag) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let or = null, ss = !0, as = 1;
function Fd(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function gg(e) {
  typeof e == "boolean" && (ss = e);
}
function yg(e) {
  as = Fd(e, as);
}
function xg() {
  if (or)
    return or;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    or = new e();
  } catch {
    return null;
  }
  return or;
}
function bg(e = "chime", t) {
  if (!ss || !sg(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = as * Fd(t?.volume, 1);
  if (n === 0)
    return;
  const i = xg();
  if (!i)
    return;
  const r = Id[e];
  if (i.state === "running")
    Rl(i, r, n);
  else
    try {
      i.resume().then(() => {
        ss && i.state === "running" && Rl(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Wn = "nurb-sound-enabled", ra = "nurb-sound-volume", Vl = "nurb-completion-sound", oa = 0.6;
function cn(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Fr(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function sa(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : oa;
}
function L6() {
  const e = cn(Vl);
  e !== null && (e === "off" && cn(Wn) === null && Fr(Wn, "off"), Fr(Vl, null));
  const t = cn(Wn) !== "off", n = cn(ra), i = n === null ? oa : sa(Number(n));
  return aa(t, i), { enabled: t, volume: i };
}
function R6(e) {
  Fr(Wn, e ? null : "off"), aa(e, wg());
}
function V6(e) {
  const t = sa(e);
  Fr(ra, String(t)), aa(cn(Wn) !== "off", t);
}
function wg() {
  const e = cn(ra);
  return e === null ? oa : sa(Number(e));
}
function aa(e, t) {
  try {
    gg(e), yg(t);
  } catch {
  }
}
function qn(e, t) {
  if (!(typeof window > "u") && cn(Wn) !== "off")
    try {
      bg(e, t);
    } catch {
    }
}
const ls = "nurb-theme", Od = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function vg() {
  let e = null;
  try {
    e = localStorage.getItem(ls);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function cs() {
  const e = vg(), t = e === "dark" || e === "system" && !!Od?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function I6(e) {
  try {
    e === "system" ? localStorage.removeItem(ls) : localStorage.setItem(ls, e);
  } catch {
  }
  cs();
}
function F6() {
  cs(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), Od?.addEventListener("change", cs);
}
const Ht = () => document.documentElement.dataset.theme === "dark", kg = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Bd = () => Mm(kg, Ht, () => !1), X = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, oe = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function O6({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = F("idle"), s = I(null);
  O(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = be(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = be(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!Mg(l)) throw new Error("clipboard unavailable");
        qn("success"), t?.(l), o("copied");
      } catch (c) {
        qn("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function Mg(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Sg = {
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
      children: Sg[e]
    }
  );
}
const la = vn({});
function $i(e) {
  const t = I(null);
  return t.current === null && (t.current = e()), t.current;
}
const Tg = typeof window < "u", Ci = Tg ? qe : O, ji = /* @__PURE__ */ vn(null);
function ca(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function xn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const pt = (e, t, n) => n > t ? t : n < e ? e : n;
function us(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Mn = () => {
}, tt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Mn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(us(t, n));
}, tt = (e, t, n) => {
  if (!e)
    throw new Error(us(t, n));
});
const Nt = {}, ua = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), da = (e) => typeof e == "object" && e !== null, fa = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function zd(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const ft = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Wi = (...e) => e.reduce((t, n) => (i) => n(t(i))), Kn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Or {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return ca(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    xn(this.subscriptions, t);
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
const Xe = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Je = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, $d = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Il = /* @__PURE__ */ new Set();
function no(e, t, n) {
  e || Il.has(t) || (console.warn(us(t, n)), Il.add(t));
}
const Ag = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, jd = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, Cg = 1e-7, Ng = 12;
function Pg(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = jd(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > Cg && ++a < Ng);
  return o;
}
// @__NO_SIDE_EFFECTS__
function _i(e, t, n, i) {
  if (e === t && n === i)
    return ft;
  const r = (s) => Pg(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : jd(r(s), t, i);
}
const Wd = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, ha = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), _d = /* @__PURE__ */ _i(0.33, 1.53, 0.69, 0.99), pa = /* @__PURE__ */ ha(_d), Ud = /* @__PURE__ */ Wd(pa), Hd = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * pa(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), ma = (e) => 1 - Math.sin(Math.acos(e)), Gd = /* @__PURE__ */ ha(ma), qd = /* @__PURE__ */ Wd(ma), Eg = /* @__PURE__ */ _i(0.42, 0, 1, 1), Dg = /* @__PURE__ */ _i(0, 0, 0.58, 1), Kd = /* @__PURE__ */ _i(0.42, 0, 0.58, 1), Yd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Xd(e, t) {
  return /* @__PURE__ */ Yd(e) ? e[Ag(0, e.length, t)] : e;
}
const Zd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Fl = {
  linear: ft,
  easeIn: Eg,
  easeInOut: Kd,
  easeOut: Dg,
  circIn: ma,
  circInOut: qd,
  circOut: Gd,
  backIn: pa,
  backInOut: Ud,
  backOut: _d,
  anticipate: Hd
}, Lg = (e) => typeof e == "string", Ol = (e) => {
  if (/* @__PURE__ */ Zd(e)) {
    tt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ _i(t, n, i, r);
  } else if (Lg(e))
    return tt(Fl[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Fl[e];
  return e;
}, sr = [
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
function Rg(e) {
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
      const m = d && i ? t : n;
      return u && s.add(c), m.add(c), c;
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
const Vg = 40;
function Qd(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = sr.reduce((w, T) => (w[T] = Rg(s), w), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: f, render: m, postRender: p } = o, y = () => {
    const w = Nt.useManualTiming, T = w ? r.timestamp : performance.now();
    n = !1, w || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(T - r.timestamp, Vg), 1)), r.timestamp = T, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), f.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(y));
  }, x = () => {
    n = !0, i = !0, r.isProcessing || e(y);
  };
  return { schedule: sr.reduce((w, T) => {
    const A = o[T];
    return w[T] = (E, N = !1, P = !1) => (n || x(), A.schedule(E, N, P)), w;
  }, {}), cancel: (w) => {
    for (let T = 0; T < sr.length; T++)
      o[sr[T]].cancel(w);
  }, state: r, steps: o };
}
const { schedule: ie, cancel: Pt, state: ke, steps: vo } = /* @__PURE__ */ Qd(typeof requestAnimationFrame < "u" ? requestAnimationFrame : ft, !0);
let wr;
function Ig() {
  wr = void 0;
}
const Be = {
  now: () => (wr === void 0 && Be.set(ke.isProcessing || Nt.useManualTiming ? ke.timestamp : performance.now()), wr),
  set: (e) => {
    wr = e, queueMicrotask(Ig);
  }
}, _n = (e) => Math.round(e * 1e5) / 1e5, Jd = (e) => (t) => typeof t == "string" && t.startsWith(e), ef = /* @__PURE__ */ Jd("--"), Fg = /* @__PURE__ */ Jd("var(--"), ga = (e) => Fg(e) ? Og.test(e.split("/*")[0].trim()) : !1, Og = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Bl(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Zn = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Ni = {
  ...Zn,
  transform: (e) => pt(0, 1, e)
}, ar = {
  ...Zn,
  default: 1
}, ya = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Bg(e) {
  return e == null;
}
const zg = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, xa = (e, t) => (n) => !!(typeof n == "string" && zg.test(n) && n.startsWith(e) || t && !Bg(n) && Object.prototype.hasOwnProperty.call(n, t)), tf = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(ya);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, $g = (e) => pt(0, 255, e), ko = {
  ...Zn,
  transform: (e) => Math.round($g(e))
}, un = {
  test: /* @__PURE__ */ xa("rgb", "red"),
  parse: /* @__PURE__ */ tf("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + ko.transform(e) + ", " + ko.transform(t) + ", " + ko.transform(n) + ", " + _n(Ni.transform(i)) + ")"
};
function jg(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const ds = {
  test: /* @__PURE__ */ xa("#"),
  parse: jg,
  transform: un.transform
}, Ui = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), St = /* @__PURE__ */ Ui("deg"), yt = /* @__PURE__ */ Ui("%"), $ = /* @__PURE__ */ Ui("px"), Wg = /* @__PURE__ */ Ui("vh"), _g = /* @__PURE__ */ Ui("vw"), zl = {
  ...yt,
  parse: (e) => yt.parse(e) / 100,
  transform: (e) => yt.transform(e * 100)
}, On = {
  test: /* @__PURE__ */ xa("hsl", "hue"),
  parse: /* @__PURE__ */ tf("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + yt.transform(_n(t)) + ", " + yt.transform(_n(n)) + ", " + _n(Ni.transform(i)) + ")"
}, Me = {
  test: (e) => un.test(e) || ds.test(e) || On.test(e),
  parse: (e) => un.test(e) ? un.parse(e) : On.test(e) ? On.parse(e) : ds.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? un.transform(e) : On.transform(e),
  getAnimatableNone: (e) => {
    const t = Me.parse(e);
    return t.alpha = 0, Me.transform(t);
  }
}, Ug = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, nf = /* @__PURE__ */ new RegExp(ya.source), rf = /* @__PURE__ */ new RegExp(Ug.source, "i");
function Hg(e) {
  return isNaN(e) && typeof e == "string" && (nf.test(e) || rf.test(e));
}
const of = "number", sf = "color", Gg = "var", qg = "var(", $l = "${}", Kg = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Yg(e) {
  const t = e.toString();
  return nf.test(t) || rf.test(t);
}
function Pi(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(Kg, (l) => (Me.test(l) ? (i.color.push(s), r.push(sf), n.push(Me.parse(l))) : l.startsWith(qg) ? (i.var.push(s), r.push(Gg), n.push(l)) : (i.number.push(s), r.push(of), n.push(parseFloat(l))), ++s, $l)).split($l);
  return { values: n, split: a, indexes: i, types: r };
}
function Xg(e) {
  return Pi(e).values;
}
function af({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === of ? r += _n(i[s]) : o === sf ? r += Me.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function Zg(e) {
  return af(Pi(e));
}
const Qg = (e) => typeof e == "number" ? 0 : Me.test(e) ? Me.getAnimatableNone(e) : e, Jg = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Qg(e);
function e0(e) {
  const t = Pi(e);
  return af(t)(t.values.map((i, r) => Jg(i, t.split[r])));
}
const et = {
  test: Hg,
  parse: Xg,
  createTransformer: Zg,
  getAnimatableNone: e0
};
function Mo(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function t0({ hue: e, saturation: t, lightness: n, alpha: i }) {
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
function Br(e, t) {
  return (n) => n > 0 ? t : e;
}
const re = (e, t, n) => e + (t - e) * n, So = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, n0 = [ds, un, On], i0 = (e) => n0.find((t) => t.test(e));
function jl(e) {
  const t = i0(e);
  if (!t)
    return Mn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === On && (n = t0(n)), n;
}
const Wl = (e, t) => {
  const n = jl(e), i = jl(t);
  if (!n || !i)
    return Br(e, t);
  const r = { ...n };
  return (s) => (r.red = So(n.red, i.red, s), r.green = So(n.green, i.green, s), r.blue = So(n.blue, i.blue, s), r.alpha = re(n.alpha, i.alpha, s), un.transform(r));
}, fs = /* @__PURE__ */ new Set(["none", "hidden"]);
function r0(e, t) {
  return fs.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function o0(e, t) {
  return (n) => re(e, t, n);
}
function ba(e) {
  return typeof e == "number" ? o0 : typeof e == "string" ? ga(e) ? Br : Me.test(e) ? Wl : l0 : Array.isArray(e) ? lf : typeof e == "object" ? Me.test(e) ? Wl : s0 : Br;
}
function lf(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => ba(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function s0(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = ba(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function a0(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const l0 = (e, t) => {
  const n = et.createTransformer(t), i = Pi(e), r = Pi(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? fs.has(e) && !r.values.length || fs.has(t) && !i.values.length ? r0(e, t) : Wi(lf(a0(i, r), r.values), n) : (Mn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Br(e, t));
}, _l = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function c0(e, t) {
  const n = _l.exec(e);
  if (!n)
    return;
  const i = _l.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => _n(re(s, o, a)) + r;
}
function wa(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return re(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = c0(e, t);
    if (r)
      return r;
  }
  return ba(e)(e, t);
}
const u0 = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ie.update(t, n),
    stop: () => Pt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ke.isProcessing ? ke.timestamp : Be.now()
  };
}, cf = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, va = 2e4;
function ka(e, t = 50, n = va, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function uf(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(ka(i), va);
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
function hs(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const d0 = 12;
function f0(e, t, n) {
  let i = n;
  for (let r = 1; r < d0; r++)
    i = i - e(i) / t(i);
  return i;
}
const To = 1e-3;
function h0({ duration: e = pe.duration, bounce: t = pe.bounce, velocity: n = pe.velocity, mass: i = pe.mass }) {
  let r, s;
  Mn(e <= /* @__PURE__ */ Xe(pe.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = pt(pe.minDamping, pe.maxDamping, o), e = pt(pe.minDuration, pe.maxDuration, /* @__PURE__ */ Je(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, f = u - n, m = hs(c, o), p = Math.exp(-d);
    return To - f / m * p;
  }, s = (c) => {
    const d = c * o * e, f = d * n + n, m = o * o * c * c * e, p = Math.exp(-d), y = hs(c * c, o);
    return (-r(c) + To > 0 ? -1 : 1) * ((f - m) * p) / y;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -To + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = f0(r, s, a);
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
const df = ["duration", "bounce"], ff = ["stiffness", "damping", "mass"];
function zr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function p0(e) {
  let t = {
    velocity: pe.velocity,
    stiffness: pe.stiffness,
    damping: pe.damping,
    mass: pe.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!zr(e, ff) && zr(e, df))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * pt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: pe.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = h0({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: pe.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Ei(e = pe.visualDuration, t = pe.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = p0({
    ...n,
    velocity: -/* @__PURE__ */ Je(n.velocity || 0)
  }), f = a / (2 * Math.sqrt(o * l)), m = /* @__PURE__ */ Je(Math.sqrt(o / l)), p = f * m, y = {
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
    const N = hs(m, f), P = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    w = () => {
      P.A = (y.velocity + p * y.delta) / N, P.sinC = p * P.A + y.delta * N, P.cosC = p * y.delta - P.A * N;
    };
    const S = (M) => {
      M !== P.t && (P.t = M, P.env = Math.exp(-p * M), P.sin = Math.sin(N * M), P.cos = Math.cos(N * M));
    };
    b = (M) => (S(M), y.target - P.env * (P.A * P.sin + y.delta * P.cos)), v = (M) => (S(M), P.env * (P.sinC * P.sin + P.cosC * P.cos));
  } else if (f === 1) {
    b = (P) => y.target - Math.exp(-m * P) * (y.delta + (y.velocity + m * y.delta) * P);
    const N = { C: 0 };
    w = () => {
      N.C = y.velocity + m * y.delta;
    }, v = (P) => Math.exp(-m * P) * (m * N.C * P - y.velocity);
  } else {
    const N = m * Math.sqrt(f * f - 1);
    b = (S) => {
      const M = Math.exp(-p * S), V = Math.min(N * S, 300);
      return y.target - M * ((y.velocity + p * y.delta) * Math.sinh(V) + N * y.delta * Math.cosh(V)) / N;
    };
    const P = { P: 0, sinh: 0, cosh: 0 };
    w = () => {
      P.P = (y.velocity + p * y.delta) / N, P.sinh = p * P.P - y.delta * N, P.cosh = p * y.delta - P.P * N;
    }, v = (S) => {
      const M = Math.exp(-p * S), V = Math.min(N * S, 300);
      return M * (P.sinh * Math.sinh(V) + P.cosh * Math.cosh(V));
    };
  }
  w();
  const T = !zr(n, ff) && zr(n, df), A = d && c || null, E = {
    calculatedDuration: A,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (N, P) => {
      y.target = N[N.length - 1], y.delta = y.target - N[0], y.velocity = T ? 0 : -/* @__PURE__ */ Je(P), n.restSpeed && n.restDelta || x(), E.calculatedDuration = A, s.done = !1, w();
    },
    velocity: (N) => /* @__PURE__ */ Xe(v(N)),
    next: (N) => {
      const P = b(N);
      if (d)
        s.done = N >= c;
      else {
        const S = /* @__PURE__ */ Xe(v(N));
        s.done = Math.abs(S) <= y.restSpeed && Math.abs(y.target - P) <= y.restDelta;
      }
      return s.value = s.done ? y.target : P, s;
    },
    toString: () => {
      const N = Math.min(ka(E), va), P = cf((S) => E.next(N * S).value, N, 30);
      return N + "ms " + P;
    },
    toTransition: () => {
    }
  };
  return E;
}
Ei.applyToOptions = (e) => {
  const t = uf(e, 100, Ei);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Xe(t.duration), e.type = "keyframes", e;
};
function ps({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
  const d = e[0], f = {
    done: !1,
    value: d
  }, m = (N) => N < a || N > l, p = (N) => a === void 0 ? l : l === void 0 || Math.abs(a - N) < Math.abs(l - N) ? a : l;
  let y = n * t;
  const x = d + y, b = o === void 0 ? x : o(x);
  b !== x && (y = b - d);
  const v = (N) => -y * Math.exp(-N / i), w = (N) => {
    const P = v(N);
    f.done = Math.abs(P) <= c, f.value = f.done ? b : b + P;
  };
  let T, A;
  const E = (N) => {
    m(f.value) && (T = N, A = Ei({
      keyframes: [f.value, p(f.value)],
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
  return E(0), {
    calculatedDuration: null,
    next: (N) => {
      let P = !1;
      return !A && T === void 0 && (P = !0, w(N), E(N)), T !== void 0 && N >= T ? A.next(N - T) : (!P && w(N), f);
    }
  };
}
function m0(e, t, n) {
  const i = [], r = n || Nt.mix || wa, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || ft : t;
      a = Wi(l, a);
    }
    i.push(a);
  }
  return i;
}
function hf(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (tt(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = m0(t, i, r), l = a.length, c = (u) => {
    if (o && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const f = /* @__PURE__ */ Kn(e[d], e[d + 1], u);
    return a[d](f);
  };
  return n ? (u) => c(pt(e[0], e[s - 1], u)) : c;
}
function pf(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Kn(0, t, i);
    e.push(re(n, 1, r));
  }
}
function mf(e) {
  const t = [0];
  return pf(t, e.length - 1), t;
}
function g0(e, t) {
  return e.map((n) => n * t);
}
function y0(e, t) {
  return e.map(() => t || Kd).splice(0, e.length - 1);
}
function Bn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Yd(i) ? i.map(Ol) : Ol(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (Nt.mix || wa)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? pt(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = g0(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : mf(t),
    e
  ), a = hf(o, t, {
    ease: Array.isArray(r) ? r : y0(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const x0 = 5;
function b0(e, t, n) {
  const i = Math.max(t - x0, 0);
  return /* @__PURE__ */ $d(n - e(i), t - i);
}
function w0(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : b0((i) => e.next(i).value, t, e.next(t).value);
}
const v0 = (e) => e !== null;
function io(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(v0), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const k0 = {
  decay: ps,
  inertia: ps,
  tween: Bn,
  keyframes: Bn,
  spring: Ei
};
function gf(e) {
  typeof e.type == "string" && (e.type = k0[e.type]);
}
function yf(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Be.now(),
    frameTimestamp: ke.timestamp,
    frameIsProcessing: ke.isProcessing
  };
}
function xf(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...yf("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function M0(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...yf("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Ma {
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
const S0 = (e) => e / 100;
class $r extends Ma {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Be.now() && this.tick(Be.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), xf(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    gf(t);
    const { type: n = Bn, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Bn;
    process.env.NODE_ENV !== "production" && l !== Bn && tt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Bn && typeof a[0] != "number" && (this.mixKeyframes = Wi(S0, wa(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = ka(c));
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
    const { delay: c = 0, keyframes: u, repeat: d, repeatType: f, repeatDelay: m, type: p, onUpdate: y, finalKeyframe: x } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), v = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let w = this.currentTime, T = i;
    if (d) {
      const P = Math.min(this.currentTime, r) / a;
      let S = Math.floor(P), M = P % 1;
      !M && P >= 1 && (M = 1), M === 1 && S--, S = Math.min(S, d + 1), S % 2 && (f === "reverse" ? (M = 1 - M, m && (M -= m / a)) : f === "mirror" && (T = o)), w = pt(0, 1, M) * a;
    }
    let A;
    v ? (this.delayState.value = u[0], A = this.delayState) : A = T.next(w), s && !v && (A.value = s(A.value));
    let { done: E } = A;
    !v && l !== null && (E = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const N = this.holdTime === null && (this.state === "finished" || this.state === "running" && E);
    return N && p !== ps && (A.value = io(u, this.options, x, this.speed)), y && y(A.value), N && this.finish(), A;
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
    return w0(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(Be.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Je(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = u0, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(Be.now()), this.holdTime = this.currentTime;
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
const T0 = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function A0(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(ya) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = T0.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const C0 = /\b([a-z-]*)\(.*?\)/gu, ms = {
  ...et,
  getAnimatableNone: (e) => {
    const t = e.match(C0);
    return t ? t.map(A0).join(" ") : e;
  }
}, gs = {
  ...et,
  getAnimatableNone: (e) => {
    const t = et.parse(e);
    return et.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Ul = {
  ...Zn,
  transform: Math.round
}, ys = {
  rotate: St,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: St,
  rotateX: St,
  rotateY: St,
  rotateZ: St,
  scale: ar,
  scaleX: ar,
  scaleY: ar,
  scaleZ: ar,
  skew: St,
  skewX: St,
  skewY: St,
  distance: $,
  translateX: $,
  translateY: $,
  translateZ: $,
  x: $,
  y: $,
  z: $,
  perspective: $,
  transformPerspective: $,
  opacity: Ni,
  originX: zl,
  originY: zl,
  originZ: $
}, xt = {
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
  ...ys,
  zIndex: Ul,
  // SVG
  fillOpacity: Ni,
  strokeOpacity: Ni,
  numOctaves: Ul
}, N0 = {
  ...xt,
  // Color props
  color: Me,
  backgroundColor: Me,
  outlineColor: Me,
  fill: Me,
  stroke: Me,
  // Border props
  borderColor: Me,
  borderTopColor: Me,
  borderRightColor: Me,
  borderBottomColor: Me,
  borderLeftColor: Me,
  filter: ms,
  WebkitFilter: ms,
  mask: gs,
  WebkitMask: gs
}, bf = (e) => N0[e], P0 = /* @__PURE__ */ new Set([ms, gs]);
function Sa(e, t) {
  let n = bf(e);
  return P0.has(n) || (n = et), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function E0(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const dn = (e) => e * 180 / Math.PI, xs = (e) => {
  const t = dn(Math.atan2(e[1], e[0]));
  return bs(t);
}, D0 = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: xs,
  rotateZ: xs,
  skewX: (e) => dn(Math.atan(e[1])),
  skewY: (e) => dn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, bs = (e) => (e = e % 360, e < 0 && (e += 360), e), Hl = xs, Gl = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), ql = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), L0 = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Gl,
  scaleY: ql,
  scale: (e) => (Gl(e) + ql(e)) / 2,
  rotateX: (e) => bs(dn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => bs(dn(Math.atan2(-e[2], e[0]))),
  rotateZ: Hl,
  rotate: Hl,
  skewX: (e) => dn(Math.atan(e[4])),
  skewY: (e) => dn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function ws(e) {
  return e.includes("scale") ? 1 : 0;
}
function vs(e, t) {
  if (!e || e === "none")
    return ws(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = L0, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = D0, r = a;
  }
  if (!r)
    return ws(t);
  const s = i[t], o = r[1].split(",").map(R0);
  return typeof s == "function" ? s(o) : o[s];
}
const wf = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return vs(n, t);
};
function R0(e) {
  return parseFloat(e.trim());
}
const Gt = [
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
], Rt = /* @__PURE__ */ new Set([...Gt, "pathRotation"]), Kl = (e) => e === Zn || e === $, V0 = /* @__PURE__ */ new Set(["x", "y", "z"]), I0 = Gt.filter((e) => !V0.has(e));
function F0(e) {
  const t = [];
  return I0.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const O0 = /* @__PURE__ */ new Set(["bottom", "right"]);
function Yl(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const hn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Yl(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Yl(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => vs(e, "x"),
  y: ({ transform: e }) => vs(e, "y")
};
hn.translateX = hn.x;
hn.translateY = hn.y;
const pn = /* @__PURE__ */ new Set();
let ks = !1, Ms = !1, Ss = !1;
function vf() {
  if (Ms) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    pn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), O0.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = F0(r);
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
  Ms = !1, ks = !1, pn.forEach((e) => e.complete(Ss)), pn.clear();
}
function kf() {
  pn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Ms = !0);
  });
}
function B0() {
  Ss = !0, kf(), vf(), Ss = !1;
}
function z0(e, t, n) {
  if (typeof e == "string") {
    if (ua(e) || fa(e))
      return parseFloat(e);
    if (!et.test(e) && et.test(n))
      return Sa(t, n);
  }
  return e ?? void 0;
}
class Ta {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (pn.add(this), ks || (ks = !0, ie.read(kf), ie.resolveKeyframes(vf))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = z0(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    E0(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), pn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (pn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Aa = (e) => e.startsWith("--");
function Mf(e, t, n) {
  Aa(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const $0 = {};
function Sf(e, t) {
  const n = /* @__PURE__ */ zd(e);
  return () => $0[t] ?? n();
}
const j0 = /* @__PURE__ */ Sf(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Tf = /* @__PURE__ */ Sf(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), mi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Xl = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ mi([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ mi([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ mi([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ mi([0.33, 1.53, 0.69, 0.99])
};
function Af(e, t) {
  if (e)
    return typeof e == "function" ? Tf() ? cf(e, t) : "ease-out" : /* @__PURE__ */ Zd(e) ? mi(e) : Array.isArray(e) ? e.map((n) => Af(n, t) || Xl.easeOut) : Xl[e];
}
function W0(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = Af(a, r);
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
function Ca(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function _0({ type: e, ...t }) {
  return Ca(e) && Tf() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Cf extends Ma {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, tt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = _0(t);
    this.animation = W0(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = io(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), Mf(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, xf(this, t, c);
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && j0() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), ft) : r(this);
  }
}
const Nf = {
  anticipate: Hd,
  backInOut: Ud,
  circInOut: qd
};
function U0(e) {
  return e in Nf;
}
function H0(e) {
  typeof e.ease == "string" && U0(e.ease) && (e.ease = Nf[e.ease]);
}
const Ao = 10;
class G0 extends Cf {
  constructor(t) {
    H0(t), gf(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new $r({
      ...o,
      autoplay: !1
    }), l = Math.max(Ao, Be.now() - this.startTime), c = pt(0, Ao, l - Ao), u = a.sample(l).value, { name: d } = this.options;
    s && d && Mf(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const Zl = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(et.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function q0(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function K0(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = Zl(r, t), a = Zl(s, t);
  return !o || !a ? (o !== a && Mn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : q0(e) || (n === "spring" || Ca(n)) && i;
}
function Ts(e) {
  e.duration = 0, e.type = "keyframes";
}
const As = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Y0 = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function X0(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Y0.test(e[t]))
      return !0;
  return !1;
}
const Ql = /* @__PURE__ */ new Set([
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
]), Z0 = /* @__PURE__ */ zd(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Q0(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(As.has(n) || Ql.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return Z0() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (As.has(n) || Ql.has(n) && X0(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const J0 = 40;
class e1 extends Ma {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Be.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || Ta;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, o, !u), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = Be.now();
    let d = !0;
    K0(t, s, o, a) || (d = !1, (Nt.instantAnimations || !l) && u?.(io(t, i, n)), t[0] = t[t.length - 1], Ts(i), i.repeat = 0);
    const f = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > J0 ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = f), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = d && !c && Q0(i);
    let y;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        y = new G0(i);
      } catch {
        y = new $r(i);
      }
    } else
      y = new $r(i);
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
    return this._animation || (this.keyframeResolver?.resume(), B0()), this._animation;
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
class t1 {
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
    return Jl(this.animations, "duration");
  }
  get iterationDuration() {
    return Jl(this.animations, "iterationDuration");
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
function Jl(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class n1 extends t1 {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Pf(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const ec = 30, i1 = (e) => !isNaN(parseFloat(e)), xi = {
  current: void 0
};
class bi {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = Be.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Be.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = i1(this.current));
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
    return process.env.NODE_ENV !== "production" && no(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Or())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Or(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return xi.current && xi.current.push(this), this.current;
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
    const t = Be.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > ec)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, ec);
    return /* @__PURE__ */ $d(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Et(e, t) {
  return new bi(e, t);
}
function Ef(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Na(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Ef(n, e) : n;
}
const r1 = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, o1 = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), s1 = {
  type: "keyframes",
  duration: 0.8
}, a1 = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, l1 = (e, { keyframes: t }) => t.length > 2 ? s1 : Rt.has(e) ? e.startsWith("scale") ? o1(t[1]) : r1 : a1, c1 = /* @__PURE__ */ new Set([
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
function u1(e) {
  for (const t in e)
    if (!c1.has(t))
      return !0;
  return !1;
}
const ro = (e, t, n, i = {}, r, s) => (o) => {
  const a = Na(i, e) || {}, l = a.delay || i.delay || 0;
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
  u1(a) || Object.assign(u, l1(e, u)), u.duration && (u.duration = /* @__PURE__ */ Xe(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ Xe(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (Ts(u), u.delay === 0 && (d = !0)), (Nt.instantAnimations || Nt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, Ts(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const f = io(u.keyframes, a);
    if (f !== void 0) {
      ie.update(() => {
        u.onUpdate(f), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new $r(u) : new e1(u);
}, d1 = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function f1(e) {
  const t = d1.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const h1 = 4;
function Df(e, t, n = 1) {
  tt(n <= h1, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = f1(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return ua(o) ? parseFloat(o) : o;
  }
  return ga(r) ? Df(r, t, n + 1) : r;
}
function tc(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Pa(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = tc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = tc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function mn(e, t, n) {
  const i = e.getProps();
  return Pa(i, t, n !== void 0 ? n : i.custom, e);
}
const Ea = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Gt
]), Cs = (e) => Array.isArray(e);
function p1(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Et(n));
}
function m1(e) {
  return Cs(e) ? e[e.length - 1] || 0 : e;
}
function g1(e, t) {
  const n = mn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = m1(s[o]);
    p1(e, o, a);
  }
}
const Te = (e) => !!(e && e.getVelocity);
function y1(e) {
  return !!(Te(e) && e.add);
}
function Ns(e, t) {
  const n = e.getValue("willChange");
  if (y1(n))
    return n.add(t);
  if (!n && Nt.WillChange) {
    const i = new Nt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Hi(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const x1 = "framerAppearId", Lf = "data-" + Hi(x1);
function Rf(e) {
  return e.props[Lf];
}
const b1 = typeof window < "u";
function w1({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Vf(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Ef(s, l) : l;
  const c = s?.reduceMotion, u = s?.skipAnimations;
  i && (s = i);
  const d = [], f = r && e.animationState && e.animationState.getState()[r], m = s?.path;
  m && m.animateVisualElement(e, a, s, n, d);
  for (const p in a) {
    const y = e.getValue(p, e.latestValues[p] ?? null), x = a[p];
    if (x === void 0 || f && w1(f, p))
      continue;
    const b = {
      delay: n,
      ...Na(s || {}, p)
    };
    u && (b.skipAnimations = !0);
    const v = y.get();
    if (v !== void 0 && !y.isAnimating() && !Array.isArray(x) && x === v && !b.velocity) {
      ie.update(() => y.set(x));
      continue;
    }
    let w = !1;
    if (b1 && window.MotionHandoffAnimation) {
      const E = Rf(e);
      if (E) {
        const N = window.MotionHandoffAnimation(E, p, ie);
        N !== null && (b.startTime = N, w = !0);
      }
    }
    Ns(e, p);
    const T = c ?? e.shouldReduceMotion;
    y.start(ro(p, y, x, T && Ea.has(p) ? { type: !1 } : b, e, w));
    const A = y.animation;
    A && d.push(A);
  }
  if (o) {
    const p = () => ie.update(() => {
      o && g1(e, o);
    });
    d.length ? Promise.all(d).then(p) : p();
  }
  return d;
}
function Ps(e, t, n = {}) {
  const i = mn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(Vf(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return v1(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function v1(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Ps(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + Pf(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function k1(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => Ps(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Ps(e, t, n);
  else {
    const r = typeof t == "function" ? mn(e, t, n.custom) : t;
    i = Promise.all(Vf(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const M1 = {
  test: (e) => e === "auto",
  parse: (e) => e
}, S1 = (e) => (t) => t.test(e), T1 = [Zn, $, yt, St, _g, Wg, M1], nc = (e) => T1.find(S1(e));
function A1(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || fa(e) : !0;
}
const C1 = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function N1(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !C1.has(s) && Yg(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = Sa(n, r));
}
class If extends Ta {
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
      if (typeof d == "string" && (d = d.trim(), ga(d))) {
        const f = Df(d, n.current);
        f !== void 0 && (t[u] = f), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !Ea.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = nc(r), a = nc(s), l = Bl(r), c = Bl(s);
    if (l !== c && hn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (Kl(o) && Kl(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else hn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || A1(t[r])) && i.push(r);
    i.length && N1(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return hn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Da = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], La = [];
function P1(e) {
  tt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Ff(e), La.unshift(e);
}
function Ff(e) {
  xn(La, e);
}
function E1(e) {
  return La.find((t) => t.test(e));
}
function Of(e, t, n = {}, i) {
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
    u.start(ro(l, u, c, o && Ea.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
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
function Bf(e, t, n, i, r) {
  return Of((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = D1(l) ?? e.read(t, s, l), tt(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Et(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function D1(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Un(e) {
  return da(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Qn(e) {
  return da(e) && "ownerSVGElement" in e;
}
const Dt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Ra(e, t, n) {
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
class L1 {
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
function Va(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new L1(t);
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
const R1 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, ic = {};
function V1(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (ic[o] || (ic[o] = (R1[o] || o) + "(")) + Dt(a, ys[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Dt(r, ys.pathRotation) + ")"), t || "none";
}
const I1 = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Co = (e, t) => Dt(e.get(t)?.get(), xt[t]), Ia = (e, t, n, i) => {
  let r, s;
  if (Rt.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => Gt.indexOf(a) - Gt.indexOf(l)));
    }
    t.get("transform") || (!Un(e) && !t.get("transformBox") && Ia(e, t, "transformBox", new bi("fill-box")), t.set("transform", new bi("none"), () => {
      e.style.transform = V1(t);
    })), s = t.get("transform");
  } else I1.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new bi(""), () => {
    const o = Co(t, "originX") ?? "50%", a = Co(t, "originY") ?? "50%", l = Co(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : Aa(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Dt(i.get(), xt[n]);
  };
  return t.set(n, i, r, s);
}, F1 = (e) => Un(e) || Qn(e), zf = (e, t) => {
  if (Rt.has(t))
    return wf(e, t);
  const n = getComputedStyle(e), i = Aa(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, O1 = /* @__PURE__ */ Va(Ia, {
  test: F1,
  read: zf
}), B1 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, z1 = Gt.length;
function $1(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < z1; o++) {
    const a = Gt[o], l = e[a];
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
      const u = Dt(l, xt[a]);
      if (!c) {
        r = !1;
        const d = B1[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Dt(s, xt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Fa(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Rt.has(l)) {
      o = !0;
      continue;
    } else if (ef(l)) {
      r[l] = c;
      continue;
    } else {
      const u = Dt(c, xt[l]);
      l.startsWith("origin") ? (a = !0, s[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (o || n ? i.transform = $1(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = s;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const j1 = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, W1 = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function _1(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? j1 : W1;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const Oa = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function $f(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if (Fa(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: f } = e;
  for (const m of Oa)
    d[m] !== void 0 && (f[m] = d[m], delete d[m]);
  (f.transform || d.transformOrigin) && (f.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), f.transform && (f.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && _1(d, r, s, o, !1);
}
function U1(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const rc = (e, t, n, i, r = n) => {
  const s = U1(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = Hi(r));
  const o = xt[n] || xt[r], a = s ? () => {
    e[r] = Dt(i.get(), xt[n]);
  } : () => {
    const l = Dt(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function H1(e, t, n, i) {
  return ie.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new bi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const G1 = (e, t, n, i) => n.startsWith("path") ? H1(e, t, n, i) : n.startsWith("attr") ? rc(e, t, n, i, jf(n)) : (n in e.style ? Ia : rc)(e, t, n, i), q1 = (e, t) => Rt.has(t) ? xt[t]?.default || 0 : Oa.includes(t) ? zf(e, t) : (t = jf(t), e.getAttribute(Hi(t)) ?? e.getAttribute(t) ?? void 0), K1 = /* @__PURE__ */ Va(G1, {
  test: Qn,
  read: q1
});
function jf(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Wf({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Y1({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function X1(e, t) {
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
function No(e) {
  return e === void 0 || e === 1;
}
function Es({ scale: e, scaleX: t, scaleY: n }) {
  return !No(e) || !No(t) || !No(n);
}
function sn(e) {
  return Es(e) || _f(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function _f(e) {
  return oc(e.x) || oc(e.y);
}
function oc(e) {
  return e && e !== "0%";
}
function jr(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function sc(e, t, n, i, r) {
  return r !== void 0 && (e = jr(e, r, i)), jr(e, n, i) + t;
}
function Ds(e, t = 0, n = 1, i, r) {
  e.min = sc(e.min, t, n, i, r), e.max = sc(e.max, t, n, i, r);
}
function Uf(e, { x: t, y: n }) {
  Ds(e.x, t.translate, t.scale, t.originPoint), Ds(e.y, n.translate, n.scale, n.originPoint);
}
const ac = 0.999999999999, lc = 1.0000000000001;
function Z1(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (gt(e.x, -s.scroll.offset.x), gt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, Uf(e, o)), i && sn(s.latestValues) && vr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < lc && t.x > ac && (t.x = 1), t.y < lc && t.y > ac && (t.y = 1);
}
function gt(e, t) {
  e.min += t, e.max += t;
}
function cc(e, t, n, i, r = 0.5) {
  const s = re(e.min, e.max, r);
  Ds(e, t, n, s, i);
}
function uc(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function vr(e, t, n) {
  const i = n ?? e;
  cc(e.x, uc(t.x, i.x), t.scaleX, t.scale, t.originX), cc(e.y, uc(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ba(e, t) {
  return Wf(X1(e.getBoundingClientRect(), t));
}
function Q1(e, t, n) {
  const i = Ba(e, n), { scroll: r } = t;
  return r && (gt(i.x, r.offset.x), gt(i.y, r.offset.y)), i;
}
const J1 = {}, ey = (e) => Qn(e) ? K1 : O1;
class ty {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = If;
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
    return Ba(this.current);
  }
  getProps() {
    return J1;
  }
}
function ny(e, t, n, i) {
  if (i)
    return Of((s) => i.getValue(s, null), t, n, i);
  const r = ey(e);
  return Bf(r, e, t, n, new ty(r, e));
}
const iy = /* @__PURE__ */ Va((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => da(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: za } = /* @__PURE__ */ Qd(queueMicrotask, !1), ct = {
  x: !1,
  y: !1
};
function Hf() {
  return ct.x || ct.y;
}
function ry(e) {
  return e === "x" || e === "y" ? ct[e] ? null : (ct[e] = !0, () => {
    ct[e] = !1;
  }) : ct.x || ct.y ? null : (ct.x = ct.y = !0, () => {
    ct.x = ct.y = !1;
  });
}
function Gf(e, t) {
  const n = Ra(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function oy(e) {
  return !(e.pointerType === "touch" || Hf());
}
function sy(e, t, n = {}) {
  const [i, r, s] = Gf(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const u = () => {
      o.removeEventListener("pointerleave", p);
    }, d = (x) => {
      c && (c(x), c = void 0), u();
    }, f = (x) => {
      a = !1, window.removeEventListener("pointerup", f), window.removeEventListener("pointercancel", f), l && (l = !1, d(x));
    }, m = () => {
      a = !0, window.addEventListener("pointerup", f, r), window.addEventListener("pointercancel", f, r);
    }, p = (x) => {
      if (x.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        d(x);
      }
    }, y = (x) => {
      if (!oy(x))
        return;
      l = !1;
      const b = t(o, x);
      typeof b == "function" && (c = b, o.addEventListener("pointerleave", p, r));
    };
    o.addEventListener("pointerenter", y, r), o.addEventListener("pointerdown", m, r);
  }), s;
}
const qf = (e, t) => t ? e === t ? !0 : qf(e, t.parentElement) : !1, $a = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, ay = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function ly(e) {
  return ay.has(e.tagName) || e.isContentEditable === !0;
}
const cy = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function uy(e) {
  return cy.has(e.tagName) || e.isContentEditable === !0;
}
const kr = /* @__PURE__ */ new WeakSet();
function dc(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Po(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const dy = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = dc(() => {
    if (kr.has(n))
      return;
    Po(n, "down");
    const r = dc(() => {
      Po(n, "up");
    }), s = () => Po(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function fc(e) {
  return $a(e) && !Hf();
}
const hc = /* @__PURE__ */ new WeakSet();
function fy(e, t, n = {}) {
  const [i, r, s] = Gf(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!fc(a) || hc.has(a))
      return;
    kr.add(l), n.stopPropagation && hc.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (p, y) => {
      window.removeEventListener("pointerup", f, u), window.removeEventListener("pointercancel", m, u), kr.has(l) && kr.delete(l), fc(p) && typeof c == "function" && c(p, { success: y });
    }, f = (p) => {
      d(p, l === window || l === document || n.useGlobalTarget || qf(l, p.target));
    }, m = (p) => {
      d(p, !1);
    };
    window.addEventListener("pointerup", f, u), window.addEventListener("pointercancel", m, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), Un(a) && (a.addEventListener("focus", (c) => dy(c, r)), !ly(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const Mr = /* @__PURE__ */ new WeakMap();
let Sr;
const Kf = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Qn(i) && "getBBox" in i ? i.getBBox()[t] : i[n], hy = /* @__PURE__ */ Kf("inline", "width", "offsetWidth"), py = /* @__PURE__ */ Kf("block", "height", "offsetHeight");
function my({ target: e, borderBoxSize: t }) {
  Mr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return hy(e, t);
      },
      get height() {
        return py(e, t);
      }
    });
  });
}
function gy(e) {
  e.forEach(my);
}
function yy() {
  typeof ResizeObserver > "u" || (Sr = new ResizeObserver(gy));
}
function xy(e, t) {
  Sr || yy();
  const n = Ra(e);
  return n.forEach((i) => {
    let r = Mr.get(i);
    r || (r = /* @__PURE__ */ new Set(), Mr.set(i, r)), r.add(t), Sr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Mr.get(i);
      r?.delete(t), r?.size || Sr?.unobserve(i);
    });
  };
}
const Tr = /* @__PURE__ */ new Set();
let zn;
function by() {
  zn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Tr.forEach((t) => t(e));
  }, window.addEventListener("resize", zn);
}
function wy(e) {
  return Tr.add(e), zn || by(), () => {
    Tr.delete(e), !Tr.size && typeof zn == "function" && (window.removeEventListener("resize", zn), zn = void 0);
  };
}
function pc(e, t) {
  return typeof e == "function" ? wy(e) : xy(e, t);
}
function vy(e) {
  return Qn(e) && e.tagName === "svg";
}
function ky(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = hf(r, s, o);
  return t ? a(i) : a;
}
const mc = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), $n = () => ({
  x: mc(),
  y: mc()
}), gc = () => ({ min: 0, max: 0 }), ve = () => ({
  x: gc(),
  y: gc()
}), Yf = /* @__PURE__ */ new WeakMap();
function oo(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Di(e) {
  return typeof e == "string" || Array.isArray(e);
}
const ja = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Wr = ["initial", ...ja];
function so(e) {
  if (oo(e.animate))
    return !0;
  for (let t = 0; t < Wr.length; t++)
    if (Di(e[Wr[t]]))
      return !0;
  return !1;
}
function Xf(e) {
  return !!(so(e) || e.variants);
}
function My(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Te(r))
      e.addValue(i, r);
    else if (Te(s))
      e.addValue(i, Et(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, Et(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const _r = { current: null }, Wa = { current: !1 }, Sy = typeof window < "u";
function Zf() {
  if (Wa.current = !0, !!Sy)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => _r.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      _r.current = !1;
}
const yc = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Ur = {};
function Qf(e) {
  Ur = e;
}
function Ty() {
  return Ur;
}
class Ay {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Ta, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = Be.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, ie.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = so(n), this.isVariantNode = Xf(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...f } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const m in f) {
      const p = f[m];
      c[m] !== void 0 && Te(p) && p.set(c[m]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Yf.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Wa.current || Zf(), this.shouldReduceMotion = _r.current), process.env.NODE_ENV !== "production" && no(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Pt(this.notifyUpdate), Pt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && As.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new Cf({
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
    for (t in Ur) {
      const n = Ur[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : ve();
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
    for (let i = 0; i < yc.length; i++) {
      const r = yc[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = My(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Et(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (ua(i) || fa(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !et.test(i) && et.test(n) && (i = Sa(t, n))
    ), this.setBaseTarget(t, Te(i) ? i.get() : i)), Te(i) ? i.get() : i;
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
      const s = Pa(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Te(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Or()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    za.render(this.render);
  }
}
class Jf extends Ay {
  constructor() {
    super(...arguments), this.KeyframeResolver = If;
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
    Te(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class Kt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function eh(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function xc(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const di = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if ($.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = xc(e, t.target.x), i = xc(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, Cy = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = et.parse(e);
    if (r.length > 5)
      return i;
    const s = et.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = re(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, Ls = {
  borderRadius: {
    ...di,
    applyTo: [...Da]
  },
  borderTopLeftRadius: di,
  borderTopRightRadius: di,
  borderBottomLeftRadius: di,
  borderBottomRightRadius: di,
  boxShadow: Cy
};
function th(e, { layout: t, layoutId: n }) {
  return Rt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Ls[e] || e === "opacity");
}
function _a(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Te(i[o]) || r && Te(r[o]) || th(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function Ny(e) {
  return window.getComputedStyle(e);
}
class Py extends Jf {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = eh;
  }
  mount(t) {
    tt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Rt.has(n))
      return this.projection?.isProjecting ? ws(n) : wf(t, n);
    {
      const i = Ny(t), r = (ef(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Ba(t, n);
  }
  build(t, n, i) {
    Fa(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return _a(t, n, i);
  }
}
const nh = /* @__PURE__ */ new Set([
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
]), ih = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Ey(e, t, n, i) {
  eh(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(nh.has(r) ? r : Hi(r), t.attrs[r]);
}
function rh(e, t, n) {
  const i = _a(e, t, n);
  for (const r in e)
    if (Te(e[r]) || Te(t[r])) {
      const s = Gt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class Dy extends Jf {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ve;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Rt.has(n)) {
      const i = bf(n);
      return i && i.default || 0;
    }
    if (Oa.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = nh.has(n) ? n : Hi(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return rh(t, n, i);
  }
  build(t, n, i) {
    $f(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Ey(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = ih(t.tagName), super.mount(t);
  }
}
const Ly = Wr.length;
function oh(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? oh(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Ly; n++) {
    const i = Wr[n], r = e.props[i];
    (Di(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function sh(e, t) {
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
const Ry = [...ja].reverse(), Vy = ja.length;
function Iy(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => k1(e, n, i)));
}
function Fy(e) {
  let t = Iy(e), n = bc(), i = !0, r = !1;
  const s = (c) => (u, d) => {
    const f = mn(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
    if (f) {
      const { transition: m, transitionEnd: p, ...y } = f;
      u = { ...u, ...y, ...p };
    }
    return u;
  };
  function o(c) {
    t = c(e);
  }
  function a(c) {
    const { props: u } = e, d = oh(e.parent) || {}, f = [], m = /* @__PURE__ */ new Set();
    let p = {}, y = 1 / 0;
    for (let b = 0; b < Vy; b++) {
      const v = Ry[b], w = n[v], T = u[v] !== void 0 ? u[v] : d[v], A = Di(T), E = v === c ? w.isActive : null;
      E === !1 && (y = b);
      let N = T === d[v] && T !== u[v] && A;
      if (N && (i || r) && e.manuallyAnimateOnMount && (N = !1), w.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !w.isActive && E === null || // If we didn't and don't have any defined prop for this animation type
      !T && !w.prevProp || // Or if the prop doesn't define an animation
      oo(T) || typeof T == "boolean")
        continue;
      if (v === "exit" && w.isActive && E !== !0) {
        w.prevResolvedValues && (p = {
          ...p,
          ...w.prevResolvedValues
        });
        continue;
      }
      const P = Oy(w.prevProp, T);
      let S = P || // If we're making this variant active, we want to always make it active
      v === c && w.isActive && !N && A || // If we removed a higher-priority variant (i is in reverse order)
      b > y && A, M = !1;
      const V = Array.isArray(T) ? T : [T];
      let z = V.reduce(s(v), {});
      E === !1 && (z = {});
      const { prevResolvedValues: W = {} } = w, se = {
        ...W,
        ...z
      }, B = (U) => {
        S = !0, m.has(U) && (M = !0, m.delete(U)), w.needsAnimating[U] = !0;
        const G = e.getValue(U);
        G && (G.liveStyle = !1);
      };
      for (const U in se) {
        const G = z[U], ye = W[U];
        if (p.hasOwnProperty(U))
          continue;
        let Ne = !1;
        Cs(G) && Cs(ye) ? Ne = !sh(G, ye) || P : Ne = G !== ye, Ne ? G != null ? B(U) : m.add(U) : G !== void 0 && m.has(U) ? B(U) : w.protectedKeys[U] = !0;
      }
      w.prevProp = T, w.prevResolvedValues = z, w.isActive && (p = { ...p, ...z }), (i || r) && e.blockInitialAnimation && (S = !1);
      const J = N && P;
      S && (!J || M) && f.push(...V.map((U) => {
        const G = { type: v };
        if (typeof U == "string" && (i || r) && !J && e.manuallyAnimateOnMount && e.parent) {
          const { parent: ye } = e, Ne = mn(ye, U);
          if (ye.enteringChildren && Ne) {
            const { delayChildren: _e } = Ne.transition || {};
            G.delay = Pf(ye.enteringChildren, e, _e);
          }
        }
        return {
          animation: U,
          options: G
        };
      }));
    }
    if (m.size) {
      const b = {};
      if (typeof u.initial != "boolean") {
        const v = mn(e, Array.isArray(u.initial) ? u.initial[0] : u.initial);
        v && v.transition && (b.transition = v.transition);
      }
      m.forEach((v) => {
        const w = e.getBaseTarget(v), T = e.getValue(v);
        T && (T.liveStyle = !0), b[v] = w ?? null;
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
      n = bc(), r = !0;
    }
  };
}
function Oy(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !sh(t, e) : !1;
}
function tn(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function bc() {
  return {
    animate: tn(!0),
    whileInView: tn(),
    whileHover: tn(),
    whileTap: tn(),
    whileDrag: tn(),
    whileFocus: tn(),
    exit: tn()
  };
}
function Rs(e, t) {
  e.min = t.min, e.max = t.max;
}
function lt(e, t) {
  Rs(e.x, t.x), Rs(e.y, t.y);
}
function wc(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const ah = 1e-4, By = 1 - ah, zy = 1 + ah, lh = 0.01, $y = 0 - lh, jy = 0 + lh;
function je(e) {
  return e.max - e.min;
}
function Wy(e, t, n) {
  return Math.abs(e - t) <= n;
}
function vc(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = re(t.min, t.max, e.origin), e.scale = je(n) / je(t), e.translate = re(n.min, n.max, e.origin) - e.originPoint, (e.scale >= By && e.scale <= zy || isNaN(e.scale)) && (e.scale = 1), (e.translate >= $y && e.translate <= jy || isNaN(e.translate)) && (e.translate = 0);
}
function wi(e, t, n, i) {
  vc(e.x, t.x, n.x, i ? i.originX : void 0), vc(e.y, t.y, n.y, i ? i.originY : void 0);
}
function kc(e, t, n, i = 0) {
  const r = i ? re(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + je(t);
}
function _y(e, t, n, i) {
  kc(e.x, t.x, n.x, i?.x), kc(e.y, t.y, n.y, i?.y);
}
function Mc(e, t, n, i = 0) {
  const r = i ? re(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + je(t);
}
function Hr(e, t, n, i) {
  Mc(e.x, t.x, n.x, i?.x), Mc(e.y, t.y, n.y, i?.y);
}
function Sc(e, t, n, i, r) {
  return e -= t, e = jr(e, 1 / n, i), r !== void 0 && (e = jr(e, 1 / r, i)), e;
}
function Uy(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (yt.test(t) && (t = parseFloat(t), t = re(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = re(s.min, s.max, i);
  e === s && (a -= t), e.min = Sc(e.min, t, n, a, r), e.max = Sc(e.max, t, n, a, r);
}
function Tc(e, t, [n, i, r], s, o) {
  Uy(e, t[n], t[i], t[r], t.scale, s, o);
}
const Hy = ["x", "scaleX", "originX"], Gy = ["y", "scaleY", "originY"];
function Ac(e, t, n, i) {
  Tc(e.x, t, Hy, n ? n.x : void 0, i ? i.x : void 0), Tc(e.y, t, Gy, n ? n.y : void 0, i ? i.y : void 0);
}
function Cc(e) {
  return e.translate === 0 && e.scale === 1;
}
function ch(e) {
  return Cc(e.x) && Cc(e.y);
}
function Nc(e, t) {
  return e.min === t.min && e.max === t.max;
}
function qy(e, t) {
  return Nc(e.x, t.x) && Nc(e.y, t.y);
}
function Pc(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function uh(e, t) {
  return Pc(e.x, t.x) && Pc(e.y, t.y);
}
function Ec(e) {
  return je(e.x) / je(e.y);
}
function Dc(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function mt(e) {
  return [e("x"), e("y")];
}
function Ky(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: f, rotateY: m, skewX: p, skewY: y } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), f && (i += `rotateX(${f}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), y && (i += `skewY(${y}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Yy = Da.length, Lc = (e) => typeof e == "string" ? parseFloat(e) : e, Rc = (e) => typeof e == "number" || $.test(e);
function Xy(e, t, n, i, r, s) {
  r ? (e.opacity = re(0, n.opacity ?? 1, Zy(i)), e.opacityExit = re(t.opacity ?? 1, 0, Qy(i))) : s && (e.opacity = re(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < Yy; o++) {
    const a = Da[o];
    let l = Vc(t, a), c = Vc(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Rc(l) === Rc(c) ? (e[a] = Math.max(re(Lc(l), Lc(c), i), 0), (yt.test(c) || yt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = re(t.rotate || 0, n.rotate || 0, i));
}
function Vc(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Zy = /* @__PURE__ */ dh(0, 0.5, Gd), Qy = /* @__PURE__ */ dh(0.5, 0.95, ft);
function dh(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Kn(e, t, i));
}
function fh(e, t, n) {
  const i = Te(e) ? e : Et(e);
  return i.start(ro("", i, t, n)), i.animation;
}
function Li(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Jy = (e, t) => e.depth - t.depth;
class ex {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    ca(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    xn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Jy), this.isDirty = !1, this.children.forEach(t);
  }
}
function tx(e, t) {
  const n = Be.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (Pt(i), e(s - t));
  };
  return ie.setup(i, !0), () => Pt(i);
}
function Ar(e) {
  return Te(e) ? e.get() : e;
}
class nx {
  constructor() {
    this.members = [];
  }
  add(t) {
    ca(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (xn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (xn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
}, Eo = ["", "X", "Y", "Z"], ix = 1e3;
let rx = 0;
function Do(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function hh(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Rf(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ie, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && hh(i);
}
function ph({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = rx++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(ax), this.nodes.forEach(hx), this.nodes.forEach(px), this.nodes.forEach(lx);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new ex());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new Or()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = Qn(o) && !vy(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        ie.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const m = window.innerWidth;
          m !== d && (d = m, this.root.updateBlockedByResize = !0, u && u(), u = tx(f, 250), Cr.hasAnimatedSinceResize && (Cr.hasAnimatedSinceResize = !1, this.nodes.forEach(Oc)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: f, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || bx, { onLayoutAnimationStart: y, onLayoutAnimationComplete: x } = c.getProps(), b = !this.targetLayout || !uh(this.targetLayout, m), v = !d && f;
        if (this.options.layoutRoot || this.resumeFrom || v || d && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const w = {
            ...Na(p, "layout"),
            onPlay: y,
            onComplete: x
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (w.delay = 0, w.type = !1), this.startAnimation(w), this.setAnimationOrigin(u, v, w.path);
        } else
          d || Oc(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Pt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(mx), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && hh(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(ux), this.nodes.forEach(Ic);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Fc);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(dx), this.nodes.forEach(fx), this.nodes.forEach(ox), this.nodes.forEach(sx)) : this.nodes.forEach(Fc), this.clearAllSnapshots();
      const a = Be.now();
      ke.delta = pt(0, 1e3 / 60, a - ke.timestamp), ke.timestamp = a, ke.isProcessing = !0, vo.update.process(ke), vo.preRender.process(ke), vo.render.process(ke), ke.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, za.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(cx), this.sharedNodes.forEach(gx);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !je(this.snapshot.measuredBox.x) && !je(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const o = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = ve()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !ch(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || sn(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), wx(l), {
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
        return ve();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(vx))) {
        const { scroll: c } = this.root;
        c && (gt(a.x, c.offset.x), gt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = ve();
      if (lt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && lt(a, o), gt(a.x, u.offset.x), gt(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || ve();
      lt(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (gt(c.x, -d.scroll.offset.x), gt(c.y, -d.scroll.offset.y)), sn(d.latestValues) && vr(c, d.latestValues, d.layout?.layoutBox);
      }
      return sn(this.latestValues) && vr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = ve();
      lt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!sn(c.latestValues))
          continue;
        let u;
        c.instance && (Es(c.latestValues) && c.updateSnapshot(), u = ve(), lt(u, c.measurePageBox())), Ac(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return sn(this.latestValues) && Ac(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== ke.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = ke.timestamp;
      const f = this.getClosestProjectingParent();
      f && this.linkedParentVersion !== f.layoutVersion && !f.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && f && f.layout ? this.createRelativeTarget(f, this.layout.layoutBox, f.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ve(), this.targetWithTransforms = ve()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), _y(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : lt(this.target, this.layout.layoutBox), Uf(this.target, this.targetDelta)) : lt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && f && !!f.resumingFrom == !!this.resumingFrom && !f.options.layoutScroll && f.target && this.animationProgress !== 1 ? this.createRelativeTarget(f, this.target, f.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Es(this.parent.latestValues) || _f(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ve(), this.relativeTargetOrigin = ve(), Hr(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), lt(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const o = this.getLead(), a = !!this.resumingFrom || this !== o;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === ke.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: u } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || u))
        return;
      lt(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, f = this.treeScale.y;
      Z1(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = ve());
      const { target: m } = o;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (wc(this.prevProjectionDelta.x, this.projectionDelta.x), wc(this.prevProjectionDelta.y, this.projectionDelta.y)), wi(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== f || !Dc(this.projectionDelta.x, this.prevProjectionDelta.x) || !Dc(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      this.prevProjectionDelta = $n(), this.projectionDelta = $n(), this.projectionDeltaWithTransform = $n();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, f = $n();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const m = ve(), p = c ? c.source : void 0, y = this.layout ? this.layout.source : void 0, x = p !== y, b = this.getStack(), v = !b || b.members.length <= 1, w = !!(x && !v && this.options.crossfade === !0 && !this.path.some(xx));
      this.animationProgress = 0;
      let T;
      const A = l?.interpolateProjection(o);
      this.mixTargetDelta = (E) => {
        const N = E / 1e3, P = A?.(N);
        P ? (f.x.translate = P.x, f.x.scale = re(o.x.scale, 1, N), f.x.origin = o.x.origin, f.x.originPoint = o.x.originPoint, f.y.translate = P.y, f.y.scale = re(o.y.scale, 1, N), f.y.origin = o.y.origin, f.y.originPoint = o.y.originPoint) : (Bc(f.x, o.x, N), Bc(f.y, o.y, N)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Hr(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), yx(this.relativeTarget, this.relativeTargetOrigin, m, N), T && qy(this.relativeTarget, T) && (this.isProjectionDirty = !1), T || (T = ve()), lt(T, this.relativeTarget)), x && (this.animationValues = d, Xy(d, u, this.latestValues, N, w, v)), P && P.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = P.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = N;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Pt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ie.update(() => {
        Cr.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Et(0)), this.motionValue.jump(0, !1), this.currentAnimation = fh(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), M0(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(ix), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: u } = o;
      if (!(!a || !u || !l)) {
        if (this !== o && this.layout && l && mh(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || ve();
          const d = je(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const f = je(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + f;
        }
        lt(a, u), vr(a, c), wi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new nx()), this.sharedNodes.get(o).add(a);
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
      for (let u = 0; u < Eo.length; u++)
        Do(`rotate${Eo[u]}`, o, c, this.animationValues), Do(`skew${Eo[u]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = Ar(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = Ar(a?.pointerEvents) || ""), this.hasProjected && !sn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = Ky(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: f, y: m } = this.projectionDelta;
      o.transformOrigin = `${f.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const p in Ls) {
        if (u[p] === void 0)
          continue;
        const { correct: y, applyTo: x, isCSSVariable: b } = Ls[p], v = d === "none" ? u[p] : y(u[p], c);
        if (x) {
          const w = x.length;
          for (let T = 0; T < w; T++)
            o[x[T]] = v;
        } else
          b ? this.options.visualElement.renderState.vars[p] = v : o[p] = v;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? Ar(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(Ic), this.root.sharedNodes.clear();
    }
  };
}
function ox(e) {
  e.updateLayout();
}
function sx(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      mt((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], f = je(d);
        d.min = n[u].min, d.max = d.min + f;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      Rs(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else mh(r, t.layoutBox, n) && mt((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], f = je(n[u]);
      d.max = d.min + f, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + f);
    });
    const o = $n();
    wi(o, n, t.layoutBox);
    const a = $n();
    s ? wi(a, e.applyTransform(i, !0), t.measuredBox) : wi(a, n, t.layoutBox);
    const l = !ch(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: f } = u;
        if (d && f) {
          const m = e.options.layoutAnchor || void 0, p = ve();
          Hr(p, t.layoutBox, d.layoutBox, m);
          const y = ve();
          Hr(y, n, f.layoutBox, m), uh(p, y) || (c = !0), u.options.layoutRoot && (e.relativeTarget = y, e.relativeTargetOrigin = p, e.relativeParent = u);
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
function ax(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function lx(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function cx(e) {
  e.clearSnapshot();
}
function Ic(e) {
  e.clearMeasurements();
}
function ux(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Fc(e) {
  e.isLayoutDirty = !1;
}
function dx(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function fx(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Oc(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function hx(e) {
  e.resolveTargetDelta();
}
function px(e) {
  e.calcProjection();
}
function mx(e) {
  e.resetSkewAndRotation();
}
function gx(e) {
  e.removeLeadSnapshot();
}
function Bc(e, t, n) {
  e.translate = re(t.translate, 0, n), e.scale = re(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function zc(e, t, n, i) {
  e.min = re(t.min, n.min, i), e.max = re(t.max, n.max, i);
}
function yx(e, t, n, i) {
  zc(e.x, t.x, n.x, i), zc(e.y, t.y, n.y, i);
}
function xx(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const bx = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, $c = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), jc = $c("applewebkit/") && !$c("chrome/") ? Math.round : ft;
function Wc(e) {
  e.min = jc(e.min), e.max = jc(e.max);
}
function wx(e) {
  Wc(e.x), Wc(e.y);
}
function mh(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Wy(Ec(t), Ec(n), 0.2);
}
function vx(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const kx = ph({
  attachResizeListener: (e, t) => Li(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Lo = {
  current: void 0
}, gh = ph({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Lo.current) {
      const e = new kx({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Lo.current = e;
    }
    return Lo.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), ao = vn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function _c(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Mx(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = _c(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : _c(e[r], null);
        }
      };
  };
}
function Sx(...e) {
  return eo.useCallback(Mx(...e), e);
}
class Tx extends eo.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Un(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Un(i) && i.offsetWidth || 0, s = Un(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function Ax({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = at(), a = I(null), l = I({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Se(ao), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = Sx(a, u);
  return Qs(() => {
    const { width: f, height: m, top: p, left: y, right: x, bottom: b, direction: v } = l.current;
    if (t || s === !1 || !a.current || !f || !m)
      return;
    const w = v === "rtl", T = n === "left" ? w ? `right: ${x}` : `left: ${y}` : w ? `left: ${y}` : `right: ${x}`, A = i === "bottom" ? `bottom: ${b}` : `top: ${p}`;
    a.current.dataset.motionPopId = o;
    const E = document.createElement("style");
    c && (E.nonce = c);
    const N = r ?? document.head;
    return N.appendChild(E), E.sheet && E.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${f}px !important;
            height: ${m}px !important;
            ${T}px !important;
            ${A}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), N.contains(E) && N.removeChild(E);
    };
  }, [t]), h(Tx, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : eo.cloneElement(e, { ref: d }) });
}
const Cx = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = $i(Nx), d = at(), f = I(n), m = I(i);
  Ci(() => {
    f.current = n, m.current = i;
  });
  let p = !0, y = ht(() => (p = !1, {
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
      u.delete(x), !f.current && !u.size && m.current?.();
    })
  }), [n, u, i]);
  return s && p && (y = { ...y }), ht(() => {
    u.forEach((x, b) => u.set(b, !1));
  }, [n]), eo.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = h(Ax, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), h(ji.Provider, { value: y, children: e });
};
function Nx() {
  return /* @__PURE__ */ new Map();
}
function Ua(e = !0) {
  const t = Se(ji);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = at();
  O(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = be(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function Px() {
  return Ex(Se(ji));
}
function Ex(e) {
  return e === null ? !0 : e.isPresent;
}
const lr = (e) => e.key || "";
function Uc(e) {
  const t = [];
  return Sm.forEach(e, (n) => {
    Tm(n) && t.push(n);
  }), t;
}
const We = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = Ua(o), f = ht(() => Uc(e), [e]), m = o && !u ? [] : f.map(lr), p = I(!0), y = I(f), x = $i(() => /* @__PURE__ */ new Map()), b = I(/* @__PURE__ */ new Set()), [v, w] = F(f), [T, A] = F(f);
  Ci(() => {
    o && !u && !T.length && d?.();
  }, [u, o, T.length, d]), Ci(() => {
    p.current = !1, y.current = f;
    for (let P = 0; P < T.length; P++) {
      const S = lr(T[P]);
      m.includes(S) ? (x.delete(S), b.current.delete(S)) : x.get(S) !== !0 && x.set(S, !1);
    }
  }, [T, m.length, m.join("-")]);
  const E = [];
  if (f !== v) {
    let P = [...f], S = 0;
    for (const M of T) {
      const V = m.indexOf(lr(M));
      V === -1 ? (P.splice(S++, 0, M), E.push(M)) : S = V + E.length + 1;
    }
    return s === "wait" && E.length && (P = E), A(Uc(P)), w(f), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && T.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: N } = Se(la);
  return h(Y, { children: T.map((P) => {
    const S = lr(P), M = o && !u ? !1 : f === T || m.includes(S), V = () => {
      if (b.current.has(S))
        return;
      if (x.has(S))
        b.current.add(S), x.set(S, !0);
      else
        return;
      let z = !0;
      x.forEach((W) => {
        W || (z = !1);
      }), z && (N?.(), A(y.current), o && d?.(), i && i());
    };
    return h(Cx, { isPresent: M, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: M ? void 0 : V, anchorX: a, anchorY: l, children: P }, S);
  }) });
}, yh = vn({ strict: !1 }), Hc = {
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
let Gc = !1;
function Dx() {
  if (Gc)
    return;
  const e = {};
  for (const t in Hc)
    e[t] = {
      isEnabled: (n) => Hc[t].some((i) => !!n[i])
    };
  Qf(e), Gc = !0;
}
function xh() {
  return Dx(), Ty();
}
function Lx(e) {
  const t = xh();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Qf(t);
}
const lo = /* @__PURE__ */ vn({});
function Rx(e, t) {
  if (so(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Di(n) ? n : void 0,
      animate: Di(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Vx(e) {
  const { initial: t, animate: n } = Rx(e, Se(lo));
  return ht(() => ({ initial: t, animate: n }), [qc(t), qc(n)]);
}
function qc(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Ha = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function bh(e, t, n) {
  for (const i in t)
    !Te(t[i]) && !th(i, n) && (e[i] = t[i]);
}
function Ix({ transformTemplate: e }, t) {
  return ht(() => {
    const n = Ha();
    return Fa(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Fx(e, t) {
  const n = e.style || {}, i = {};
  return bh(i, n, e), Object.assign(i, Ix(e, t)), i;
}
function Ox(e, t) {
  const n = {}, i = Fx(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const wh = () => ({
  ...Ha(),
  attrs: {}
});
function Bx(e, t, n, i) {
  const r = ht(() => {
    const s = wh();
    return $f(s, t, ih(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    bh(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const zx = /* @__PURE__ */ new Set([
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
function Gr(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || zx.has(e);
}
function $x(e, t) {
  return e.startsWith("on") ? !Gr(e) : t?.(e) ?? !Gr(e);
}
function jx(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Te(e[s]) || ($x(s, i) || n === !0 && Gr(s) || !t && !Gr(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const Wx = [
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
function Ga(e) {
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
      !!(Wx.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function _x(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? Ga(e) ? Bx : Ox)(t, i, r, e), u = jx(t, typeof e == "string", s, a), d = e !== Js ? { ...u, ...c, ref: n } : {}, { children: f } = t, m = ht(() => Te(f) ? f.get() : f, [f]);
  return Am(e, {
    ...d,
    children: m
  });
}
function Ux({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Hx(n, i, r, e),
    renderState: t()
  };
}
function Hx(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const f in s)
    r[f] = Ar(s[f]);
  let { initial: o, animate: a } = e;
  const l = so(e), c = Xf(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !oo(d)) {
    const f = Array.isArray(d) ? d : [d];
    for (let m = 0; m < f.length; m++) {
      const p = Pa(e, f[m]);
      if (p) {
        const { transitionEnd: y, transition: x, ...b } = p;
        for (const v in b) {
          let w = b[v];
          if (Array.isArray(w)) {
            const T = u ? w.length - 1 : 0;
            w = w[T];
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
const vh = (e) => (t, n) => {
  const i = Se(lo), r = Se(ji), s = () => Ux(e, t, i, r);
  return n ? s() : $i(s);
}, Gx = /* @__PURE__ */ vh({
  scrapeMotionValuesFromProps: _a,
  createRenderState: Ha
}), qx = /* @__PURE__ */ vh({
  scrapeMotionValuesFromProps: rh,
  createRenderState: wh
}), Kx = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Yx(e, t, n) {
  const i = I(n);
  Qs(() => {
    i.current = n;
  });
  const r = I(null);
  return be((s) => {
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
const kh = vn({});
function Ln(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function Xx(e, t, n, i, r, s) {
  const { visualElement: o } = Se(lo), a = Se(yh), l = Se(ji), c = Se(ao), u = c.reducedMotion, d = c.skipAnimations, f = I(null), m = I(!1);
  i = i || a.renderer, !f.current && i && (f.current = i(e, {
    visualState: t,
    parent: o,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: u,
    skipAnimations: d,
    isSVG: s
  }), m.current && f.current && (f.current.manuallyAnimateOnMount = !0));
  const p = f.current, y = Se(kh);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && Zx(f.current, n, r, y);
  const x = I(!1);
  Qs(() => {
    p && x.current && p.update(n, l);
  });
  const b = n[Lf], v = I(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return Ci(() => {
    m.current = !0, p && (x.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), v.current && p.animationState && p.animationState.animateChanges());
  }), O(() => {
    p && (!v.current && p.animationState && p.animationState.animateChanges(), v.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), v.current = !1), p.enteringChildren = void 0);
  }), p;
}
function Zx(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Mh(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && Ln(a),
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
function Mh(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Mh(e.parent);
}
function Ro(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Lx(i);
  const s = n ? n === "svg" : Ga(e), o = s ? qx : Gx;
  function a(c, u) {
    let d;
    const f = {
      ...Se(ao),
      ...c,
      layoutId: Qx(c)
    }, { isStatic: m, isValidProp: p } = f, y = Vx(c), x = o(c, m);
    if (!m && typeof window < "u") {
      Jx(f, i);
      const b = eb(f);
      d = b.MeasureLayout, y.visualElement = Xx(e, x, f, r, b.ProjectionNode, s);
    }
    return k(lo.Provider, { value: y, children: [d && y.visualElement ? h(d, { visualElement: y.visualElement, ...f }) : null, _x(e, c, Yx(x, y.visualElement, u), x, m, t, s, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = ea(a);
  return l[Kx] = e, l;
}
function Qx({ layoutId: e }) {
  const t = Se(la).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Jx(e, t) {
  const n = Se(yh).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Mn(!1, i, "lazy-strict-mode") : tt(!1, i, "lazy-strict-mode");
  }
}
function eb(e) {
  const t = xh(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function tb(e, t) {
  if (typeof Proxy > "u")
    return Ro;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => Ro(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && no(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, Ro(o, void 0, e, t)), n.get(o))
  });
}
const nb = (e, t) => t.isSVG ?? Ga(e) ? new Dy(t) : new Py(t, {
  allowProjection: e !== Js
});
class ib extends Kt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Fy(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    oo(t) && (this.unmountControls = t.subscribe(this.node));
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
let rb = 0;
class ob extends Kt {
  constructor() {
    super(...arguments), this.id = rb++, this.isExitComplete = !1;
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
          const a = mn(this.node, s, o);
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
const sb = {
  animation: {
    Feature: ib
  },
  exit: {
    Feature: ob
  }
};
function Gi(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const ab = (e) => (t) => $a(t) && e(t, Gi(t));
function vi(e, t, n, i) {
  return Li(e, t, ab(n), i);
}
const Sh = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Kc = (e, t) => Math.abs(e - t);
function lb(e, t) {
  const n = Kc(e.x, t.x), i = Kc(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Yc = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Th {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = cr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = Vo(this.lastMoveEventInfo, this.history), y = this.startEvent !== null, x = lb(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!y && !x)
        return;
      const { point: b } = p, { timestamp: v } = ke;
      this.history.push({ ...b, timestamp: v });
      const { onStart: w, onMove: T } = this.handlers;
      y || (w && w(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), T && T(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, y) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = y, this.lastMoveEventInfo = cr(y, this.transformPagePoint), ie.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, y) => {
      this.end();
      const { onEnd: x, onSessionEnd: b, resumeAnimation: v } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && v && v(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const w = Vo(p.type === "pointercancel" ? this.lastMoveEventInfo : cr(y, this.transformPagePoint), this.history);
      this.startEvent && x && x(p, w), b && b(p, w);
    }, !$a(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = Gi(t), c = cr(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = ke;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: f } = n;
    f && f(t, Vo(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = Wi(vi(this.contextWindow, "pointermove", this.handlePointerMove, m), vi(this.contextWindow, "pointerup", this.handlePointerUp, m), vi(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Yc.has(i.overflowX) || Yc.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Pt(this.updatePoint);
  }
}
function cr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Xc(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Vo({ point: e }, t) {
  return {
    point: e,
    delta: Xc(e, Ah(t)),
    offset: Xc(e, cb(t)),
    velocity: ub(t, 0.1)
  };
}
function cb(e) {
  return e[0];
}
function Ah(e) {
  return e[e.length - 1];
}
function ub(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Ah(e);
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
function db(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? re(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? re(n, e, i.max) : Math.min(e, n)), e;
}
function Zc(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function fb(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Zc(e.x, n, r),
    y: Zc(e.y, t, i)
  };
}
function Qc(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function hb(e, t) {
  return {
    x: Qc(e.x, t.x),
    y: Qc(e.y, t.y)
  };
}
function pb(e, t) {
  let n = 0.5;
  const i = je(e), r = je(t);
  return r > i ? n = /* @__PURE__ */ Kn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Kn(e.min, e.max - r, t.min)), pt(0, 1, n);
}
function mb(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Vs = 0.35;
function gb(e = Vs) {
  return e === !1 ? e = 0 : e === !0 && (e = Vs), {
    x: Jc(e, "left", "right"),
    y: Jc(e, "top", "bottom")
  };
}
function Jc(e, t, n) {
  return {
    min: eu(e, t),
    max: eu(e, n)
  };
}
function eu(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const yb = /* @__PURE__ */ new WeakMap();
class xb {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ve(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (d) => {
      n && this.snapToCursor(Gi(d).point), this.stopAnimation();
    }, o = (d, f) => {
      const { drag: m, dragPropagation: p, onDragStart: y } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = ry(m), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = f, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), mt((b) => {
        let v = this.getAxisMotionValue(b).get() || 0;
        if (yt.test(v)) {
          const { projection: w } = this.visualElement;
          if (w && w.layout) {
            const T = w.layout.layoutBox[b];
            T && (v = je(T) * (parseFloat(v) / 100));
          }
        }
        this.originPoint[b] = v;
      }), y && ie.update(() => y(d, f), !1, !0), Ns(this.visualElement, "transform");
      const { animationState: x } = this.visualElement;
      x && x.setActive("whileDrag", !0);
    }, a = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: y, onDrag: x } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: b } = f;
      if (p && this.currentDirection === null) {
        this.currentDirection = wb(b), this.currentDirection !== null && y && y(this.currentDirection);
        return;
      }
      this.updateAxis("x", f.point, b), this.updateAxis("y", f.point, b), this.visualElement.render(), x && ie.update(() => x(d, f), !1, !0);
    }, l = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f, this.stop(d, f), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new Th(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: Sh(this.visualElement),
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
    if (!i || !ur(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = db(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Ln(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = fb(i.layoutBox, t) : this.constraints = !1, this.elastic = gb(n), r !== this.constraints && !Ln(t) && i && this.constraints && !this.hasMutatedConstraints && mt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = mb(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Ln(t))
      return !1;
    const i = t.current;
    tt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = Q1(i, r.root, this.visualElement.getTransformPagePoint());
    let o = hb(r.layout.layoutBox, s);
    if (n) {
      const a = n(Y1(o));
      this.hasMutatedConstraints = !!a, a && (o = Wf(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = mt((u) => {
      if (!ur(u, n, this.currentDirection))
        return;
      let d = l && l[u] || {};
      (o === !0 || o === u) && (d = { min: 0, max: 0 });
      const f = r ? 200 : 1e6, m = r ? 40 : 1e7, p = {
        type: "inertia",
        velocity: i ? t[u] : 0,
        bounceStiffness: f,
        bounceDamping: m,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...s,
        ...d
      };
      return this.startAxisValueAnimation(u, p);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return Ns(this.visualElement, t), i.start(ro(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    mt((t) => this.getAxisMotionValue(t).stop());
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
    mt((n) => {
      const { drag: i } = this.getProps();
      if (!ur(n, i, this.currentDirection))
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
    if (!Ln(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    mt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = pb({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), mt((o) => {
      if (!ur(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(re(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    yb.set(this.visualElement, this);
    const t = this.visualElement.current, n = vi(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), f = c.target, m = f !== t && uy(f);
      u && d && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Ln(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = bb(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ie.read(r);
    const a = Li(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (mt((d) => {
        const f = this.getAxisMotionValue(d);
        f && (this.originPoint[d] += c[d].translate, f.set(f.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = Vs, dragMomentum: a = !0 } = t;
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
function tu(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function bb(e, t, n) {
  const i = pc(e, tu(n)), r = pc(t, tu(n));
  return () => {
    i(), r();
  };
}
function ur(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function wb(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class vb extends Kt {
  constructor(t) {
    super(t), this.removeGroupControls = ft, this.removeListeners = ft, this.controls = new xb(t);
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
const Io = (e) => (t, n) => {
  e && ie.update(() => e(t, n), !1, !0);
};
class kb extends Kt {
  constructor() {
    super(...arguments), this.removePointerDownListener = ft;
  }
  onPointerDown(t) {
    this.session = new Th(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Sh(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Io(t),
      onStart: Io(n),
      onMove: Io(i),
      onEnd: (s, o) => {
        delete this.session, r && ie.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = vi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Fo = !1;
class Mb extends Cm {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), Fo && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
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
    }), Fo = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || ie.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), za.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Fo = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Ch(e) {
  const [t, n] = Ua(), i = Se(la);
  return h(Mb, { ...e, layoutGroup: i, switchLayoutGroup: Se(kh), isPresent: t, safeToRemove: n });
}
const Sb = {
  pan: {
    Feature: kb
  },
  drag: {
    Feature: vb,
    ProjectionNode: gh,
    MeasureLayout: Ch
  }
};
function nu(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ie.postRender(() => s(t, Gi(t)));
}
class Tb extends Kt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = sy(t, (n, i) => (nu(this.node, i, "Start"), (r) => nu(this.node, r, "End"))));
  }
  unmount() {
  }
}
class Ab extends Kt {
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
    this.unmount = Wi(Li(this.node.current, "focus", () => this.onFocus()), Li(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function iu(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && ie.postRender(() => s(t, Gi(t)));
}
class Cb extends Kt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = fy(t, (r, s) => (iu(this.node, s, "Start"), (o, { success: a }) => iu(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Is = /* @__PURE__ */ new WeakMap(), Oo = /* @__PURE__ */ new WeakMap(), Nb = (e) => {
  const t = Is.get(e.target);
  t && t(e);
}, Pb = (e) => {
  e.forEach(Nb);
};
function Eb({ root: e, ...t }) {
  const n = e || document;
  Oo.has(n) || Oo.set(n, {});
  const i = Oo.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(Pb, { root: e, ...t })), i[r];
}
function Db(e, t, n) {
  const i = Eb(t);
  return Is.set(e, n), i.observe(e), () => {
    Is.delete(e), i.unobserve(e);
  };
}
const Lb = {
  some: 0,
  all: 1
};
class Rb extends Kt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : Lb[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), f = c ? u : d;
      f && f(l);
    };
    this.stopObserver = Db(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(Vb(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function Vb({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const Ib = {
  inView: {
    Feature: Rb
  },
  tap: {
    Feature: Cb
  },
  focus: {
    Feature: Ab
  },
  hover: {
    Feature: Tb
  }
}, Fb = {
  layout: {
    ProjectionNode: gh,
    MeasureLayout: Ch
  }
}, Ob = {
  ...sb,
  ...Ib,
  ...Sb,
  ...Fb
}, Bb = /* @__PURE__ */ tb(Ob, nb);
function qr(e) {
  const t = $i(() => Et(e)), { isStatic: n } = Se(ao);
  if (n) {
    const [, i] = F(e);
    O(() => t.on("change", i), []);
  }
  return t;
}
function Nh(e, t) {
  const n = qr(t()), i = () => n.set(t());
  return i(), Ci(() => {
    const r = () => ie.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), Pt(i);
    };
  }), n;
}
function zb(e) {
  xi.current = [], e();
  const t = Nh(xi.current, e);
  return xi.current = void 0, t;
}
function Nr(e, t, n, i) {
  if (typeof e == "function")
    return zb(e);
  const s = typeof t == "function" ? t : ky(t, n, i), o = Array.isArray(e) ? ru(e, s) : ru([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function ru(e, t) {
  const n = $i(() => []);
  return Nh(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function ge() {
  !Wa.current && Zf();
  const [e] = F(_r.current);
  return process.env.NODE_ENV !== "production" && no(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function qa(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Ph(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && qa(t) ? Ra(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function $b(e, t, n) {
  return e * (t + 1) + n * t;
}
function ou(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function jb(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (xn(e, r), i--);
  }
}
function Wb(e, t, n, i, r, s) {
  jb(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: re(r, s, i[o]),
      easing: /* @__PURE__ */ Xd(n, o)
    });
}
function _b(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Ub(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Hb = "easeInOut", Bo = 20;
function Gb(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, f = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, d);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, ou(d, p.at, u, c));
      continue;
    }
    let [y, x, b = {}] = p;
    b.at !== void 0 && (d = ou(d, b.at, u, c));
    let v = 0;
    const w = (T, A, E, N = 0, P = 0) => {
      const S = qb(T), { delay: M = 0, times: V = mf(S), type: z = t.type || "keyframes", repeat: W, repeatType: se, repeatDelay: B = 0, ...J } = A;
      let { ease: H = t.ease || "easeOut", duration: U } = A;
      const G = typeof M == "function" ? M(N, P) : M, ye = S.length, Ne = Ca(z) ? z : r?.[z || "keyframes"];
      if (ye <= 2 && Ne) {
        let vt = 100;
        if (ye === 2 && Xb(S)) {
          const Yt = S[1] - S[0];
          vt = Math.abs(Yt);
        }
        const kt = {
          ...t,
          ...J
        };
        U !== void 0 && (kt.duration = /* @__PURE__ */ Xe(U));
        const Mt = uf(kt, vt, Ne);
        H = Mt.ease, U = Mt.duration;
      }
      U ?? (U = s);
      const _e = d + G;
      V.length === 1 && V[0] === 0 && (V[1] = 1);
      const It = V.length - S.length;
      if (It > 0 && pf(V, It), S.length === 1 && S.unshift(null), W && Mn(W < Bo, `Sequence segments can't repeat ${W} times — ignoring repeat option. Use a value below ${Bo} or apply repeat at the sequence level instead.`), W && W < Bo) {
        const vt = U > 0 ? B / U : 0;
        U = $b(U, W, B);
        const kt = [...S], Mt = [...V];
        H = Array.isArray(H) ? [...H] : [H];
        const Yt = [...H], Ji = se === "reverse" || se === "mirror";
        let ii = kt, Tn = Yt;
        Ji && (ii = [...kt].reverse(), se === "reverse" && (Tn = [...Yt].reverse().map((nt) => typeof nt == "function" ? /* @__PURE__ */ ha(nt) : nt)));
        for (let nt = 0; nt < W; nt++) {
          const ri = Ji && nt % 2 === 0, er = ri ? ii : kt, tr = ri ? Tn : Yt, oi = (nt + 1) * (1 + vt);
          vt > 0 && (S.push(S[S.length - 1]), V.push(oi), H.push("linear")), S.push(...er);
          for (let Xt = 0; Xt < er.length; Xt++)
            V.push(Mt[Xt] + oi), H.push(Xt === 0 ? "linear" : /* @__PURE__ */ Xd(tr, Xt - 1));
        }
        _b(V, W, vt);
      }
      const Sn = _e + U;
      Wb(E, S, H, V, _e, Sn), v = Math.max(G + U, v), f = Math.max(Sn, f);
    };
    if (Te(y)) {
      const T = su(y, a);
      w(x, b, au("default", T));
    } else {
      const T = Ph(y, x, i, l), A = T.length;
      for (let E = 0; E < A; E++) {
        x = x, b = b;
        const N = T[E], P = su(N, a);
        for (const S in x)
          w(x[S], Kb(b, S), au(S, P), E, A);
      }
    }
    u = d, d += v;
  }
  return a.forEach((m, p) => {
    for (const y in m) {
      const x = m[y];
      x.sort(Ub);
      const b = [], v = [], w = [];
      for (let N = 0; N < x.length; N++) {
        const { at: P, value: S, easing: M } = x[N];
        b.push(S), v.push(/* @__PURE__ */ Kn(0, f, P)), w.push(M || "easeOut");
      }
      v[0] !== 0 && (v.unshift(0), b.unshift(b[0]), w.unshift(Hb)), v[v.length - 1] !== 1 && (v.push(1), b.push(null)), o.has(p) || o.set(p, {
        keyframes: {},
        transition: {}
      });
      const T = o.get(p);
      T.keyframes[y] = b;
      const { type: A, ...E } = t;
      T.transition[y] = {
        ...E,
        duration: f,
        ease: w,
        times: v,
        ...n
      };
    }
  }), o;
}
function su(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function au(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function qb(e) {
  return Array.isArray(e) ? e : [e];
}
function Kb(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const Yb = (e) => typeof e == "number", Xb = (e) => e.every(Yb);
function Zb(e, t) {
  return Te(e) || typeof e == "number" || typeof e == "string" && !qa(t);
}
function Eh(e, t, n, i) {
  const r = [];
  if (Zb(e, t))
    r.push(fh(e, qa(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = Ph(e, t, i), o = s.length;
    tt(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...ny(l, t, c, Yf.get(l))) : r.push(...Bf(E1(l) ?? iy, l, t, c));
    }
  }
  return r;
}
function Qb(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Et(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return Gb(r, t, n, { spring: Ei }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Eh(l, o, a));
  }), i;
}
function Jb(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function e2(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), Jb(s)) {
      const { onComplete: f, ...m } = o || {};
      typeof f == "function" && (c = f), l = Qb(s, { ...u, ...m }, t);
    } else {
      const { onComplete: f, ...m } = a || {};
      typeof f == "function" && (c = f), l = Eh(s, o, { ...u, ...m }, t);
    }
    const d = new n1(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      xn(t.animations, d);
    })), d;
  }
  return r;
}
const Hn = Object.assign(e2(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: P1,
  removeEffect: Ff
}), q = Bb;
function Ka(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function z6(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Dh(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Jn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Dh(t);
}
function Lh(e, t = Date.now()) {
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
function Rh(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => Ya(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function $6(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Qe(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const t2 = typeof window > "u" ? O : qe, n2 = oe.out;
function Xa(e) {
  const t = I(null), [n, i] = F(0), [r, s] = F(!1), [o, a] = F(e), l = I(e);
  l.current !== e && (l.current = e, o && a(!1)), t2(() => {
    const u = t.current;
    if (!u) return;
    const d = () => {
      const m = u.getBoundingClientRect().height;
      i((p) => Math.abs(p - m) < 0.5 ? p : m);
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
    transition: { duration: c ? 0 : X.settle, ease: n2 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const i2 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Kr(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function r2({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  O(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ h("span", { "aria-hidden": "true", className: t, children: Jn(r) });
}
function Vh({ open: e }) {
  const t = ge() === !0;
  return /* @__PURE__ */ h(
    q.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : X.tick, ease: oe.out },
      children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
    }
  );
}
function Ih({ open: e, id: t, className: n, children: i }) {
  const r = Xa(e);
  return /* @__PURE__ */ h(q.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function o2(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Kr(e, Date.now()))} seconds`;
  const n = Kr(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Fh({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  O(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = at(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: K("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ h(ee, { name: i2[e.status] }) }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: K("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ h(r2, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Jn(Kr(e, Date.now())) }),
          c ? /* @__PURE__ */ h(Vh, { open: n }) : null,
          /* @__PURE__ */ h("span", { className: "sr-only", children: o2(e) })
        ]
      }
    ),
    /* @__PURE__ */ k(Ih, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function s2(e) {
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
function a2({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = at();
  O(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + Kr(a, Date.now()), 0);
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
            Jn(s)
          ] }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ h(Vh, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ h(Ih, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ h(Fh, { step: o }, o.id)) })
  ] });
}
function l2({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ h("div", { className: "flex flex-col gap-[2px]", children: s2(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ h(a2, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ h(Fh, { step: n.step }, n.step.id)
  ) });
}
function c2({ findings: e, passed: t }) {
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
function u2({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return O(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ h(Y, { children: Jn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function j6({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? Ka(e.revision) : null,
    n ? /* @__PURE__ */ h(u2, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Dh(e.elapsed_s) : null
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
      e.steps.length > 0 ? /* @__PURE__ */ h(l2, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ h(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ h(c2, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function lu(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Ri = uo(/[A-Za-z]/), Za = uo(/[\dA-Za-z]/);
function d2(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function jn(e) {
  return e !== null && e < -2;
}
function Ze(e) {
  return e !== null && (e < 0 || e === 32);
}
function Tt(e) {
  return e === -2 || e === -1 || e === 32;
}
const co = uo(new RegExp("\\p{P}|\\p{S}", "u")), bn = uo(/\s/);
function uo(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function f2(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const fo = (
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
      return g2;
    if (typeof e == "function")
      return ho(e);
    if (typeof e == "object")
      return Array.isArray(e) ? h2(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        p2(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return m2(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function h2(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = fo(e[n]);
  return ho(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function p2(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return ho(n);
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
function m2(e) {
  return ho(t);
  function t(n) {
    return n && n.type === e;
  }
}
function ho(e) {
  return t;
  function t(n, i, r) {
    return !!(y2(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function g2() {
  return !0;
}
function y2(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Oh = [], x2 = !0, ki = !1, Fs = "skip";
function Bh(e, t, n, i) {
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
  const c = fo(s), u = r ? 1 : -1;
  d(e, void 0, [])();
  function d(f, m, p) {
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
      const b = !s || c(f, m, p[p.length - 1] || void 0);
      let v = Oh;
      if (a && b && (v = cu(a(f, p, m)), v[0] === ki))
        return v;
      if ("children" in f && f.children) {
        const w = (
          /** @type {UnistParent} */
          f
        );
        if (w.children && v[0] !== Fs) {
          let T = (r ? -1 : w.children.length) + u;
          const A = [...p, w];
          for (; T > -1 && T < w.children.length; ) {
            const E = w.children[T], N = d(E, T, A)();
            if (N[0] === ki)
              return N;
            T = typeof N[1] == "number" ? N[1] : T + u;
          }
        }
      }
      if (l && b) {
        const w = cu(l(f, p, m));
        if (w[0] === Fs)
          throw new Error(
            "Unexpected value `" + w[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (w[0] === ki || typeof w[1] == "number")
          return w;
      }
      return v;
    }
  }
}
function cu(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [x2, e] : e == null ? Oh : [e];
}
function b2(e, t, n) {
  const r = fo((n || {}).ignore || []), s = w2(t);
  let o = -1;
  for (; ++o < s.length; )
    Bh(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return Fs;
  }
  function l(c, u, d) {
    const f = u[u.length - 1], m = s[o][0], p = s[o][1];
    let y = 0, x = !1, b = [];
    m.lastIndex = 0;
    let v = m.exec(c.value);
    for (; v; ) {
      const T = v.index, A = {
        index: v.index,
        input: v.input,
        stack: [...u, c]
      };
      let E = p(...v, A);
      if (typeof E == "string" && (E = E.length > 0 ? { type: "text", value: E } : void 0), E === !1)
        m.lastIndex = T + 1;
      else {
        if (y !== T && w({ type: "text", value: c.value.slice(y, T) }), Array.isArray(E))
          for (const N of E) w(N);
        else E && w(E);
        y = T + v[0].length, x = !0;
      }
      if (!m.global)
        break;
      v = m.exec(c.value);
    }
    return x ? (y < c.value.length && w({ type: "text", value: c.value.slice(y) }), f.children.splice(d, 1, ...b)) : b = [c], d + b.length;
    function w(T) {
      const A = b[b.length - 1];
      A && A.type === "text" && T.type === "text" ? A.value += T.value : b.push(T);
    }
  }
}
function w2(e) {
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
    t.push([v2(r[0]), k2(r[1])]);
  }
  return t;
}
function v2(e) {
  return typeof e == "string" ? new RegExp(f2(e), "g") : e;
}
function k2(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const zo = "phrasing", $o = ["autolink", "link", "image", "label"];
function M2() {
  return {
    transforms: [E2],
    enter: {
      literalAutolink: T2,
      literalAutolinkEmail: jo,
      literalAutolinkHttp: jo,
      literalAutolinkWww: jo
    },
    exit: {
      literalAutolink: P2,
      literalAutolinkEmail: N2,
      literalAutolinkHttp: A2,
      literalAutolinkWww: C2
    }
  };
}
function S2() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: zo,
        notInConstruct: $o
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: zo,
        notInConstruct: $o
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: zo,
        notInConstruct: $o
      }
    ]
  };
}
function T2(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function jo(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function A2(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function C2(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function N2(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function P2(e) {
  this.exit(e);
}
function E2(e) {
  b2(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, D2],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, L2]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function D2(e, t, n, i, r) {
  let s = "";
  if (!zh(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !R2(n)))
    return !1;
  const o = V2(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function L2(e, t, n, i) {
  return (
    // Not an expected previous character.
    !zh(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function R2(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function V2(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = lu(e, "(");
  let s = lu(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function zh(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || bn(n) || co(n)) && (!t || n !== 47);
}
function qi(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
$h.peek = _2;
function I2() {
  this.buffer();
}
function F2(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function O2() {
  this.buffer();
}
function B2(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function z2(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = qi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function $2(e) {
  this.exit(e);
}
function j2(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = qi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function W2(e) {
  this.exit(e);
}
function _2() {
  return "[";
}
function $h(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function U2() {
  return {
    enter: {
      gfmFootnoteCallString: I2,
      gfmFootnoteCall: F2,
      gfmFootnoteDefinitionLabelString: O2,
      gfmFootnoteDefinition: B2
    },
    exit: {
      gfmFootnoteCallString: z2,
      gfmFootnoteCall: $2,
      gfmFootnoteDefinitionLabelString: j2,
      gfmFootnoteDefinition: W2
    }
  };
}
function H2(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: $h },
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
        t ? jh : G2
      )
    )), c(), l;
  }
}
function G2(e, t, n) {
  return t === 0 ? e : jh(e, t, n);
}
function jh(e, t, n) {
  return (n ? "" : "    ") + e;
}
const q2 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Qa.attention = Q2;
Qa.peek = J2;
function K2() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: X2 },
    exit: { strikethrough: Z2 }
  };
}
function Y2() {
  return {
    handlers: { delete: Qa },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: q2
      }
    ]
  };
}
function X2(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Z2(e) {
  this.exit(e);
}
function Qa(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function Q2() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function J2() {
  return "~";
}
function ew(e) {
  return e.length;
}
function tw(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || ew, s = [], o = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const y = [], x = [];
    let b = -1;
    for (e[u].length > c && (c = e[u].length); ++b < e[u].length; ) {
      const v = nw(e[u][b]);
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
      s[d] = uu(i[d]);
  else {
    const y = uu(i);
    for (; ++d < c; )
      s[d] = y;
  }
  d = -1;
  const f = [], m = [];
  for (; ++d < c; ) {
    const y = s[d];
    let x = "", b = "";
    y === 99 ? (x = ":", b = ":") : y === 108 ? x = ":" : y === 114 && (b = ":");
    let v = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - x.length - b.length
    );
    const w = x + "-".repeat(v) + b;
    n.alignDelimiters !== !1 && (v = x.length + v + b.length, v > l[d] && (l[d] = v), m[d] = v), f[d] = w;
  }
  o.splice(1, 0, f), a.splice(1, 0, m), u = -1;
  const p = [];
  for (; ++u < o.length; ) {
    const y = o[u], x = a[u], b = n.fillRows === !1 ? Math.max(1, o[u === 1 ? 0 : u].length) : c;
    d = -1;
    const v = [];
    for (; ++d < b; ) {
      const w = y[d] || "";
      let T = "", A = "";
      if (n.alignDelimiters !== !1) {
        const E = l[d] - (x[d] || 0), N = s[d];
        if (N === 114)
          T = " ".repeat(E);
        else if (N === 99) {
          const P = E / 2;
          E % 2 ? (T = " ".repeat(P + 0.5), A = " ".repeat(P - 0.5)) : (T = " ".repeat(P), A = T);
        } else
          A = " ".repeat(E);
      }
      n.delimiterStart !== !1 && !d && v.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && w === "") && (n.delimiterStart !== !1 || d) && v.push(" "), n.alignDelimiters !== !1 && v.push(T), v.push(w), n.alignDelimiters !== !1 && v.push(A), n.padding !== !1 && v.push(" "), (n.delimiterEnd !== !1 || d !== b - 1) && v.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? v.join("").replace(/ +$/, "") : v.join("")
    );
  }
  return p.join(`
`);
}
function nw(e) {
  return e == null ? "" : String(e);
}
function uu(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function iw(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    rw
  );
  return r(), o;
}
function rw(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function ow(e, t) {
  return du(e, t.inConstruct, !0) && !du(e, t.notInConstruct, !1);
}
function du(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function fu(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && ow(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function sw(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function aw(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function lw(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function cw(e, t, n, i) {
  const r = lw(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (aw(e, n)) {
    const d = n.enter("codeIndented"), f = n.indentLines(s, uw);
    return d(), f;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(sw(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function uw(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Ja(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function dw(e, t, n, i) {
  const r = Ja(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function fw(e) {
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
function Yr(e) {
  if (e === null || Ze(e) || bn(e))
    return 1;
  if (co(e))
    return 2;
}
function Xr(e, t, n) {
  const i = Yr(e), r = Yr(t);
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
Wh.peek = hw;
function Wh(e, t, n, i) {
  const r = fw(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Xr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Vi(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Xr(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + Vi(d));
  const m = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + m;
}
function hw(e, t, n) {
  return n.options.emphasis || "*";
}
function _h(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), Bh(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const pw = {};
function el(e, t) {
  const n = pw, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Uh(e, i, r);
}
function Uh(e, t, n) {
  if (mw(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return hu(e.children, t, n);
  }
  return Array.isArray(e) ? hu(e, t, n) : "";
}
function hu(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = Uh(e[r], t, n);
  return i.join("");
}
function mw(e) {
  return !!(e && typeof e == "object");
}
function gw(e, t) {
  let n = !1;
  return _h(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, ki;
  }), !!((!e.depth || e.depth < 3) && el(e) && (t.options.setext || n));
}
function yw(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (gw(e, n)) {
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
  return /^[\t ]/.test(c) && (c = Vi(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
Hh.peek = xw;
function Hh(e) {
  return e.value || "";
}
function xw() {
  return "<";
}
Gh.peek = bw;
function Gh(e, t, n, i) {
  const r = Ja(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function bw() {
  return "!";
}
qh.peek = ww;
function qh(e, t, n, i) {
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
function ww() {
  return "!";
}
Kh.peek = vw;
function Kh(e, t, n) {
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
function vw() {
  return "`";
}
function Yh(e, t) {
  const n = el(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Xh.peek = kw;
function Xh(e, t, n, i) {
  const r = Ja(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (Yh(e, n)) {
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
function kw(e, t, n) {
  return Yh(e, n) ? "<" : "[";
}
Zh.peek = Mw;
function Zh(e, t, n, i) {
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
function Mw() {
  return "[";
}
function tl(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function Sw(e) {
  const t = tl(e), n = e.options.bulletOther;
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
function Tw(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Qh(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Aw(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? Tw(n) : tl(n);
  const a = e.ordered ? o === "." ? ")" : "." : Sw(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Qh(n) === o && u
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
function Cw(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function Nw(e, t, n, i) {
  const r = Cw(n);
  let s = n.bulletCurrent || tl(n);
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
  function u(d, f, m) {
    return f ? (m ? "" : " ".repeat(o)) + d : (m ? s : s + " ".repeat(o - s.length)) + d;
  }
}
function Pw(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const Ew = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  fo([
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
function Dw(e, t, n, i) {
  return (e.children.some(function(o) {
    return Ew(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Lw(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Jh.peek = Rw;
function Jh(e, t, n, i) {
  const r = Lw(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Xr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Vi(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Xr(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + Vi(d));
  const m = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + m;
}
function Rw(e, t, n) {
  return n.options.strong || "*";
}
function Vw(e, t, n, i) {
  return n.safe(e.value, i);
}
function Iw(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Fw(e, t, n) {
  const i = (Qh(n) + (n.options.ruleSpaces ? " " : "")).repeat(Iw(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Os = {
  blockquote: iw,
  break: fu,
  code: cw,
  definition: dw,
  emphasis: Wh,
  hardBreak: fu,
  heading: yw,
  html: Hh,
  image: Gh,
  imageReference: qh,
  inlineCode: Kh,
  link: Xh,
  linkReference: Zh,
  list: Aw,
  listItem: Nw,
  paragraph: Pw,
  root: Dw,
  strong: Jh,
  text: Vw,
  thematicBreak: Fw
};
function Ow() {
  return {
    enter: {
      table: Bw,
      tableData: pu,
      tableHeader: pu,
      tableRow: $w
    },
    exit: {
      codeText: jw,
      table: zw,
      tableData: Wo,
      tableHeader: Wo,
      tableRow: Wo
    }
  };
}
function Bw(e) {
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
function zw(e) {
  this.exit(e), this.data.inTable = void 0;
}
function $w(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Wo(e) {
  this.exit(e);
}
function pu(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function jw(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Ww));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Ww(e, t) {
  return t === "|" ? t : e;
}
function _w(e) {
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
    join: [Uw],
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
  function o(m, p, y, x) {
    const b = u(m, y, x), v = b[0];
    if (v) {
      let w = m.align ? m.align.length : 0, T = -1;
      if (!w)
        for (; ++T < b.length; )
          b[T].length > w && (w = b[T].length);
      for (; v.length < w; ) v.push("");
    }
    return c(b, m.align);
  }
  function a(m, p, y, x) {
    const b = d(m, y, x), v = c([b]);
    return v.slice(0, v.indexOf(`
`));
  }
  function l(m, p, y, x) {
    const b = y.enter("tableCell"), v = y.enter("phrasing"), w = y.containerPhrasing(m, {
      ...x,
      before: s,
      after: s
    });
    return v(), b(), w;
  }
  function c(m, p) {
    return tw(m, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function u(m, p, y) {
    const { children: x } = m;
    let b = -1;
    const v = [], w = p.enter("table");
    for (; ++b < x.length; )
      v[b] = d(x[b], p, y);
    return w(), v;
  }
  function d(m, p, y) {
    const { children: x } = m;
    let b = -1;
    const v = [], w = p.enter("tableRow");
    for (; ++b < x.length; )
      v[b] = l(x[b], m, p, y);
    return w(), v;
  }
  function f(m, p, y) {
    const x = Os.inlineCode(m, p, y);
    if (!y.stack.includes("tableCell")) return x;
    const b = [];
    let v = 0, w = x.indexOf("|");
    for (; w !== -1; ) {
      let T = w;
      for (; T > v && x.charCodeAt(T - 1) === 92; )
        T--;
      b.push(x.slice(v, w)), (w - T) % 2 === 0 && b.push("\\"), v = w, w = x.indexOf("|", w + 1);
    }
    return b.push(x.slice(v)), b.join("");
  }
}
function Uw(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Hw(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Hw(e, t) {
  let n = !1;
  return _h(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, ki;
  }), !!((!e.depth || e.depth < 3) && el(e) && (t.options.setext || n));
}
function Gw() {
  return {
    exit: {
      taskListCheckValueChecked: mu,
      taskListCheckValueUnchecked: mu,
      paragraph: Kw
    }
  };
}
function qw() {
  return {
    handlers: { paragraph: Yw },
    join: [Xw]
  };
}
function mu(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Kw(e) {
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
function Yw(e, t, n, i) {
  if (!t || t.type !== "listItem" || ep(t) !== e)
    return Os.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = Os.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function Xw(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = ep(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function ep(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Zw() {
  return [
    M2(),
    U2(),
    K2(),
    Ow(),
    Gw()
  ];
}
function Qw(e) {
  return {
    extensions: [
      S2(),
      H2(e),
      Y2(),
      _w(e),
      qw()
    ]
  };
}
function Pr(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const gu = {}.hasOwnProperty;
function Jw(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    ev(t, e[n]);
  return t;
}
function ev(e, t) {
  let n;
  for (n in t) {
    const r = (gu.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        gu.call(r, o) || (r[o] = []);
        const a = s[o];
        tv(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function tv(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Pr(e, 0, 0, i);
}
const nv = {
  tokenize: lv,
  partial: !0
}, tp = {
  tokenize: cv,
  partial: !0
}, np = {
  tokenize: uv,
  partial: !0
}, ip = {
  tokenize: dv,
  partial: !0
}, iv = {
  tokenize: fv,
  partial: !0
}, rp = {
  name: "wwwAutolink",
  tokenize: sv,
  previous: sp
}, op = {
  name: "protocolAutolink",
  tokenize: av,
  previous: ap
}, Vt = {
  name: "emailAutolink",
  tokenize: ov,
  previous: lp
}, wt = {};
function rv() {
  return {
    text: wt
  };
}
let nn = 48;
for (; nn < 123; )
  wt[nn] = Vt, nn++, nn === 58 ? nn = 65 : nn === 91 && (nn = 97);
wt[43] = Vt;
wt[45] = Vt;
wt[46] = Vt;
wt[95] = Vt;
wt[72] = [Vt, op];
wt[104] = [Vt, op];
wt[87] = [Vt, rp];
wt[119] = [Vt, rp];
function ov(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !Bs(d) || !lp.call(i, i.previous) || nl(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return Bs(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(iv, u, c)(d) : d === 45 || d === 95 || Za(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && Ri(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function sv(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !sp.call(i, i.previous) || nl(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(nv, e.attempt(tp, e.attempt(np, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function av(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(d) {
    return (d === 72 || d === 104) && ap.call(i, i.previous) && !nl(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (Ri(d) && r.length < 5)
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
    return d === null || d2(d) || Ze(d) || bn(d) || co(d) ? n(d) : e.attempt(tp, e.attempt(np, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function lv(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function cv(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(ip, l, a)(c) : c === null || Ze(c) || bn(c) || c !== 45 && co(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function uv(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(ip, t, s)(o) : o === null || Ze(o) || bn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function dv(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Ze(a) || bn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Ze(a) || bn(a) ? t(a) : i(a);
  }
  function s(a) {
    return Ri(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : Ri(a) ? (e.consume(a), o) : n(a);
  }
}
function fv(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Za(s) ? n(s) : t(s);
  }
}
function sp(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Ze(e);
}
function ap(e) {
  return !Ri(e);
}
function lp(e) {
  return !(e === 47 || Bs(e));
}
function Bs(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Za(e);
}
function nl(e) {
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
function hv(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function At(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return Tt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Tt(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const pv = {
  partial: !0,
  tokenize: mv
};
function mv(e, t, n) {
  return i;
  function i(s) {
    return Tt(s) ? At(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || jn(s) ? t(s) : n(s);
  }
}
const gv = {
  tokenize: Sv,
  partial: !0
};
function yv() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: vv,
        continuation: {
          tokenize: kv
        },
        exit: Mv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: wv
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: xv,
        resolveTo: bv
      }
    }
  };
}
function xv(e, t, n) {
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
    const c = qi(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function bv(e, t) {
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
function wv(e, t, n) {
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
      return r.includes(qi(i.sliceSerialize(f))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return Ze(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), s++, c) : c(d);
  }
}
function vv(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let s, o = 0, a;
  return l;
  function l(p) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), c;
  }
  function c(p) {
    return p === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", u) : n(p);
  }
  function u(p) {
    if (
      // Too long.
      o > 999 || // Closing brace with nothing.
      p === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      p === null || p === 91 || Ze(p)
    )
      return n(p);
    if (p === 93) {
      e.exit("chunkString");
      const y = e.exit("gfmFootnoteDefinitionLabelString");
      return s = qi(i.sliceSerialize(y)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
    }
    return Ze(p) || (a = !0), o++, e.consume(p), p === 92 ? d : u;
  }
  function d(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), o++, u) : u(p);
  }
  function f(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(s) || r.push(s), At(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function kv(e, t, n) {
  return e.check(pv, t, e.attempt(gv, t, n));
}
function Mv(e) {
  e.exit("gfmFootnoteDefinition");
}
function Sv(e, t, n) {
  const i = this;
  return At(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function Tv(e) {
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
            }, f = [["enter", u, a], ["enter", o[c][1], a], ["exit", o[c][1], a], ["enter", d, a]], m = a.parser.constructs.insideSpan.null;
            m && Pr(f, f.length, 0, hv(m, o.slice(c + 1, l), a)), Pr(f, f.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), Pr(o, c - 1, l - c + 3, f), l = c + f.length - 2;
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
    function f(p) {
      return c === 126 && u[u.length - 1][1].type !== "characterEscape" ? l(p) : (o.enter("strikethroughSequenceTemporary"), m(p));
    }
    function m(p) {
      const y = Yr(c);
      if (p === 126)
        return d > 1 ? l(p) : (o.consume(p), d++, m);
      if (d < 2 && !n) return l(p);
      const x = o.exit("strikethroughSequenceTemporary"), b = Yr(p);
      return x._open = !b || b === 2 && !!y, x._close = !y || y === 2 && !!b, a(p);
    }
  }
}
class Av {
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
    Cv(this, t, n, i);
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
function Cv(e, t, n, i) {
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
function Nv(e, t) {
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
function Pv() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: Ev,
        resolveAll: Dv
      }
    }
  };
}
function Ev(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(M) {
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
    const z = V > -1 ? i.events[V][1].type : null, W = z === "tableHead" || z === "tableRow" ? E : l;
    return W === E && i.parser.lazy[i.now().line] ? n(M) : W(M);
  }
  function l(M) {
    return e.enter("tableHead"), e.enter("tableRow"), c(M);
  }
  function c(M) {
    return M === 124 || (o = !0, s += 1), u(M);
  }
  function u(M) {
    return M === null ? n(M) : jn(M) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(M), e.exit("lineEnding"), m) : n(M) : Tt(M) ? At(e, u, "whitespace")(M) : (s += 1, o && (o = !1, r += 1), M === 124 ? (e.enter("tableCellDivider"), e.consume(M), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(M)));
  }
  function d(M) {
    return M === null || M === 124 || Ze(M) ? (e.exit("data"), u(M)) : (e.consume(M), M === 92 ? f : d);
  }
  function f(M) {
    return M === 92 || M === 124 ? (e.consume(M), d) : d(M);
  }
  function m(M) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(M) : (e.enter("tableDelimiterRow"), o = !1, Tt(M) ? At(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(M) : p(M));
  }
  function p(M) {
    return M === 45 || M === 58 ? x(M) : M === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(M), e.exit("tableCellDivider"), y) : A(M);
  }
  function y(M) {
    return Tt(M) ? At(e, x, "whitespace")(M) : x(M);
  }
  function x(M) {
    return M === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(M), e.exit("tableDelimiterMarker"), b) : M === 45 ? (s += 1, b(M)) : M === null || jn(M) ? T(M) : A(M);
  }
  function b(M) {
    return M === 45 ? (e.enter("tableDelimiterFiller"), v(M)) : A(M);
  }
  function v(M) {
    return M === 45 ? (e.consume(M), v) : M === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(M), e.exit("tableDelimiterMarker"), w) : (e.exit("tableDelimiterFiller"), w(M));
  }
  function w(M) {
    return Tt(M) ? At(e, T, "whitespace")(M) : T(M);
  }
  function T(M) {
    return M === 124 ? p(M) : M === null || jn(M) ? !o || r !== s ? A(M) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(M)) : A(M);
  }
  function A(M) {
    return n(M);
  }
  function E(M) {
    return e.enter("tableRow"), N(M);
  }
  function N(M) {
    return M === 124 ? (e.enter("tableCellDivider"), e.consume(M), e.exit("tableCellDivider"), N) : M === null || jn(M) ? (e.exit("tableRow"), t(M)) : Tt(M) ? At(e, N, "whitespace")(M) : (e.enter("data"), P(M));
  }
  function P(M) {
    return M === null || M === 124 || Ze(M) ? (e.exit("data"), N(M)) : (e.consume(M), M === 92 ? S : P);
  }
  function S(M) {
    return M === 92 || M === 124 ? (e.consume(M), P) : P(M);
  }
}
function Dv(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const f = new Av();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (yu(f, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, f.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, d = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, f.add(n, 0, [["enter", u, t]])), r = p.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], d = dr(f, t, s, r, void 0, d), s = [0, 0, 0, 0]), o[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], d = dr(f, t, s, r, void 0, d)), s = o, o = [s[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], d = dr(f, t, s, r, n, d)) : o[1] !== 0 && (d = dr(f, t, o, r, n, d)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && yu(f, t, l, c, u), f.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = Nv(t.events, n));
  }
  return e;
}
function dr(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, Rn(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = Rn(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = Rn(t.events, n[2]), u = Rn(t.events, n[3]), d = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, u)
    };
    if (e.add(n[2], 0, [["enter", d, t]]), i !== 2) {
      const f = t.events[n[2]], m = t.events[n[3]];
      if (f[1].end = Object.assign({}, m[1].end), f[1].type = "chunkText", f[1].contentType = "text", n[3] > n[2] + 1) {
        const p = n[2] + 1, y = n[3] - n[2] - 1;
        e.add(p, y, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", d, t]]);
  }
  return r !== void 0 && (s.end = Object.assign({}, Rn(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function yu(e, t, n, i, r) {
  const s = [], o = Rn(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function Rn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Lv = {
  name: "tasklistCheck",
  tokenize: Vv
};
function Rv() {
  return {
    text: {
      91: Lv
    }
  };
}
function Vv(e, t, n) {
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
    return jn(l) ? t(l) : Tt(l) ? e.check({
      tokenize: Iv
    }, t, n)(l) : n(l);
  }
}
function Iv(e, t, n) {
  return At(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Fv(e) {
  return Jw([
    rv(),
    yv(),
    Tv(e),
    Pv(),
    Rv()
  ]);
}
const Ov = {};
function Bv(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Ov, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Fv(n)), s.push(Zw()), o.push(Qw(n));
}
const zv = ["img"], $v = {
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
}, jv = [Bv];
function W6({ content: e, streaming: t = !1 }) {
  const n = ht(
    () => /* @__PURE__ */ h(
      Nm,
      {
        skipHtml: !0,
        remarkPlugins: jv,
        disallowedElements: zv,
        components: $v,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ h("div", { className: K(t && "md-streaming"), children: n });
}
const Wv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function _v(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Uv({ children: e }) {
  return /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function _6({ spec: e }) {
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
        const i = _v(t);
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
              /* @__PURE__ */ h("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: Wv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ h(Uv, { children: "Done when" }),
        /* @__PURE__ */ h("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ h("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null
    ] })
  ] });
}
function Hv(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function U6({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((u) => t.includes(u)) : o, l = Hv(e), c = e.provisional && n;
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
function H6(e) {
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
function G6({ designs: e, onChoose: t }) {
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
const Gv = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, qv = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, we = ea(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ k(
    "button",
    {
      ref: c,
      type: a,
      className: K(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        Gv[t],
        t !== "accent" && "disabled:opacity-50",
        qv[n],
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
function po({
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
const Kv = oe.out;
function zs({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  className: s
}) {
  const o = at(), a = ge(), l = I([]), [c, u] = F(null), d = e.findIndex((x) => x.value === n), f = d < 0 && n ? 0 : d, m = c ?? Math.max(f, 0), p = (x) => {
    const b = (x + e.length) % e.length;
    l.current[b]?.focus();
  }, y = (x) => {
    x !== n && (qn("toggle"), i(x));
  };
  return /* @__PURE__ */ h(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (x) => {
        x.currentTarget.contains(x.relatedTarget) || u(null);
      },
      className: K(
        "chrome grid grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r ? "auto-cols-auto" : "auto-cols-fr",
        s
      ),
      children: e.map((x, b) => /* @__PURE__ */ k(
        "button",
        {
          ref: (v) => {
            l.current[b] = v;
          },
          type: "button",
          role: "radio",
          "aria-checked": b === f,
          tabIndex: b === m ? 0 : -1,
          onFocus: () => u(b),
          onClick: () => y(x.value),
          onKeyDown: (v) => {
            if (v.key === "ArrowRight" || v.key === "ArrowDown") p(b + 1);
            else if (v.key === "ArrowLeft" || v.key === "ArrowUp") p(b - 1);
            else if (v.key === "Home") p(0);
            else if (v.key === "End") p(e.length - 1);
            else if (v.key === "Enter" || v.key === " ") y(x.value);
            else return;
            v.preventDefault();
          },
          className: K(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            r ? "px-2" : "px-2.5",
            b === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            b === f ? /* @__PURE__ */ h(
              q.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: a ? 0 : X.settle, ease: Kv },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ h("span", { className: "relative", children: x.label })
          ]
        },
        x.value
      ))
    }
  );
}
const Yv = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Xv = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function q6(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function K6({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, s] = F(""), [o, a] = F(null), [l, c] = F(""), [u, d] = F(null), [f, m] = F(null), p = e.filter((E) => E.state !== "open"), y = e.find((E) => E.state === "open"), [x, b] = F(y?.id);
  if (y && x !== y.id && (b(y.id), s(""), d(null)), !y) return null;
  const v = o ?? y.unit, w = f === y.id || !!i, T = async (E) => {
    if (!(!t || w)) {
      m(y.id), d(null);
      try {
        await t(y, E);
      } catch (N) {
        d(N instanceof Error ? N.message : String(N));
      } finally {
        m(null);
      }
    }
  }, A = (E) => {
    E.preventDefault(), r.trim() && T({ size: r.trim(), unit: v, how: l || void 0 });
  };
  return /* @__PURE__ */ k("section", { "aria-label": `Size needed: ${Qe(y.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ h("dl", { className: "flex flex-col gap-1.5", children: p.map((E) => /* @__PURE__ */ k("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ h("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Qe(E.name) }),
      /* @__PURE__ */ k("dd", { className: "mono-value text-ink", children: [
        E.state === "guessed" ? "~" : "",
        E.value_mm,
        " mm"
      ] })
    ] }, E.id)) }) : null,
    /* @__PURE__ */ k("form", { onSubmit: A, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ h("span", { className: "text-label truncate text-ink", children: Qe(y.name) }),
        /* @__PURE__ */ k("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ k("span", { className: "text-caption text-muted", children: [
            p.length + 1,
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
                T({ skip: !0 });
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
                  onChange: (E) => {
                    s(E.target.value), d(null);
                  },
                  className: K(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    u ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ h(zs, { label: "Unit", options: Yv, value: v, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            u ? /* @__PURE__ */ h("p", { id: `${y.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: u }) : null
          ] }),
          /* @__PURE__ */ h(zs, { label: "Measured with", options: Xv, value: l, onValueChange: c }),
          /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ h(we, { type: "submit", variant: "accent", size: "md", disabled: w || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ k("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ k(we, { className: "grow whitespace-nowrap", disabled: w, onClick: () => {
                T({ guess: !0 });
              }, children: [
                "I don't know, use ",
                y.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ h(we, { className: "grow whitespace-nowrap", disabled: w, onClick: () => n(y), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, y.id)
  ] });
}
const Y6 = "3D printer";
function X6(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const _o = 1e4, xu = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), bu = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function Zv(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(fn.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = xu(n.count);
  for (let A = 0; A < n.count; A++) {
    const E = a[A] = Math.round(n.getX(A) * _o), N = l[A] = Math.round(n.getY(A) * _o), P = c[A] = Math.round(n.getZ(A) * _o);
    let S = bu(E, N, P) & u.length - 1;
    for (; u[S] >= 0; S = S + 1 & u.length - 1) {
      const M = u[S];
      if (a[M] === E && l[M] === N && c[M] === P) break;
    }
    u[S] < 0 && (u[S] = A), o[A] = u[S];
  }
  const d = xu(r), f = new Int32Array(r), m = new Int32Array(r), p = new Float64Array(r * 3), y = new Uint8Array(r);
  let x = 0;
  const b = (A, E) => {
    let N = bu(o[A], o[E], 0) & d.length - 1;
    for (; d[N] >= 0; N = N + 1 & d.length - 1) {
      const P = d[N];
      if (o[f[P]] === o[A] && o[m[P]] === o[E]) break;
    }
    return N;
  }, v = [], w = (A, E) => v.push(n.getX(A), n.getY(A), n.getZ(A), n.getX(E), n.getY(E), n.getZ(E)), T = [0, 0, 0];
  for (let A = 0; A + 2 < r; A += 3) {
    for (let G = 0; G < 3; G++) T[G] = i ? i.getX(A + G) : A + G;
    const [E, N, P] = T;
    if (o[E] === o[N] || o[N] === o[P] || o[P] === o[E]) continue;
    const [S, M, V] = [n.getX(P) - n.getX(N), n.getY(P) - n.getY(N), n.getZ(P) - n.getZ(N)], [z, W, se] = [n.getX(E) - n.getX(N), n.getY(E) - n.getY(N), n.getZ(E) - n.getZ(N)];
    let [B, J, H] = [M * se - V * W, V * z - S * se, S * W - M * z];
    const U = Math.sqrt(B * B + J * J + H * H);
    U > 0 && ([B, J, H] = [B / U, J / U, H / U]);
    for (let G = 0; G < 3; G++) {
      const [ye, Ne] = [T[G], T[(G + 1) % 3]], _e = d[b(Ne, ye)];
      if (_e >= 0 && y[_e]) {
        B * p[_e * 3] + J * p[_e * 3 + 1] + H * p[_e * 3 + 2] <= s && w(ye, Ne), y[_e] = 0;
        continue;
      }
      const It = b(ye, Ne);
      d[It] >= 0 || (d[It] = x, f[x] = ye, m[x] = Ne, p.set([B, J, H], x * 3), y[x++] = 1);
    }
  }
  for (let A = 0; A < x; A++) y[A] && w(f[A], m[A]);
  return new Float32Array(v);
}
const Ii = 256, Qv = Ii * 8, wu = /* @__PURE__ */ new WeakMap();
function Jv(e) {
  const t = wu.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (Ii * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + Ii * 3, i.count); o < c; o++) {
      const u = i.getX(o);
      for (let d = 0; d < 3; d++) {
        const f = n.getComponent(u, d);
        f < a[d] && (a[d] = f), f > l[d] && (l[d] = f);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return wu.set(e, r), r;
}
function vu(e, t, { origin: n, direction: i }) {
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
function e5(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < Qv * 3) return he.prototype.raycast.call(this, e, t);
  const r = Jv(n), s = new Pm().copy(e.ray).applyMatrix4(new gn().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!vu(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && vu(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * Ii * 3, count: (l / 6 + 1 - c) * Ii * 3 }, he.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const Ce = {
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
}, $s = [Ce.part, 15131096, 5212803, 9202334, 5991296, 12159594], Fi = () => Ht() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Ce.stage, gridMinor: Ce.gridMinor, gridMajor: Ce.gridMajor, gridBorder: Ce.gridBorder }, t5 = { fail: 0.4, warn: 0.38 }, n5 = 0.62, i5 = 25, cp = (e, t) => e === "fail" ? t.fail : t.warn, gi = (e, t) => {
  const n = new kn();
  return n.setAttribute("position", new qt(new Float32Array(e), 3)), new Ai(n, t);
};
function r5([e, t], n = 10) {
  const i = e / 2, r = t / 2, s = n > 0 ? n : 10, o = s * 5, a = [], l = [];
  for (let m = s; m < i; m += s)
    (m % o === 0 ? l : a).push(m, -r, 0, m, r, 0, -m, -r, 0, -m, r, 0);
  for (let m = s; m < r; m += s)
    (m % o === 0 ? l : a).push(-i, m, 0, i, m, 0, -i, -m, 0, i, -m, 0);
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
  ], d = Fi(), f = new fe();
  return f.add(
    gi(a, new Ct({ color: d.gridMinor, toneMapped: !1 })),
    gi(l, new Ct({ color: d.gridMajor, toneMapped: !1 })),
    gi(u, new Ct({ color: d.gridBorder, toneMapped: !1 })),
    gi(c, new Ct({ color: Ce.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), f;
}
function o5(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = Fi(), a = new fe(), l = [new bt(o.gridMinor), new bt(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: f, shades: m } = l[u % 5 === 0 ? 1 : 0], p = u * r;
    for (let y = -Math.ceil(i / s); y < i / s; y++) {
      const x = [y * s, (y + 1) * s], b = x.map((v) => fn.clamp((i - Math.hypot(p, v)) / (i - n), 0, 1));
      if (!(!b[0] && !b[1])) {
        f.push(p, x[0], 0, p, x[1], 0, x[0], p, 0, x[1], p, 0);
        for (const v of [...b, ...b]) m.push(d.r, d.g, d.b, v);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const f = gi(u, new Ct({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    f.geometry.setAttribute("color", new qt(new Float32Array(d), 4)), a.add(f);
  }
  return a;
}
function s5(e) {
  const t = new fe(), n = new ze({ color: Fi().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new he(new to(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
const fr = 1.2;
function a5(e) {
  const t = new he(
    new Dd(1, fr, fr),
    new ze({ color: Ce.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + fr * 2, fr / 2), t;
}
const up = (e) => {
  const t = e.getSize(new R());
  return Math.max(t.x, t.y, t.z) || 10;
}, ku = [0.8, 0.64], l5 = new R(0.7, -0.75, 0.6), c5 = new R(-0.375, -0.927, 0.364), u5 = [0.84, 0.78];
function dp(e, t, n, i, r = c5, s = u5) {
  Ki(e, t, i, r), e.updateMatrixWorld();
  const o = [];
  for (const E of n) {
    if (!E.isMesh || !E.visible || E.name === "target") continue;
    const N = E.geometry.getAttribute("position"), P = Math.ceil(N.count / 600);
    for (let S = 0; S < N.count; S += P) o.push(E.localToWorld(new R().fromBufferAttribute(N, S)));
  }
  if (!o.length) return;
  const [a, l, c] = [0, 1, 2].map((E) => new R().setFromMatrixColumn(e.matrixWorld, E)), u = Math.tan(e.fov * Math.PI / 180 / 2), [d, f] = [u * e.aspect * s[0], u * s[1]], m = (E, N, P) => Math.max(...o.map((S) => P * S.dot(E) + N * S.dot(c))), [p, y, x, b] = [m(a, d, 1), m(a, d, -1), m(l, f, 1), m(l, f, -1)], v = (p - y) / 2, w = (x - b) / 2, T = Math.max((p + y) / 2 / d, (x + b) / 2 / f), A = i.getCenter(new R()).dot(c);
  t.target.set(0, 0, 0).addScaledVector(a, v).addScaledVector(l, w).addScaledVector(c, A), e.position.copy(t.target).addScaledVector(c, T - A), t.update();
}
function Ki(e, t, n, i = l5) {
  const r = n.getCenter(new R()), s = up(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new R().setFromMatrixColumn(e.matrixWorld, 0), l = new R().setFromMatrixColumn(e.matrixWorld, 1), c = new R().setFromMatrixColumn(e.matrixWorld, 2);
  let u = s / 2;
  const d = new R();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(r);
    const m = d.dot(c);
    u = Math.max(
      u,
      m + Math.abs(d.dot(a)) / (o * e.aspect * ku[0]),
      m + Math.abs(d.dot(l)) / (o * ku[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function d5(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function fp(e, t, n) {
  const i = up(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function hp(e, t) {
  return e.updateMatrixWorld(), new Vm().setFromProjectionMatrix(
    new gn().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const f5 = /^color-([0-9a-f]{6})-/, h5 = /^piece-\d+-1$/, p5 = /^hardware-(brass|steel|rubber|bulb)$/, Yi = (e) => p5.test(e), Ke = (e) => e === "context" || Yi(e);
function pp(e) {
  const t = f5.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const m5 = /^body-\d+-(\d+)$/, js = (e) => e.userData.color;
function g5(e) {
  const t = e.filter(({ paint: o }) => !Ke(o)), n = /* @__PURE__ */ new Map(), i = ({ part: o, index: a }) => o || `#${a}`, r = t.flatMap(({ piece: o }) => o ?? []).sort((o, a) => o.index - a.index);
  for (const o of r) n.has(i(o)) || n.set(i(o), n.size);
  const s = t.some(({ paint: o }) => pp(o) !== null);
  return e.map(({ paint: o, piece: a }) => {
    if (s || o === "text" || Ke(o)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % $s.length : a.index % 2;
    const l = m5.exec(o);
    return l ? Number(l[1]) % $s.length : null;
  });
}
const y5 = 1.15, x5 = (e) => new yn().setPositions(Zv(e, i5)), il = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, Ed).l < 0.2, b5 = 0.42;
function Er(e, t = b5) {
  const n = new bt(e);
  return il(n) ? n.lerp(new bt(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function w5(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) } };
  }), s = g5(r), o = new fe(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], f = c.geometry;
    f.attributes.normal || f.computeVertexNormals();
    const m = new Ti({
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
    f.attributes.color && (m.vertexColors = !0);
    const p = new he(f, m);
    p.raycast = e5;
    for (const x of [].concat(c.material)) x.dispose();
    p.name = u, c.updateWorldMatrix(!0, !1), p.applyMatrix4(c.matrixWorld), d && (p.userData.piece = d), c.userData.placed && (p.userData.placed = c.userData.placed), typeof c.userData.body == "number" && (p.userData.body = c.userData.body), o.add(p);
    const y = (x) => {
      a.has(f) || a.set(f, x5(f)), p.add(new dt(a.get(f), new Ut({ color: x, linewidth: y5, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (Yi(u)) {
      const x = u === "hardware-bulb", b = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : x ? n.bulb : n.steel;
      m.color.setHex(b), m.roughness = u === "hardware-rubber" ? 0.8 : 0.45, x ? (m.transparent = !0, m.opacity = 0.45, m.depthWrite = !1, m.emissive.setHex(n.bulb), m.emissiveIntensity = 0.4) : p.castShadow = p.receiveShadow = !0, y(Er(b));
      const v = new he(
        f,
        new ze({ color: b, transparent: !0, opacity: 0.35, depthFunc: Em, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      v.renderOrder = 2, p.add(v);
    } else if (u === "context") {
      const x = Mi(c);
      x?.color ? m.color.set(x.color) : m.color.setHex(n.context), x && (p.userData.look = x), !x || x.clear ? (m.transparent = !0, m.opacity = x ? Mu : k5) : p.castShadow = p.receiveShadow = !0, x?.clear && Su(p), x && y(Er(m.color.getHex(), x.clear ? M5 : S5)), m.side = Lt;
    } else {
      const x = s[l], b = pp(u) ?? (u === "text" ? n.text : h5.test(u) ? n.pieceAlt : x !== null ? $s[x] : n.part);
      p.userData.color = b, m.color.setHex(b), p.castShadow = p.receiveShadow = !0, c.userData.sculpted || y(Er(b)), Mi(c)?.clear && (p.userData.look = Mi(c), m.transparent = !0, m.opacity = Mu, Su(p));
    }
  }
  return o;
}
const Mi = (e) => e.userData.look, v5 = (e) => e.children.some((t) => t.name === "context" && !!Mi(t)), k5 = 0.9, Mu = 0.4, M5 = 0.3, S5 = 0.25;
function Su(e) {
  e.material.depthWrite = !1, e.material.roughness = 0.2, e.castShadow = e.receiveShadow = !1, e.renderOrder = 3;
}
const T5 = 0.16;
function Uo(e, t) {
  for (const n of Zi(e)) {
    const { material: i } = n;
    i.transparent === t || Mi(n)?.clear || (i.transparent = t, i.opacity = t ? T5 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Xi = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !Ke(t.name));
function A5(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Xi(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function C5(e, t) {
  for (const n of Xi(e)) n.visible = !t.includes(n.userData.piece.index);
}
const mp = (e, t) => Xi(e).filter((n) => n.visible && n.userData.piece.index === t), N5 = 0.06, P5 = 0.25, hr = 1e-3;
function E5(e, t) {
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
const D5 = (e, t) => e.lo[0] < t.hi[0] - hr && t.lo[0] < e.hi[0] - hr && e.lo[1] < t.hi[1] - hr && t.lo[1] < e.hi[1] - hr, Tu = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function gp(e, t, n = [0, 0, 1]) {
  const i = Xi(e), r = new R(...n).normalize(), s = new R().crossVectors(r, Math.abs(r.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), o = [s, new R().crossVectors(r, s), r], a = E5(i, o), l = [...a.values()], c = [0, 1, 2].map((y) => Math.min(...l.map((x) => x.lo[y]))), u = [0, 1, 2].map((y) => Math.max(...l.map((x) => x.hi[y]))), d = N5 * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), f = [...a].sort(
    ([y, x], [b, v]) => x.lo[2] - v.lo[2] || Tu(v) - Tu(x) || y - b
  ), m = /* @__PURE__ */ new Map();
  for (const [y, x] of f) {
    let b = 0;
    for (const [v, w] of m) {
      const T = a.get(v);
      D5(x, T) && (b = Math.max(b, T.hi[2] + w + d - x.lo[2]));
    }
    m.set(y, b);
  }
  const p = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const y of i) {
    const x = y.userData.piece.index, b = a.get(x), v = [0, 1].map((w) => ((b.lo[w] + b.hi[w]) / 2 - p[w]) * P5);
    y.position.copy(o[0]).multiplyScalar(v[0]).addScaledVector(o[1], v[1]).addScaledVector(r, m.get(x)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function Au(e, t, n, i) {
  const s = t.intersectObjects(Zi(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const L5 = 5592405, R5 = 0.75;
function V5(e, t) {
  for (const n of Xi(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? L5 : 0);
    for (const r of n.children) r instanceof dt && r.material.color.copy(Er(js(n), i ? R5 : void 0));
  }
}
const Zi = (e) => e.children.filter((t) => t.isMesh && !Ke(t.name) && t.name !== "target");
function I5(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new st();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new st();
  for (const a of Zi(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new R()), s = new R(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Ir()) : new Ir();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function Zr(e, t = !1) {
  const n = new st(), i = new R();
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
const Cu = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Lm
};
function F5(e, t) {
  const n = new ze({
    ...Cu,
    clippingPlanes: [t],
    side: Dm,
    stencilFail: yo,
    stencilZFail: yo,
    stencilZPass: yo
  }), i = new ze({
    ...Cu,
    clippingPlanes: [t],
    side: Rm,
    stencilFail: xo,
    stencilZFail: xo,
    stencilZPass: xo
  });
  return [n, i].map((r) => new he(e.geometry, r));
}
function O5(e, t, n, i) {
  const r = new kn();
  r.setAttribute("position", new qt(new Float32Array(e), 3));
  const s = new ze({
    color: cp(t, i),
    transparent: !0,
    opacity: t5[t],
    side: Lt,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new he(r, s);
}
function B5(e, t, n) {
  const i = new kn();
  i.setAttribute("position", new qt(new Float32Array(e), 3));
  const r = new Ai(
    new ta(i, 1),
    new Ct({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function z5(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new kn();
  o.setAttribute("position", new qt(new Float32Array(s), 3));
  const a = new fe(), l = new Ai(o, new Ct({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new Ai(
    o,
    new Ct({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new he(new zi(1, 12, 8), new ze({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const Ho = { color: Ce.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function $5(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new he(new zi(1, 12, 8), new ze({ ...Ho, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new dt(new yn().setPositions(l), new Ut({ ...Ho, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new kn();
  o.setAttribute("position", new qt(e.slice(), 3));
  const a = new he(o, new ze({ ...Ho, opacity: s, side: Lt, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function j5(e, t, n) {
  const i = new fe(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new dt(new yn().setPositions(a), new Ut({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, Ht() ? 10135221 : 4871523, 1.75, 1), r(o, Ce.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(rl(e[a].toArray(), "fail", n, Ce));
  return i;
}
function W5(e, t, n, i) {
  const r = new fe();
  if (e.length === 0) return r;
  const s = new zi(1, 12, 8), o = new ze({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new he(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new kn();
    c.setAttribute("position", new qt(new Float32Array([...a, ...l]), 3));
    const u = new Ai(
      c,
      new Ct({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function rl(e, t, n, i) {
  const r = new ze({ color: cp(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new he(new zi(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const _5 = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function me(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), _5(n.material));
  });
}
function Ws(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function yp(e, t, n, i = new gn()) {
  if ("axis" in e) {
    const r = new R(...e.origin);
    return i.makeRotationAxis(new R(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function U5(e, t) {
  const n = new gn();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? Ws(t.track, i) : -1;
    t && r >= 0 ? yp(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function mo(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function H5(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(mo) ? "mm" : "°";
}
function G5(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && mo(a)) {
    const l = a[0], c = a[a.length - 1], u = new R(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), f = n.clone().project(r), m = new ot((d.x - f.x) * s / 2, (f.y - d.y) * o / 2);
    if (m.length() > 2) return m.setLength(Math.max(48, m.length()));
  }
  return new ot(Math.min(260, s * 0.45), 0);
}
function q5(e, t) {
  const n = Nu(e, t.children.filter((i) => !Ke(i.name)));
  return n.path.length ? n : Nu(e, t.children);
}
function Nu(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((m) => "axis" in e ? Ws(e, m) >= 0 : Ws(e, m) === o), l = a.flatMap((m) => {
      const p = m.geometry.getAttribute("position"), y = Math.ceil(p.count / 4e3);
      return Array.from({ length: Math.ceil(p.count / y) }, (x, b) => new R().fromBufferAttribute(p, b * y));
    });
    if (!l.length) continue;
    const c = l.reduce((m, p) => m.add(p), new R()).divideScalar(l.length), u = new R();
    if ("axis" in e) {
      const m = new R(...e.axis).normalize(), p = new R(...e.origin), y = (w) => w.clone().sub(p).addScaledVector(m, -w.clone().sub(p).dot(m)), x = Math.max(...l.map((w) => y(w).length()));
      let b = y(c);
      b.length() < x * 0.05 && (b = y(l.reduce((w, T) => y(T).length() > y(w).length() ? T : w)));
      const v = l.map((w) => w.clone().sub(p).dot(m));
      u.copy(p).addScaledVector(m, (Math.min(...v) + Math.max(...v)) / 2).addScaledVector(b.normalize(), x * 1.12);
    } else {
      const m = e.matrices[o], p = m[i === n ? 0 : n], y = new R(p[3] - m[i][3], p[7] - m[i][7], p[11] - m[i][11]);
      mo(m) && y.length() ? (y.normalize(), u.copy(c).addScaledVector(y, Math.max(...l.map((x) => x.clone().sub(c).dot(y))) * 1.1)) : u.copy(l.reduce((x, b) => b.distanceTo(c) > x.distanceTo(c) ? b : x)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((m, p) => u.clone().applyMatrix4(yp(e, p, o))), f = d.reduce((m, p, y) => y ? m + p.distanceTo(d[y - 1]) : 0, 0);
    (!r || f > r.far) && (r = { path: d, far: f, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function K5(e, t, n, i) {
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
const Y5 = (e) => "matrices" in e && e.matrices.every(mo);
function X5({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = I({ handle: null, tag: null }), o = I(null), a = I(!1), [l, c] = F(!1), u = () => {
    o.current = null, c(!1);
  }, d = (x) => (b) => {
    s.current[x] = b, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, f = Y5(t), m = H5(t), p = t.positions[n] !== t.at, y = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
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
          const w = K5(i(), b.frame, x.clientX - v.left + b.dx, x.clientY - v.top + b.dy);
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
        hidden: !l && !p,
        className: "mono-value pointer-events-none absolute top-0 left-0 z-30 rounded-[4px] border border-ink bg-ground px-2 py-1 text-ink",
        style: { visibility: "hidden" },
        children: [
          y,
          m === "mm" ? " mm" : "°"
        ]
      }
    )
  ] });
}
const ol = 5e3, Go = 1e4, qo = /* @__PURE__ */ new WeakMap();
function ei(e) {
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
      let u = s.get(c);
      u === void 0 && (s.set(c, u = a.length), a.push([])), o[l] = u, a[u].push(l);
    }
    n = { of: o, faces: a, round: /* @__PURE__ */ new Map(), border: /* @__PURE__ */ new Map() };
  }
  return qo.set(e, n), n;
}
function Yn(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const $e = (e, t) => new R(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function xp(e) {
  const t = e.length, n = e.reduce((p, y) => p + y[0], 0) / t, i = e.reduce((p, y) => p + y[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [p, y] of e) {
    const [x, b] = [p - n, y - i], v = x * x + b * b;
    r += x * x, s += x * b, o += b * b, a += x * v, l += b * v;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [u, d] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], f = Math.sqrt(u * u + d * d + (r + o) / t), m = Math.max(...e.map(([p, y]) => Math.abs(Math.hypot(p - n - u, y - i - d) - f)));
  return { x: u + n, y: d + i, r: f, off: m };
}
function Z5(e) {
  const t = e.length / 9;
  if (t > ol) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let T = 0; T < t; T++) {
    const [A, E, N] = [$e(e, T * 3), $e(e, T * 3 + 1), $e(e, T * 3 + 2)], P = E.sub(A).cross(N.sub(A));
    r.push(P.length()), i = Math.max(i, r[T]), n.push(P.normalize());
  }
  const s = n.filter((T, A) => r[A] > i * 1e-3);
  let o = new R();
  for (const T of s) {
    const A = new R().crossVectors(s[0], T);
    A.lengthSq() > o.lengthSq() && (o = A);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((T) => Math.abs(T) > 1e-3) < 0 && o.negate(), s.some((T) => Math.abs(T.dot(o)) > 4e-3))) return null;
  const l = new R().crossVectors(o, Math.abs(o.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), c = new R().crossVectors(o, l), u = [];
  let [d, f] = [1 / 0, -1 / 0];
  for (let T = 0; T < t * 3; T++) {
    const A = $e(e, T);
    u.push([A.dot(l), A.dot(c)]), d = Math.min(d, A.dot(o)), f = Math.max(f, A.dot(o));
  }
  const m = xp(u);
  if (!m || m.off > 5e-3 + m.r * 5e-4) return null;
  const p = [...new Set(u.map(([T, A]) => Math.round(Math.atan2(A - m.y, T - m.x) * 18e3 / Math.PI) / 100))].sort((T, A) => T - A);
  if (p.length < 4) return null;
  const y = p.map((T, A) => (p[(A + 1) % p.length] - T + 360) % 360 || 360).sort((T, A) => A - T), x = y[0] < 60 && y[0] < y[1] * 1.8, b = $e(e, 0).add($e(e, 1)).add($e(e, 2)).divideScalar(3), v = l.clone().multiplyScalar(m.x).addScaledVector(c, m.y), w = b.sub(v);
  return w.addScaledVector(o, -w.dot(o)), { axis: o, foot: v, radius: m.r, hollow: n[0].dot(w) < 0, lo: d, hi: f, turn: x ? 360 : 360 - y[0], step: x ? y[0] : y[1] };
}
function Xn(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > ol ? null : Z5(Yn(e, t.faces[n]))), t.round.get(n);
}
const bp = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, Ye = (e) => [e.x, e.y, e.z], ut = (e) => `${Math.round(e.x * Go)},${Math.round(e.y * Go)},${Math.round(e.z * Go)}`;
function wp(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [$e(e, n * 3), $e(e, n * 3 + 1), $e(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(ut);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function _s([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function Q5(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const f of e) for (const m of f) n.set(ut(m), [...n.get(ut(m)) ?? [], f]);
  const i = (f, m) => {
    const p = (n.get(ut(f)) ?? []).filter((b) => b !== m);
    if (p.length !== 1) return null;
    const [y, x] = p[0];
    return ut(y) === ut(f) ? [y, x] : [x, y];
  }, r = ([f, m]) => m.clone().sub(f).normalize(), s = (f, m) => Math.acos(Math.max(-1, Math.min(1, r(f).dot(r(m))))) * 180 / Math.PI, o = ([f, m]) => f.distanceTo(m), a = ([f, m]) => [m, f], l = [t, a(t)].some((f) => {
    const m = i(f[1], t);
    return !!m && s(f, m) > 0.3 && s(f, m) < 25 && o(m) < o(f) * 3 && o(f) < o(m) * 3;
  }), c = (f) => {
    const m = [];
    let p = t, y = f;
    for (let x = 0; x < e.length; x++) {
      const b = (n.get(ut(y[1])) ?? []).filter((T) => T !== p), v = i(y[1], p);
      if (!v || b[0] === t) break;
      const w = s(y, v);
      if (l ? w > 25 || o(v) > o(y) * 3 : w > 0.5) break;
      m.push(v[1]), p = b[0], y = v;
    }
    return m;
  }, u = c(t);
  return { points: l && u.length > 0 && ut(u[u.length - 1]) === ut(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const Vn = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...Ye(e[n]), ...Ye(t), ...Ye(t)]) : [0, 1, 2].flatMap(() => Ye(e[0]))), Pu = (e) => e[0].distanceTo(e[e.length - 1]);
function Oi(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: Ye(n.clone().applyMatrix4(e.matrix)), normal: Ye(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (b) => Ye(b.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: Vn([n]) }), f = ei(o);
  if (!f) return d();
  const m = f.of[t];
  if (m === void 0 || f.faces[m].length > ol) return d();
  const p = Yn(o, f.faces[m]);
  if (r > 0) {
    let b = null;
    f.border.has(m) || f.border.set(m, wp(p));
    const v = f.border.get(m);
    for (const w of v) {
      const T = _s(w, n).distanceTo(n);
      T <= r && (!b || T < b.far) && (b = { line: w, far: T });
    }
    if (b) {
      const { points: w, curved: T } = Q5(v, b.line), A = [w[0], w[w.length - 1]].find((H) => H.distanceTo(n) <= r), E = ut(w[0]) === ut(w[w.length - 1]);
      if (A && !E && Pu(w) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(A) }, mesh: e, shape: Vn([A]) };
      if (!T) return { feature: { ...c, kind: "edge", length: Pu(w) }, mesh: e, shape: Vn(w) };
      const [N, P, S] = [w[0], w[Math.floor(w.length / 3)], w[Math.floor(w.length * 2 / 3)]], M = P.clone().sub(N).cross(S.clone().sub(N)).normalize(), V = P.clone().sub(N).normalize(), z = new R().crossVectors(M, V), W = M.lengthSq() ? xp(w.map((H) => [H.dot(V), H.dot(z)])) : null, se = w.every((H) => Math.abs(H.clone().sub(N).dot(M)) < 0.01), B = Math.max(...w.slice(1).map((H, U) => H.distanceTo(w[U]))), J = w.slice(1).reduce((H, U, G) => H + U.distanceTo(w[G]), 0);
      if (W && se && W.off < 5e-3 + W.r * 5e-4) {
        const H = V.clone().multiplyScalar(W.x).addScaledVector(z, W.y).addScaledVector(M, N.dot(M)), U = W.r - Math.sqrt(Math.max(0, W.r ** 2 - (B / 2) ** 2));
        return {
          feature: { ...c, kind: E ? "rim" : "arc", across: W.r * 2, axis: Ye(M.transformDirection(e.matrix)), center: u(H), slack: U },
          mesh: e,
          shape: Vn(w)
        };
      }
      return { feature: { ...c, kind: "arc", length: J, slack: B / 8 }, mesh: e, shape: Vn(w) };
    }
  }
  const y = Xn(o, f, m);
  if (y) {
    const b = f.faces.flatMap((E, N) => {
      const P = Xn(o, f, N);
      return P && bp(y, P) && P.lo < y.hi - 0.01 && P.hi > y.lo + 0.01 ? [{ i: N, other: P }] : [];
    }), w = Math.min(360, b.reduce((E, N) => E + N.other.turn, 0)) > 350, [T, A] = [Math.min(...b.map((E) => E.other.lo)), Math.max(...b.map((E) => E.other.hi))];
    return {
      feature: {
        ...c,
        kind: y.hollow ? w ? "hole" : "groove" : w ? "post" : "round",
        across: y.radius * 2,
        length: A - T,
        axis: Ye(y.axis.clone().transformDirection(e.matrix)),
        center: u(y.foot.clone().addScaledVector(y.axis, (T + A) / 2)),
        slack: y.radius * (1 - Math.cos(y.step * Math.PI / 360))
      },
      mesh: e,
      shape: b.length > 1 ? Yn(o, b.flatMap((E) => f.faces[E.i])) : p
    };
  }
  let x = !0;
  for (let b = 0; x && b < p.length / 3; b++) x = Math.abs($e(p, b).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: x ? "face" : "curved", slack: x ? 0 : 0.1 }, mesh: e, shape: p };
}
function J5({ feature: e, mesh: t }) {
  const n = new R(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: Vn([n]) };
}
function ek(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = ei(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = Xn(o.geometry, l, u);
      if (!d?.hollow) return;
      const f = a.direction.dot(d.axis);
      if (Math.abs(f) < 0.05) return;
      const m = f < 0 ? d.hi : d.lo, p = (m - a.origin.dot(d.axis)) / f;
      if (p <= 0 || n && p >= n.far) return;
      a.at(p, new R()).sub(d.foot).addScaledVector(d.axis, -m).length() < d.radius && (n = { mesh: o, triangle: c[0], far: p });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new R()).applyMatrix4(i.mesh.matrix.clone().invert()), s = Oi(i.mesh, i.triangle, r, new R(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: Ye(e.direction.clone().negate()) } }, far: i.far } : null;
}
function tk(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = ei(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, u) => {
      const d = l.has(u) ? null : Xn(o.geometry, a, u);
      if (!d || Math.abs(d.radius * 2 - i) > 0.01) return;
      const f = Yn(o.geometry, c.slice(0, 1)), m = $e(f, 0).add($e(f, 1)).add($e(f, 2)).divideScalar(3), p = Oi(o, c[0], m, new R(0, 0, 1), 0);
      a.faces.forEach((x, b) => {
        const v = Xn(o.geometry, a, b);
        v && bp(d, v) && v.lo < d.hi - 0.01 && v.hi > d.lo + 0.01 && l.add(b);
      });
      const y = Math.max(p.feature.length, r) < Math.min(p.feature.length, r) * 1.5;
      p.feature.kind === n && y && s.push(p);
    });
  }
  return s.length ? s : [e];
}
const nk = new R(), ik = new R();
function rk(e, t, n, i) {
  const r = t.clone().sub(e), s = i.clone().sub(n), o = e.clone().sub(n), [a, l, c] = [r.lengthSq(), s.lengthSq(), s.dot(o)], u = (m) => Math.max(0, Math.min(1, m));
  let [d, f] = [0, 0];
  if (a < 1e-12) f = l < 1e-12 ? 0 : u(c / l);
  else {
    const m = r.dot(o);
    if (l < 1e-12) d = u(-m / a);
    else {
      const p = r.dot(s), y = a * l - p * p;
      d = y > 1e-12 ? u((p * c - m * l) / y) : 0, f = (p * d + c) / l, f < 0 ? (f = 0, d = u(-m / a)) : f > 1 && (f = 1, d = u((p - m) / a));
    }
  }
  return [r.multiplyScalar(d).add(e), s.multiplyScalar(f).add(n)];
}
function Eu(e, t, n) {
  const i = n.getNormal(new R());
  if (!i.lengthSq()) return null;
  const [r, s] = [nk.copy(e).sub(n.a).dot(i), ik.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function ok(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const u = l.distanceTo(c);
    u < (s?.far ?? n) && (s = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) o(...rk(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [Eu(i[l], i[(l + 1) % 3], t), Eu(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new R()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new R()), l);
  return s;
}
function Du(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => $e(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Ld(r, s, o), lo: Ye(a), hi: Ye(l) };
  });
}
const Lu = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function sk(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Du(e.shape, e.mesh.matrix), Du(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Lu(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Lu(a, c) >= o.far ** 2 || (o = ok(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: Ye(o.from), to: Ye(o.to) };
}
function ak(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new R(...i.at).distanceTo(new R(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = o ? { mm: s, from: i.at, to: r.at } : sk(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new R(...i.axis);
    if (Math.abs(c.dot(new R(...r.axis))) > 0.9999) {
      const u = new R(...r.center).sub(new R(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const lk = 20, ck = 40, Ru = 1.8, uk = 60, Ko = (e) => [e.x, e.y, e.z];
function Vu(e, t, n, i) {
  const r = ei(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = Xn(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = Yn(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new R().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function dk(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new R(), new R(), new R()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? ei(t.geometry)?.of : void 0;
    for (let f = 0; f < c.count / 3; f++) {
      if (d && d[f] === d[n]) continue;
      a.forEach((v, w) => v.fromBufferAttribute(u, c.getX(f * 3 + w)));
      const m = a.filter((v) => !o(v, r) && !o(v, s));
      if (m.length !== 1) continue;
      const p = r.clone().add(s).multiplyScalar(0.5), y = Vu(t, n, i, p), x = Vu(l, f, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), p);
      return Math.acos(Math.max(-1, Math.min(1, y.normal.dot(x.normal)))) * 180 / Math.PI >= (y.sure && x.sure ? lk : ck) && m[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function fk(e, t, n, i, r, s) {
  const o = ei(t.geometry);
  if (!o) return null;
  const a = (p, y, x, b = !1) => ({
    found: x,
    spot: { id: `${t.uuid}:${x.shape.slice(0, 9).join()}`, kind: p, at: Ko(y), normal: Ko(r), shown: Ko(y.clone().applyMatrix4(t.matrix)), tight: b }
  }), l = Oi(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let p = null;
    for (let y = 0; y < l.shape.length; y += 9) {
      const [x, b] = [0, 3].map((T) => new R().fromArray(l.shape, y + T)), v = _s([x, b], i), w = v.distanceTo(i);
      (!p || w < p.far) && (p = { at: v, a: x, b, far: w });
    }
    if (p && dk(e, t, n, r, p.a, p.b)) return a("round", p.at, l);
  }
  const c = Oi(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = wp(Yn(t.geometry, u)), f = (p) => d.reduce((y, x) => Math.min(y, _s(x, p).distanceTo(p)), 1 / 0);
  if (f(i) >= Ru) return a("hole", i.clone(), c);
  const m = Math.ceil(u.length / uk);
  for (let p = 0; p < u.length; p += m) {
    const [y, x, b] = [0, 3, 6].map((v) => new R().fromArray(c.shape, p * 9 + v));
    if (f(y.add(x).add(b).divideScalar(3)) >= Ru) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function Z6(e, t, n) {
  const i = new rs().setFromQuaternion(new Ir().setFromUnitVectors(new R(0, 0, 1), new R(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const hk = 2;
function pk(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new R(), new R(), new R()];
  for (const f of e) {
    f.updateMatrix();
    const m = f.geometry.getAttribute("position"), p = f.geometry.index, y = p ? p.count : m.count;
    for (let x = 0; x < y; x += 3) {
      let b = 0;
      for (let v = 0; v < 3; v++) {
        const w = l[v].fromBufferAttribute(m, p ? p.getX(x + v) : x + v).applyMatrix4(f.matrix).dot(r) - o;
        if (w > 0.02) return null;
        w > -0.02 && b++;
      }
      if (b === 3) for (const v of l) a.push(v.x, v.y, v.z);
    }
  }
  if (mk(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let f = 0; f < a.length; f += 3) new R(a[f], a[f + 1], a[f + 2]).applyMatrix4(c).toArray(u, f);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function mk(e, t) {
  if (!e.length) return !0;
  const n = new R().crossVectors(t, Math.abs(t.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), i = new R().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new R(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * s + u.dot(i) * o;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < hk) return !0;
  }
  return !1;
}
function Iu(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function gk(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let s = null, o = null, a = null;
  function l(f, m) {
    (f.x !== m.x || f.y !== m.y) && t.pan(m.x - f.x, m.y - f.y);
    const p = m.span / f.span;
    p > 0 && Number.isFinite(p) && p !== 1 && t.pinchAt(m.x, m.y, p);
  }
  function c(f) {
    const { start: m, points: p } = f.detail;
    if (!p) {
      a && (t.enabled = !0), a = null;
      return;
    }
    if (!m && !a) return;
    const [y, x] = p.map(([v, w]) => ({ clientX: v * innerWidth, clientY: w * innerHeight }));
    if (m) {
      if (![y, x].every((v) => document.elementFromPoint(v.clientX, v.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const b = Iu(y, x);
    a && !m && l(a, b), a = b;
  }
  window.addEventListener("nurb-touch", c, r);
  function u(f) {
    if (!t.enabled || t.hasTouchPair()) return;
    const m = f.targetTouches;
    if (m.length !== 2) {
      s = null;
      return;
    }
    f.preventDefault(), n();
    const p = Iu(m[0], m[1]);
    s && f.type === "touchmove" && l(s, p), s = p;
  }
  function d(f) {
    if (f.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: m, clientY: p, scale: y } = f, x = { x: m, y: p, span: y };
    f.type === "gesturechange" && o && !s && l(o, x), o = f.type === "gestureend" ? null : x;
  }
  for (const f of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(f, u, r);
  for (const f of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(f, d, r);
  return () => i.abort();
}
class yk extends rg {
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
const Fu = 0.9, Ou = 2.4, xk = 1.6, bk = 1.5, Bu = 300, wk = 1e3, In = [], vk = [0, 0, 0, 0, 0, 0], vp = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let Ge = null, sl = -1 / 0, zu = 0, kp = -1 / 0;
const al = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return In.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, ll = () => performance.now() - kp < wk || !!document.querySelector("dialog[open], [aria-modal='true']");
function $u(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (kp = performance.now());
}
function Q6({ axes: e, buttons: t }, n = 1) {
  const i = t & ~zu;
  zu = t, e.some((s) => s) && (sl = performance.now());
  const r = al();
  if (!r || ll()) {
    Ge = null;
    return;
  }
  Ge = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** bk * n), steps: vp, at: performance.now() } : null, Ge && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function J6(e, t = 1) {
  sl = performance.now();
  const n = al();
  if (!n || ll()) return;
  const i = (s) => (Ge?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  Ge = { axes: vk, steps: r, at: performance.now() }, n.wake();
}
function kk(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  In.length || window.addEventListener("keydown", $u, !0), In.push(i);
  const s = (o) => {
    performance.now() - sl > Bu || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!Ge && !r) return !1;
      const o = performance.now();
      if (Ge && (o - Ge.at > Bu || ll()) && (Ge = null), !Ge || !t.enabled || al() !== i) {
        const y = !!r;
        return r = 0, y && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , f], steps: m } = Ge;
      Ge = { ...Ge, steps: vp };
      const p = t.domElement.clientHeight;
      return t.push(
        (l * Fu * a + m.right) * p,
        (u * Fu * a + m.sink) * p,
        -(f * Ou * a + m.twist),
        d * Ou * a + m.tip,
        Math.exp(c * xk * a + m.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), In.splice(In.indexOf(i), 1), !In.length && (window.removeEventListener("keydown", $u, !0), Ge = null);
    }
  };
}
const $t = 8;
function Mk(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (m) => Math.max($t, Math.min(m, n.width - $t - t.width)), a = e.top - s - $t, l = n.height - e.bottom - s - $t, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, f = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max($t, n.height - e.top + s) } : { top: Math.max($t, e.bottom + s) },
    maxWidth: n.width - 2 * $t,
    maxHeight: Math.max(0, Math.min(f, n.height - 2 * $t))
  };
}
function Mp(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  qe(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [f, m] = [d.maxWidth, d.maxHeight].map((x) => parseFloat(x) || 1 / 0), p = Mk(
        u,
        // offsetWidth, because a panel fading in is drawn a few pixels off its place.
        { width: c.offsetWidth, height: c.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
        { align: i, above: r, gap: s }
      ), y = (x) => x === void 0 ? "auto" : `${x}px`;
      Object.assign(c.style, {
        left: y(p.left),
        right: y(p.right),
        top: y(p.top),
        bottom: y(p.bottom),
        maxWidth: y(Math.min(f, p.maxWidth)),
        maxHeight: y(Math.min(m, p.maxHeight))
      });
    }, l = (c) => {
      e.current?.contains(c.target) || a();
    };
    return a(), window.addEventListener("resize", a), window.addEventListener("scroll", l, !0), () => {
      window.removeEventListener("resize", a), window.removeEventListener("scroll", l, !0);
    };
  }, [e, t, n, i, r, s, o]);
}
const Sk = oe.out;
function cl({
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
  filter: m
}) {
  const [p, y] = F(!1), [x, b] = F(""), v = I(null), w = I(null), T = I(null), A = at(), E = I(f);
  E.current = f, O(() => {
    E.current?.(p), p || b("");
  }, [p]);
  const N = x.trim().toLowerCase(), P = N ? t.filter((S) => typeof S.label == "string" && S.label.toLowerCase().includes(N)) : t;
  return Mp(w, T, p, { align: n, above: i, gap: r }), qe(() => {
    const S = w.current, M = p && m ? S?.querySelector("[aria-checked=true]") : null;
    S && M && M.offsetTop + 3 * M.offsetHeight > S.clientHeight && (S.scrollTop = M.offsetTop - (S.clientHeight - M.offsetHeight) / 2);
  }, [p]), O(() => {
    if (!p) return;
    const S = (V) => {
      const z = V.target;
      !v.current?.contains(z) && !w.current?.contains(z) && y(!1);
    }, M = (V) => {
      V.key === "Escape" && (y(!1), T.current?.focus());
    };
    return document.addEventListener("pointerdown", S), document.addEventListener("keydown", M), () => {
      document.removeEventListener("pointerdown", S), document.removeEventListener("keydown", M);
    };
  }, [p]), /* @__PURE__ */ k("div", { ref: v, className: K("relative", s), children: [
    /* @__PURE__ */ h(
      "button",
      {
        ref: T,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": A,
        disabled: u,
        onClick: (S) => {
          S.preventDefault(), S.stopPropagation(), y((M) => !M);
        },
        onKeyDown: (S) => {
          if ((S.key !== "Escape" || p) && S.stopPropagation(), S.key === "Escape" && y(!1), S.key === "Tab" && !S.shiftKey && p) {
            const M = ju(w.current)[0];
            if (!M) return;
            S.preventDefault(), M.focus({ preventScroll: !0 });
          }
        },
        className: K(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (a ? "rounded-full" : "size-5"),
          !a && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(p) : /* @__PURE__ */ h(ee, { name: "dots" })
      }
    ),
    Ap(
      /* @__PURE__ */ h(We, { children: p ? /* @__PURE__ */ k(
        Tp,
        {
          id: A,
          ref: w,
          onKeyDown: (S) => {
            const M = ju(w.current);
            if (S.key === "ArrowDown" || S.key === "ArrowUp") {
              S.preventDefault();
              const V = M.indexOf(document.activeElement);
              return M[(V + (S.key === "ArrowDown" ? 1 : -1) + M.length) % M.length]?.focus();
            }
            S.key === "Tab" && document.activeElement === (S.shiftKey ? M[0] : M[M.length - 1]) && (T.current?.focus({ preventScroll: !0 }), S.shiftKey ? S.preventDefault() : y(!1));
          },
          className: K(
            "fixed z-30 min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            m ? l || c ? null : "pb-1" : l || c ? "pt-1" : "py-1",
            o
          ),
          children: [
            m ? /* @__PURE__ */ k("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ h(ee, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ h(
                "input",
                {
                  ref: Tk,
                  value: x,
                  onChange: (S) => b(S.target.value),
                  onKeyDown: (S) => {
                    S.key === "Enter" && P[0] && (P[0].onSelect(), y(!1));
                  },
                  placeholder: m,
                  "aria-label": m,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            m && P.length === 0 ? /* @__PURE__ */ h("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ h(
              Us,
              {
                items: P,
                onPick: (S) => {
                  S.onSelect(), S.keepOpen || y(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ h(
              Us,
              {
                items: c,
                onPick: (S) => {
                  S.onSelect(), y(!1);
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
function Sp() {
  const [e, t] = F(null), [n, i] = F(), r = I(null), s = at();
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
  }, a = Ap(
    /* @__PURE__ */ h(We, { children: e ? /* @__PURE__ */ h(
      Tp,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ h(
          Us,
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
function Us({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ h(Y, { children: e.map((i, r) => /* @__PURE__ */ k(Js, { children: [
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
function Tp({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = Px();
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
      transition: { duration: X.tick, ease: Sk },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function Tk(e) {
  e?.focus({ preventScroll: !0 });
}
const ju = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function Ap(e) {
  return typeof document < "u" ? Vd(e, document.body) : e;
}
const Oe = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Cp = Object.keys(Oe);
function En(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = Oe[e].map((d, f) => d + a * n[f] + l * i[f]), u = Cp.filter((d) => Oe[d].some((f, m) => f && f === c[m])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const Ak = [
  En("Front", "rotateY(0deg)", Oe.Right, Oe.Top),
  En("Right", "rotateY(90deg)", Oe.Back, Oe.Top),
  En("Back", "rotateY(180deg)", Oe.Left, Oe.Top),
  En("Left", "rotateY(-90deg)", Oe.Front, Oe.Top),
  En("Top", "rotateX(90deg)", Oe.Right, Oe.Back),
  En("Bottom", "rotateX(-90deg)", Oe.Right, Oe.Front)
];
function Ck(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function Nk({ onSave: e, onClose: t }) {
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
            ref: Pk,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ h("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ k("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ h(we, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ h(we, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const Pk = (e) => e?.focus({ preventScroll: !0 });
function Ek({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = F(""), [c, u] = F(!1), d = n.find((f) => f.name === i);
  return /* @__PURE__ */ k(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (f) => f.stopPropagation(),
      onPointerUp: (f) => f.stopPropagation(),
      onPointerMove: (f) => f.stopPropagation(),
      children: [
        /* @__PURE__ */ h("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ h("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: Ak.map(({ name: f, rotation: m, cells: p }) => /* @__PURE__ */ h(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${m} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: p.map(({ label: y, direction: x, center: b }) => /* @__PURE__ */ h(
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
            cl,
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
                ...Cp.map((f, m) => ({ label: f, separated: m === 0 && (n.length > 0 || !!s), onSelect: () => t(Oe[f]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ h(Nk, { onSave: s, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const Dk = (e, t) => Math.min(e / 5, t / 110);
function Lk(e, t, n) {
  const i = e.diameter / 2, r = Dk(i, n);
  return [-1, 1].map((s) => {
    const o = new R().setComponent(e.axis, s), a = new he(
      new Im(i - r / 2, i + r / 2, 96),
      new ze({
        toneMapped: !1,
        color: 1517367,
        side: Lt,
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
const Rk = 5088255, Hs = () => Ht() ? 7189503 : 2847945, Gs = 9226495, Wu = 1.5, rn = Math.PI / 180, Vk = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function Ik({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new zi(t / 2, 24, 16);
  if (e === "cylinder") return new Fm(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new ot(c, u));
    return new Om(l, 40).rotateX(Math.PI / 2);
  }
  return new Dd(t, n, i);
}
function Np(e) {
  let t = [new R()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new R(...i), o)));
  return t;
}
function qs(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new fe(), r = new fe(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new ze({ color: Rk, opacity: n, ...s }), a = new Ut({ color: t ? Gs : Hs(), linewidth: Wu, ...s }), l = new Ut({ color: t ? Gs : Hs(), linewidth: Wu, ...s, opacity: 0.4 }), { motion: c } = e, u = new fe();
  if (c?.kind === "hinge") {
    const d = new Ir().setFromAxisAngle(new R(...Vk[c.axis]), c.angle * rn), f = new R(...c.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], m = new gn().makeRotationFromEuler(new rs(d.rotate[0] * rn, d.rotate[1] * rn, d.rotate[2] * rn, "XYZ")).multiply(new gn().makeRotationFromEuler(new rs(f[0] * rn, f[1] * rn, f[2] * rn))).setPosition(...d.at), p = Ik(d).applyMatrix4(m), y = new yn().fromEdgesGeometry(new ta(p, 25));
    for (const x of Np(d)) {
      const b = new he(p, o), v = new dt(y, a);
      if (b.position.copy(x), v.position.copy(x), b.renderOrder = 3, v.renderOrder = 4, r.add(b, v), c?.moves.includes(d.label)) {
        const w = new dt(y, l);
        w.position.copy(x), w.renderOrder = 4, u.add(w);
      }
    }
  }
  return i.add(r, u), i;
}
function Qr(e) {
  return e.updateWorldMatrix(!0, !0), new st().setFromObject(e.children[0]);
}
function Fk(e) {
  e.traverse((t) => {
    t instanceof dt && t.material.color.getHex() !== Gs && t.material.color.setHex(Hs());
  });
}
function Ok(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => Np(o).map((a) => a.add(new R(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new R()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const Bk = ["x", "y", "z"], zk = 0.25;
function Pp(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new R());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function $k(e, t) {
  const n = [], i = new Ld(), r = new R();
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
  return n.length ? new kn().setAttribute("position", new qt(new Float32Array(n), 3)) : null;
}
function jk(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Pp(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new R()).toArray(),
      at: l.getCenter(new R()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: Bk[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new fe().add(
    qs({ shapes: i, motion: null }, !1, zk),
    qs({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = $k(t, l);
    if (!u) continue;
    const d = new he(u, new ze({ color: 5088255, opacity: 0.45, side: Lt, ...a })), f = new dt(
      new yn().fromEdgesGeometry(new ta(u)),
      new Ut({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, f.renderOrder = 4;
    for (const m of [d, f]) m.position.setComponent(l.axis, c * l.travel);
    o.add(d, f);
  }
  return o;
}
const _u = 2.25;
class Wk {
  constructor() {
    this.mask = new Bm(1, 1, { samples: 4 }), this.flat = new ze({ color: 16777215 }), this.pieces = new os(), this.screen = new os(), this.eye = new zm(-1, 1, 1, -1, 0, 1), this.ink = new Rd({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new ot() }, color: { value: new bt() } },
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
    }), this.screen.add(new he(new to(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new ot());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(_u * t.getPixelRatio() / s.x, _u * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const o of i) {
      const a = new he(o.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(o.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const _k = 5857901, Uu = 0.03, Uk = 0.2, Ep = (e) => new Gm(e.map(([t, n]) => new ot(t, n)));
function Hu(e, t, [n, i, r, s]) {
  const o = new Um(Ep(e)), a = o.getAttribute("position"), l = [];
  for (let c = 0; c < a.count; c++)
    l.push((a.getX(c) - n) / r, 1 - (a.getY(c) - i) / s), a.setZ(c, t);
  return o.setAttribute("uv", new Hm(l, 2)), o;
}
function Hk(e, t) {
  const n = new fe();
  n.applyMatrix4(new gn().fromArray(e.matrix));
  const i = new Ti({ map: t, metalness: 0, roughness: 0.7 }), r = (s, o) => {
    const a = new he(s, o);
    a.castShadow = !0, n.add(a);
  };
  r(Hu(e.board, Uu, e.picture), i);
  for (const s of e.blocks) {
    const o = new _m(Ep(s.outline), { depth: s.high - s.low, bevelEnabled: !1 });
    o.translate(0, 0, s.low), r(o, new Ti({ color: s.side, metalness: 0, roughness: 0.6, side: Lt })), r(Hu(s.outline, s.high + Uu, e.picture), i);
  }
  return n;
}
function Gk(e, t, n) {
  const i = new fe(), r = new $m();
  for (const s of e.faces) {
    const o = r.load(t(s.picture_url), n);
    o.colorSpace = Ed, o.anisotropy = 8, i.add(Hk(s, o));
  }
  for (const s of e.cables) {
    const o = new jm(s.points.map((l) => new R(...l)), !1, "centripetal"), a = new he(new Wm(o, s.points.length * 10, s.r, 12), new Ti({ color: Ht() && il(new bt(s.color)) ? _k : s.color, metalness: 0, roughness: 0.5 }));
    a.castShadow = !0, i.add(a);
  }
  return i;
}
const Dp = (e) => {
  const t = e.userData.placed;
  return t?.length ? t.map((n) => ({ place: n.piece ?? "", name: n.name, corners: n.faces * 3 })) : [{ place: e.userData.piece ? String(e.userData.piece.index) : "", corners: 1 / 0 }];
}, qk = (e, t) => e.children.filter((n) => n.name !== "context" && !Yi(n.name) && Dp(n).some(({ place: i }) => t.case.includes(i) || t.held.includes(i))), Kk = 0.15, Yk = 0.75;
function Xk(e, t, n) {
  for (const i of e.children) {
    if (!i.isMesh) continue;
    const r = Dp(i), s = r.map(
      ({ place: l, name: c }) => Yi(i.name) ? "gone" : i.name === "context" ? t.beside.includes(c ?? "") ? "held" : "gone" : t.case.includes(l) ? "case" : t.held.includes(l) ? "held" : "gone"
    );
    if (i.visible = s.some((l) => l !== "gone"), !i.visible) continue;
    const o = s.every((l) => l === "case");
    if (!i.userData.closed) {
      const l = i.material, c = r.length > 1;
      i.userData.closed = { material: l, receiveShadow: i.receiveShadow, castShadow: i.castShadow, renderOrder: i.renderOrder, planes: l.clippingPlanes, split: c };
      const u = r.map(({ place: d }, f) => {
        const m = l.clone();
        return m.clippingPlanes = [...l.clippingPlanes ?? [], ...Zk(i, t.faces.find((p) => p.piece === d))], m.visible = s[f] !== "gone", s[f] !== "case" || (m.transparent = !0, m.depthWrite = !1, m.side = Lt), m;
      });
      if (c) {
        i.geometry.clearGroups();
        let d = 0;
        r.forEach(({ corners: f }, m) => {
          i.geometry.addGroup(d, f, m), d += f;
        });
      }
      i.material = c ? u : u[0];
      for (const d of i.children)
        d.material.transparent = o, d.material.clippingPlanes = u[s.indexOf("held")]?.clippingPlanes ?? l.clippingPlanes, d.renderOrder = o ? 6 : 0, d.material.needsUpdate = !0;
    }
    const a = [].concat(i.material);
    if (s.forEach((l, c) => {
      l === "case" && (a[c].opacity = 1 + (Kk - 1) * n);
    }), !!o) {
      i.receiveShadow = i.castShadow = !1, i.renderOrder = 5;
      for (const l of i.children) l.material.opacity = 1 + (Yk - 1) * n;
    }
  }
}
function Zk(e, t) {
  if (!t) return [];
  const n = t.matrix, i = new R(n[8], n[9], n[10]).negate();
  return e.updateWorldMatrix(!0, !1), [new na().setFromNormalAndCoplanarPoint(i, new R(n[12], n[13], n[14]).addScaledVector(i, Uk)).applyMatrix4(e.matrixWorld)];
}
function Qk(e) {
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
const Gu = 22;
function Jk(e, t, n, [i, r], s, o, a, l) {
  const c = (m) => {
    const p = t.localToWorld(new R(...m)).project(n);
    return [(p.x + 1) / 2 * i, (1 - p.y) / 2 * r, p.z];
  }, u = [], d = t && o ? [0, 1, 2, 3, 4, 5, 6, 7].map((m) => c([o[m & 1][0], o[m >> 1 & 1][1], o[m >> 2 & 1][2]])) : [], f = d.reduce((m, p) => m + p[0], 0) / (d.length || 1);
  e.forEach((m, p) => {
    const [y, x] = [a[p], l[p]];
    if (!y || !x) return;
    const [b, v] = t ? [c(m.from), c(m.to)] : [], w = !!b && !!v && b[2] <= 1 && v[2] <= 1;
    if (y.style.visibility = x.style.visibility = w ? "visible" : "hidden", !w) return;
    const T = y.querySelector("line");
    [["x1", b[0]], ["y1", b[1]], ["x2", v[0]], ["y2", v[1]]].forEach(([z, W]) => T.setAttribute(z, String(W))), y.querySelectorAll("circle").forEach((z, W) => {
      z.setAttribute("cx", String([b, v][W][0])), z.setAttribute("cy", String([b, v][W][1]));
    });
    const [A, E] = [x.offsetWidth, x.offsetHeight], N = (b[0] + v[0]) / 2, S = (Math.abs(N - f) < 12 ? u.some(([z]) => z < f) : N > f) ? Math.max(b[0], v[0]) + Gu : Math.min(b[0], v[0]) - Gu - A, M = Math.max(s.left + 8, Math.min(S, s.left + s.width - A - 8));
    let V = (b[1] + v[1]) / 2 - E / 2;
    for (const [z, W, se, B] of [...u].sort((J, H) => J[1] - H[1])) M < se + 8 && z < M + A + 8 && V < B + 8 && W < V + E + 8 && (V = B + 8);
    V = Math.max(s.top + 8, Math.min(V, s.top + s.height - E - 8)), u.push([M, V, M + A, V + E]), x.style.transform = `translate(${Math.round(M)}px, ${Math.round(V)}px)`;
  });
}
const e3 = 0.42, t3 = 1.75, n3 = new R(0.4, -0.9, 2.9).normalize();
class i3 {
  constructor(t) {
    this.scene = t, this.lamp = new qm(16777215, t3), this.ground = new he(
      new to(1, 1),
      new Km({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = e3, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = Ym, t.shadowMap.enabled = !0, t.shadowMap.type = Xm, t.shadowMap.autoUpdate = !1;
    const n = new Zm(t), i = new og();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new R()), r = n.getSize(new R()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(n3, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(Ht() ? 0 : 2046556), this.ground.material.opacity = Ht() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let Jr = null;
function r3() {
  const e = Jr;
  if (Jr = null, e && !e.getContext().isContextLost()) return e;
  e && Lp(e);
  const t = document.createElement("canvas");
  t.addEventListener("webglcontextrestored", (i) => {
    n.getContext().isContextLost() && i.stopImmediatePropagation();
  });
  const n = new Qm({ canvas: t, antialias: !0, stencil: !0 });
  return n;
}
function o3(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), Jr ? Lp(e) : Jr = e;
}
function Lp(e) {
  e.forceContextLoss(), e.dispose();
}
const qu = { x: new R(1, 0, 0), y: new R(0, 1, 0), z: new R(0, 0, 1) }, s3 = 0.07, a3 = 0.32, Ku = 2e-3;
function l3(e, t, n) {
  const i = new bt(e), r = il(i), s = new he(
    new to(1, 1),
    new Rd({
      side: Lt,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new bt(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: Jm,
      stencilFail: bo,
      stencilZFail: bo,
      stencilZPass: bo
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class c3 {
  constructor(t) {
    this.plane = t, this.group = new fe(), this.on = !1, this.away = new na(), this.caps = [], this.drawn = [], this.frame = new dt(new yn(), new Ut({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(js(o), [...n.get(js(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const d of F5(c, this.plane)) this.follow(d, c, r);
        this.follow(new he(c.geometry, new ze({ color: o, opacity: s3, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof dt);
        u && this.follow(new dt(u.geometry, new Ut({ color: u.material.color, linewidth: 1, opacity: a3, ...i })), c, 3);
      }
      const l = l3(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - Ku, Math.max(Ku, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(qu[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: f } of this.drawn) f.visible = d.visible;
    const l = n.getSize(new R()).length(), c = n.getCenter(new R());
    for (const d of this.caps)
      d.scale.set(l, l, 1), d.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, d.position), d.lookAt(d.position.clone().sub(this.plane.normal));
    const u = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new yn().setPositions(u.flatMap((d, f) => [...d.toArray(), ...u[(f + 1) % 4].toArray()]));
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
      const m = f.clone().project(t);
      return { x: (m.x + 1) / 2 * n, y: (1 - m.y) / 2 * i, z: m.z };
    }, o = this.corners(), a = o.map((f, m) => f.clone().lerp(o[(m + 1) % 4], 0.5)).map((f) => ({ p: f, at: s(f) })).filter(({ at: f }) => f.z <= 1).sort((f, m) => m.at.x - m.at.y / 2 - (f.at.x - f.at.y / 2))[0];
    if (!a) return null;
    const l = s(a.p.clone().addScaledVector(qu[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function u3({ ref: e, section: t, onSection: n, spot: i }) {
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
const Rp = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function d3(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * Rp(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function Vp(e, t, n) {
  const i = new R(...e.at), r = new R(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Rp(n))), target: t.localToWorld(i) };
}
const Ip = 1e6, Yu = 10, f3 = 42, h3 = 4e3, p3 = Math.PI / 12, m3 = [0.8, 0.83], Xu = 1.8, g3 = 2, Zu = 0.9, y3 = 320, ti = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Qi(e, t) {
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
const Qu = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Ju = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function x3(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), s = n.unschedule ?? ((m) => cancelAnimationFrame(m)), o = t ? Qu(t) : [], a = e ? Qu(e) : [];
  for (const m of o)
    m.material.transparent = !0, m.material.opacity = 0;
  for (const m of a)
    m.material.transparent = !0, m.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let u = 0, d = !0;
  const f = () => {
    if (u = 0, !d) return;
    const m = Math.min(1, (i() - l) / c);
    for (const p of o) p.material.opacity = p.opacity * m;
    for (const p of a) p.material.opacity = p.opacity * (1 - m);
    if (n.render(), m < 1) {
      u = r(f);
      return;
    }
    d = !1, Ju(o), n.onDone();
  };
  return u = r(f), () => {
    d && (d = !1, u && s(u), Ju(o));
  };
}
const b3 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), w3 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function ul(e, t, n) {
  if (!e.controls) return !1;
  const i = new R().fromArray(t.position), r = new R().fromArray(t.target);
  if (!fp(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new R()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), hp(e.camera, n);
}
function Fp(e, t) {
  return !e.controls || !fp(e.camera.position, e.controls.target, t) ? !1 : hp(e.camera, t);
}
function on(e, t) {
  e.plate && (e.scene.remove(e.plate), me(e.plate), e.plate = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? k3(e) : null, i = e.floorGrid && n === null ? t ?? M3(e) : null;
  e.plateSize = i, n !== null && (e.plate = o5(n, e.pitch), e.plate.position.z = e.part ? v3(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = r5(i, e.pitch), e.keptClear && e.plate.add(s5(e.keptClear)), e.scene.add(e.plate));
}
function v3(e) {
  const t = new st();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function k3(e) {
  const { min: t, max: n } = e.part ? new st().setFromObject(e.part) : Qr(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function M3(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new st().setFromObject(e.part) : Qr(e.sketch)).getSize(new R()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Yo(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && gp(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, ni(e), Ks(e);
}
function Xo(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Zr(e.part, e.previewing) : null;
  U5(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  ni(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = Zr(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    ln(e, l), n.onSection?.(l);
  }
  e.render();
}
function Dr(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (me(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = dl(e, i);
  o.length && e.trail.add(j5(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], u = (i.marks ?? []).filter((d) => d.kind === l).sort((d, f) => Math.abs(d.at - c) - Math.abs(f.at - c))[0];
    u && e.trail.add(rl(u.where, a === "catch" ? "warn" : "fail", s * 1.2, Ce));
  }
  e.render(!0);
}
function dl(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, q5(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function Op(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), dl(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const wn = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function ed(e, t) {
  !e.controls || !e.part || (e.leaving = wn(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...wn(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function td(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? wn(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? Vp(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new R(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), Gn(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const fl = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new fe();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add($5(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function Bp(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (me(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(fl(e, i));
      const n = t?.gap;
      n && e.ruler.add(W5([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Ce));
    }
    e.render(!0);
  }
}
function zp(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (me(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(fl(e, n));
    }
    e.render(!0);
  }
}
function an(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, me(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(fl(e, t, !0))), e.render(!0));
}
function nd(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, Bp(e, null), zp(e, null), an(e, null), Dr(e, void 0, !1);
}
const S3 = 1.1;
function Si(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new R(), added: 0 };
}
function Ks(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, Si(e), e.explode) {
    const t = Zr(e.part), n = t.getCenter(new R()).sub(e.box.getCenter(new R())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new ig()).radius / Math.sin(r) * S3, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function hl(e) {
  e.controls && (e.keptClear && e.plateSize ? d5(e.camera, e.controls, e.plateSize) : $p(e));
}
function $p(e) {
  e.controls && (e.part && v5(e.part) ? dp(e.camera, e.controls, e.part.children, e.box) : Ki(e.camera, e.controls, e.box));
}
function id(e, t) {
  if (!e.part) return;
  Si(e), e.explode && gp(e.part, 0), e.box = I5(e.part, !!e.keptClear), e.size = e.box.getSize(new R()).length(), e.quiet = !0, (e.framed ? Fp(e, e.box) : t && ul(e, t, e.box)) || hl(e), e.quiet = !1, e.framed = !0;
}
function rd(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Ki(e.camera, e.controls, new st(new R(-50, -50, 0), new R(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function T3(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), ni(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Qr(e.sketch), i = n.getCenter(new R());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Qr(e.sketch), e.size = e.box.getSize(new R()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? Fp(e, e.box) : t ? ul(e, t, e.box) : !1;
  o || Ki(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && Gn(e, r);
}
function Zo(e, t, n) {
  e.sketch = t ? qs(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), T3(e, n);
}
function fi(e, t) {
  e.change && (e.root.remove(e.change), me(e.change)), e.change = t && e.part ? jk(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Pp(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), ni(e));
}
function od(e, t) {
  const { part: n, controls: i } = e;
  if (!n || !i) return;
  yi(e), Lr(e);
  const r = !e.outside;
  e.outside ??= wn(e);
  const s = Gk(t, t.url, () => e.render());
  s.position.copy(n.position), e.root.add(s);
  const o = e.inside = { group: s, raf: 0 };
  e.marks.visible = !1;
  const a = performance.now(), l = () => {
    o.raf = 0;
    const d = !r || ti() ? 1 : Math.min(1, (performance.now() - a) / (X.settle * 1e3));
    Xk(n, t, Qi(d, oe.out)), e.render(), d < 1 && (o.raf = requestAnimationFrame(l));
  };
  if (l(), !r) return;
  const c = wn(e), u = new st(new R(...t.box[0]), new R(...t.box[1])).applyMatrix4(n.matrixWorld);
  i.stopMotion(), e.quiet = !0, dp(e.camera, i, qk(n, t), u, new R(...t.from), m3), e.quiet = !1, Gn(e, c);
}
function Lr(e) {
  e.inside && (e.inside.raf && cancelAnimationFrame(e.inside.raf), e.root.remove(e.inside.group), e.inside.group.traverse((t) => t.material?.map?.dispose()), me(e.inside.group), e.inside = null, e.part && Qk(e.part));
}
function A3(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function C3(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, A3(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, hl(e), e.quiet = !1), e.render();
  };
  if (i || ti()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (X.settle * 1e3));
    s(Qi(l, oe.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const sd = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function Gn(e, t, n) {
  const i = e.controls;
  if (!i || ti()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = sd(t.position, t.target), o = sd(r.position, r.target), a = fn.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (X.arrive * 1e3)), d = Qi(u, oe.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const f = s.turn + a * d, m = fn.lerp(s.tilt, o.tilt, d), p = new R(Math.cos(f) * Math.cos(m), Math.sin(f) * Math.cos(m), Math.sin(m));
      e.camera.position.copy(i.target).addScaledVector(p, fn.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function Qo(e, t, n, i) {
  if (i || ti()) {
    if (!t) return;
    e.root.remove(t), me(t);
    return;
  }
  const r = t ?? new fe();
  e.fading = {
    group: r,
    cancel: x3(t, n, {
      seconds: X.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), me(r), e.render();
      }
    })
  };
}
function yi(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), me(t.group));
}
function N3(e) {
  const t = e.controls;
  if (!t || ti()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new R(0, 0, 1), s = performance.now(), o = X.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, p3 * Qi(l, oe.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Ys(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), me(e.purge), e.purge = null);
}
function P3(e) {
  if (!e.plate || !e.plateSize || ti()) return !1;
  const [t, n] = e.plateSize, i = a5(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * Qi(a / Xu, oe.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Xu - g3;
    if (r.opacity = c <= 0 ? Zu : Zu * (1 - Math.min(1, c / X.settle)), e.render(), c < X.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    Ys(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function ad(e, t, n) {
  !t || n.current || (n.current = P3(e));
}
function E3(e, t, n, i) {
  return (e.localToWorld(new R().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function ln(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Zi(e.part)));
    const n = Zr(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: E3(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(Ip);
  e.render();
}
function Jo(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (me(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...Lk(r, e.plane, e.size));
    }
    e.render();
  }
}
function hi(e, t, n, i) {
  for (const o of e.marks.children) me(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = O5(o.face, o.severity, e.plane, Ce);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = n5, c.add(B5(o.face, e.plane, Ce))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = rl(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Ce
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = z5(o.line, o.at, s, e.plane, Ce);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function ld(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function es(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function ni(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) Yi(n.name) && (n.visible = t);
}
function ts(e, t, n) {
  C5(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, ni(e);
}
function D3(e) {
  const t = new st();
  for (const n of e.children) {
    if (!n.isMesh || Ke(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const L3 = 10;
function Bi(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function R3(e, t, n, i, r, s) {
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
  const m = c[o] - l[o];
  let p = f.b.x - f.a.x, y = f.b.y - f.a.y;
  const x = Math.hypot(p, y);
  if (!m || x < 1) return null;
  p /= x, y /= x, (p < -0.2 || Math.abs(p) <= 0.2 && y > 0) && (p = -p, y = -y);
  const b = f.ends[0].map((V, z) => (V + f.ends[1][z]) / 2), v = (V) => {
    const z = [...b];
    z[V] += Math.sign(b[V] - (l[V] + c[V]) / 2) * m * 0.1;
    const W = u(z);
    return { k: V, away: Math.hypot(W.x - f.mid.x, W.y - f.mid.y), right: W.x - f.mid.x };
  }, T = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(v).sort((V, z) => z.right - V.right)[0], A = Math.sign(b[T.k] - (l[T.k] + c[T.k]) / 2) * m * 0.1 * V3 / Math.max(T.away, 0.5), E = f.ends.map((V) => V.map((z, W) => W === T.k ? z + A : z)), N = [f.ends[0], E[0], E[1], f.ends[1]].map(u).map((V) => [V.x, V.y]);
  let P = f.mid.x - d.x, S = f.mid.y - d.y;
  const M = Math.hypot(P, S) || 1;
  return P /= M, S /= M, {
    edge: [f.mid.x, f.mid.y],
    out: [P, S],
    dir: [p, y],
    pxPerMm: x / m,
    line: N
  };
}
const V3 = 40, pr = 14, jp = 800;
function cd(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new R();
  for (const p of mp(e.part, t)) {
    const y = p.geometry.getAttribute("position");
    for (let x = 0; x < y.count; x += Math.ceil(y.count / jp))
      p.localToWorld(a.fromBufferAttribute(y, x)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (p, y, x) => Math.max(y, Math.min(p, x)), u = l.left + l.width - n.offsetWidth, d = r + pr <= u ? r + pr : i - pr - n.offsetWidth >= l.left ? i - pr - n.offsetWidth : u, f = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const m = Bi(e.covers, c(d, l.left, u), f, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(m[0])}px, ${Math.round(m[1])}px)`;
}
function I3(e) {
  const t = new st();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function F3(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = Bi(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const O3 = 4;
function B3(e, t, n, i) {
  const r = [], s = new R(), o = Math.ceil(t.reduce((d, f) => d + f.geometry.getAttribute("position").count, 0) / jp);
  for (const d of t) {
    const f = d.geometry.getAttribute("position");
    for (let m = 0; m < f.count; m += o)
      d.localToWorld(s.fromBufferAttribute(f, m)).project(e.camera), r.push(new ot((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new ng().setFromPoints(r).getCenter(new ot()), l = new ot(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + O3));
}
function z3(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? Op(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, f = u[d];
    for (const M of [l.handle, l.tag]) M && (M.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: m, top: p, width: y, height: x } = e.free, b = (M, V, z, W) => Bi(e.covers, Math.max(m, Math.min(M, m + y - z)), Math.max(p, Math.min(V, p + x - W)), z, W), v = l.handle.offsetWidth, w = l.handle.firstElementChild?.offsetWidth ?? v, T = B3(e, dl(e, c).meshes, f, w);
    let [A, E] = b(T.x - v / 2, T.y - v / 2, v, v);
    r && Math.hypot(A + v / 2 - r[0], E + v / 2 - r[1]) < v / 2 + 12 && (A = r[0] - v - 14);
    for (let M = 0; M < 6 && s.some(([V, z]) => Math.hypot(V - A, z - E) < v); M++) A += 12;
    s.push([A, E]);
    const N = u[Math.max(0, d - 1)], P = u[Math.min(u.length - 1, d + 1)], S = Math.atan2(P.y - N.y, P.x - N.x);
    if (l.handle.style.transform = `translate(${A}px, ${E}px) rotate(${Math.abs(S) > Math.PI / 2 ? S + Math.PI : S}rad)`, l.tag) {
      const M = E - l.tag.offsetHeight - 8, V = b(A + v / 2 - l.tag.offsetWidth / 2, M < p ? E + v + 8 : M, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(V[0])}px, ${Math.round(V[1])}px)`;
    }
  }
}
const ns = ({ scenery: e = !0, explode: t }) => e && !t;
function eM(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: f, explode: m, className: p } = e, y = ns(e), [x, b] = F(!1), v = x || !!e.gridfinity, w = I(null), T = I(null), A = I(null), E = I(null), N = I(null), P = I(null), S = I(e);
  S.current = e;
  const M = I(!1), V = I([]), z = I([]), W = I(/* @__PURE__ */ new WeakSet()), se = I([]), B = I(null), J = I(null), H = I(null), U = I([]), [G, ye] = F(null), Ne = I([]), _e = I([]), It = I([]), Sn = ht(() => Ok(e.sketch), [e.sketch?.id]), vt = I(Sn);
  vt.current = Sn;
  const kt = e.anchors ?? [], Mt = e.sizes ?? [];
  O(() => {
    for (const { current: g } of e.covers ?? [])
      !g || W.current.has(g) || !A.current?.watch || (W.current.add(g), A.current.watch(g));
  });
  const Yt = [...kt.map((g) => `${g.key}@${g.point.join(",")}`), ...Mt.map((g) => `${g.key}@${g.axis}`)].join("|");
  qe(() => {
    e.anchors?.length && A.current?.place();
  }, [e.anchors]), O(() => {
    A.current?.render();
  }, [Yt]), O(() => {
    const g = T.current;
    if (!g) return;
    const D = new os();
    D.background = new bt(Fi().stage);
    const L = new eg(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const _ = new fe(), Z = new fe(), [j, Q, ne, ae] = [new fe(), new fe(), new fe(), new fe()];
    _.add(Z, j, Q, ne, ae), D.add(_);
    const le = new na(new R(0, 0, -1), Ip), Le = new c3(le);
    D.add(Le.group);
    const ce = new i3(D), C = {
      renderer: null,
      scene: D,
      camera: L,
      controls: null,
      plane: le,
      studio: ce,
      cut: Le,
      shade: !0,
      root: _,
      rims: new fe(),
      marks: Z,
      ruler: j,
      picks: Q,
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
      plateSize: null,
      pitch: Yu,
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
      box: new st(),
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
      C.renderer = r3();
    } catch {
      g.setAttribute("data-nogl", "");
    }
    const Ue = C.renderer?.domElement ?? null;
    let Ot, Bt;
    const ai = () => {
      ce.furnish(C.renderer), C.render();
    };
    if (C.renderer && Ue) {
      C.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), C.renderer.localClippingEnabled = !0, Ue.className = "block h-full w-full";
      const { renderer: ue } = C;
      ce.furnish(ue), Ue.addEventListener("webglcontextrestored", ai), g.appendChild(Ue), C.controls = new yk(L, Ue), Ot = gk(Ue, C.controls, () => {
        E.current = N.current = null;
      }), Bt = kk(g, C.controls, { wake: () => C.render(!0), whole: pm });
    }
    const Ae = () => {
      if (C.raf = 0, !C.renderer || !C.controls) return;
      const ue = Bt.push(), de = C.controls.update() || ue;
      de || C.controls.stopMotion(), C.shade && (C.shade = !1, ce.cast(C.renderer, I3(C))), C.renderer.render(D, L);
      const Ve = S.current.piece;
      Ve && C.part && C.loaded === C.generation && (C.outline ??= new Wk(), C.outline.draw(C.renderer, L, mp(C.part, Ve.index), Ht() ? 15593974 : 1185825)), w.current && Ck(w.current, L), C.place(), de && C.render(!0);
    };
    C.place = () => {
      const ue = g.getBoundingClientRect();
      C.covers = (S.current.covers ?? []).flatMap(({ current: He }) => {
        const Ee = He?.getBoundingClientRect();
        return Ee?.width ? [[Ee.left - ue.left, Ee.top - ue.top, Ee.bottom - ue.top]] : [];
      });
      const de = C.part?.children.find((He) => He.isMesh && !Ke(He.name));
      let Ve = null;
      for (const [He, Ee] of (S.current.anchors ?? []).entries()) {
        const te = V.current[He];
        if (!te) continue;
        const Ie = Ee.asShown ? C.part : de, xe = Ie ? Ie.localToWorld(new R(...Ee.point)).project(L) : null;
        if (!xe || xe.z > 1 || !Ee.asShown && (C.explode || C.previewing) || C.loaded !== C.generation) {
          te.style.visibility = "hidden";
          continue;
        }
        const it = (xe.x + 1) / 2 * C.lastW, rt = C.free.left + C.free.width, De = it > rt - y3;
        te.toggleAttribute("data-flip", De), te.style.visibility = "visible";
        const Fe = (1 - xe.y) / 2 * C.lastH;
        if (Ee.asShown && (Ve = [it, Fe]), Ee.keepVisible) {
          const zt = it - (De ? te.offsetWidth : 0), Jt = Math.max(C.free.left + 10, Math.min(zt, rt - te.offsetWidth - 10)), An = C.free.top + C.free.height, Cn = Fe + te.offsetHeight + 24 < An, ir = zt === Jt ? 0 : Cn ? 20 : -te.offsetHeight - 10, rr = Math.max(C.free.top + 12, Math.min(Fe + ir, An - te.offsetHeight - 10));
          te.style.setProperty("--pin-x", `${zt - Jt}px`), te.style.setProperty("--pin-y", `${Fe - rr}px`), te.style.transform = `translate(${Jt}px, ${rr}px)`;
        } else
          te.style.transform = `translate(${it}px, ${Fe}px)${De ? " translateX(-100%)" : ""}`;
      }
      for (const [He, Ee] of (S.current.sizes ?? []).entries()) {
        const te = z.current[He], Ie = se.current[He];
        if (Ie && (Ie.style.visibility = "hidden"), !te) continue;
        const xe = !de || !C.localBox || C.explode ? null : R3(de, C.changeBox ?? C.localBox, Ee.axis, L, C.lastW, C.lastH);
        if (!xe || xe.edge[0] < 0 || xe.edge[0] > C.lastW || xe.edge[1] < 0 || xe.edge[1] > C.lastH) {
          te.style.visibility = "hidden";
          continue;
        }
        te.style.visibility = "visible", te.dataset.dx = String(xe.dir[0]), te.dataset.dy = String(xe.dir[1]), te.dataset.pxMm = String(xe.pxPerMm);
        const [it, rt] = xe.out, De = te.offsetWidth / 2, Fe = te.offsetHeight / 2;
        if (Ee.line && Ie) {
          const [gm, Nn, Pn, ym] = xe.line, [xm, bm, wm] = Ie.querySelectorAll("line");
          for (const [en, ui, Dl] of [[xm, gm, Nn], [bm, Nn, Pn], [wm, Pn, ym]])
            en.setAttribute("x1", String(ui[0])), en.setAttribute("y1", String(ui[1])), en.setAttribute("x2", String(Dl[0])), en.setAttribute("y2", String(Dl[1]));
          Ie.querySelectorAll("circle").forEach((en, ui) => {
            en.setAttribute("cx", String([Nn, Pn][ui][0])), en.setAttribute("cy", String([Nn, Pn][ui][1]));
          }), Ie.style.visibility = "visible";
          const { left: Nl, top: Pl, width: vm, height: km } = C.free, El = Bi(C.covers, Math.max(Nl + 4, Math.min((Nn[0] + Pn[0]) / 2 - De, Nl + vm - 2 * De - 4)), Math.max(Pl + 4, Math.min((Nn[1] + Pn[1]) / 2 - Fe, Pl + km - 2 * Fe - 4)), 2 * De, 2 * Fe);
          te.style.transform = `translate(${El[0]}px, ${El[1]}px)`;
          continue;
        }
        const zt = L3 + Math.min(it ? De / Math.abs(it) : 1 / 0, rt ? Fe / Math.abs(rt) : 1 / 0), Jt = xe.edge[0] + it * zt - De, An = xe.edge[1] + rt * zt - Fe, { left: Cn, top: ir, width: rr, height: mm } = C.free, Cl = Bi(C.covers, Math.max(Cn + 4, Math.min(Jt, Cn + rr - 2 * De - 4)), Math.max(ir + 4, Math.min(An, ir + mm - 2 * Fe - 4)), 2 * De, 2 * Fe);
        te.style.transform = `translate(${Cl[0]}px, ${Cl[1]}px)`;
      }
      Jk(S.current.rulers ?? [], C.inside ? C.part : null, L, [C.lastW, C.lastH], C.free, typeof S.current.inside == "object" ? S.current.inside?.box ?? null : null, _e.current, It.current), cd(C, S.current.piece?.index, J.current), F3(C, H.current), z3(C, S.current.playback, U.current, H.current, Ve);
      const Pe = [];
      for (const [He, Ee] of vt.current.entries()) {
        const te = Ne.current[He];
        if (!te) continue;
        const Ie = C.sketch?.visible ? C.sketch.localToWorld(Ee.point.clone()).project(L) : null, [xe, it] = [te.offsetWidth, te.offsetHeight], rt = Ie ? (Ie.x + 1) / 2 * C.lastW - xe / 2 : 0, De = Ie ? (1 - Ie.y) / 2 * C.lastH - it / 2 : 0, Fe = !!Ie && Ie.z <= 1 && Pe.every(([zt, Jt, An, Cn]) => rt > An || rt + xe < zt || De > Cn || De + it < Jt);
        te.style.visibility = Fe ? "visible" : "hidden", Fe && (te.style.transform = `translate(${rt}px, ${De}px)`, Pe.push([rt - 4, De - 4, rt + xe + 4, De + it + 4]));
      }
    }, C.render = (ue) => {
      ue || (C.shade = !0), !(!C.renderer || C.raf) && (C.raf = requestAnimationFrame(Ae));
    };
    const li = (ue, de) => {
      const Ve = Math.floor(ue), Pe = Math.floor(de);
      !Ve || !Pe || Ve === C.lastW && Pe === C.lastH || (C.lastW = Ve, C.lastH = Pe, C.renderer?.setSize(Ve, Pe, !1), ci(!0));
    }, ci = (ue) => {
      const de = S.current.free?.current?.getBoundingClientRect(), Ve = g.getBoundingClientRect(), Pe = de?.width && de.height ? { left: de.left - Ve.left, top: de.top - Ve.top, width: de.width, height: de.height } : { left: 0, top: 0, width: C.lastW, height: C.lastH }, He = (S.current.covers ?? []).flatMap(({ current: Ee }) => {
        const te = Ee?.getBoundingClientRect();
        return te?.width && te.height > Pe.height * (C.beside ? 0.28 : 0.34) ? [te.left - Ve.left - 16 - Pe.left] : [];
      });
      C.beside = He.length > 0, de && (Pe.width = Math.max(Pe.width / 2, Math.min(Pe.width, ...He))), de && (g.style.setProperty("--free-left", `${Pe.left}px`), g.style.setProperty("--free-bottom", `${C.lastH - Pe.top - Pe.height}px`)), C3(C, Pe, !!S.current.camera || C.touched || !!C.nudgeRaf || !!C.before, ue || !C.free.width);
    }, Zt = new ResizeObserver((ue) => {
      const de = ue[ue.length - 1].contentRect;
      li(de.width, de.height);
    });
    Zt.observe(g), li(g.clientWidth, g.clientHeight);
    const Re = S.current.free?.current, Qt = Re ? new ResizeObserver(() => {
      g.clientWidth === C.lastW && g.clientHeight === C.lastH && ci(!1);
    }) : null;
    Re && Qt?.observe(Re), C.watch = (ue) => Qt?.observe(ue);
    const kl = C.report = () => {
      C.camTimer = null, C.controls && S.current.onCamera?.({
        position: C.camera.position.toArray(),
        target: C.controls.target.toArray()
      });
    }, go = () => {
      C.before && (C.before = null, S.current.onTurned?.());
    }, Ml = () => {
      C.render(!0), !(C.quiet || !C.part && !C.sketch) && (C.touched = !0, ye(null), go(), C.camTimer && clearTimeout(C.camTimer), C.camTimer = setTimeout(kl, 250));
    };
    C.controls?.addEventListener("change", Ml);
    function pm(ue) {
      if (!C.controls || !(C.part || C.sketch)) return;
      const de = wn(C), Ve = de.position.clone().sub(de.target);
      C.controls.stopMotion(), C.quiet = !0, Si(C), ue && !C.keptClear ? Ki(C.camera, C.controls, C.box, Ve) : hl(C), Ks(C), C.quiet = !1, C.touched = !0, ye(null), go(), Gn(C, de, C.report);
    }
    const Sl = () => {
      C.hand = !0, C.nudgeRaf && (cancelAnimationFrame(C.nudgeRaf), C.nudgeRaf = 0, C.quiet = !1, go());
    }, Tl = () => {
      C.hand = !!C.controls?.hasPointer() || !!Bt?.holds();
    };
    C.controls?.addEventListener("start", Sl), C.controls?.addEventListener("end", Tl);
    const Al = new MutationObserver(() => {
      D.background = new bt(Fi().stage), C.plate && on(C, C.plateSize), C.sketch && Fk(C.sketch), Dr(C, C.previewing || S.current.trail ? S.current.playback : void 0, S.current.trail), ce.tint(), C.render();
    });
    return Al.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Al.disconnect(), Zt.disconnect(), Qt?.disconnect(), C.freeRaf && cancelAnimationFrame(C.freeRaf), C.outline?.dispose(), C.raf && cancelAnimationFrame(C.raf), C.nudgeRaf && cancelAnimationFrame(C.nudgeRaf), C.camTimer && (clearTimeout(C.camTimer), kl()), C.generation++, C.targetGeneration++;
      for (const ue of [C.rims, C.ruler, C.picks, C.hover, C.trail]) me(ue);
      C.controls?.removeEventListener("change", Ml), C.controls?.removeEventListener("start", Sl), C.controls?.removeEventListener("end", Tl), Ot?.(), Bt?.leave(), C.controls?.dispose(), Le.dispose(), ce.dispose(), Ys(C);
      for (const ue of Z.children) me(ue);
      yi(C), Lr(C), C.part && me(C.part), C.sketch && me(C.sketch), C.change && me(C.change), C.ghost && (C.ghost.geometry.dispose(), C.ghost.material.dispose()), C.plate && me(C.plate), Ue?.removeEventListener("webglcontextrestored", ai), C.renderer && o3(C.renderer), delete g.__nurbViewer, A.current = null;
    };
  }, []), O(() => {
    const g = A.current;
    if (!g || !g.controls) return;
    const D = ++g.generation;
    yi(g);
    const L = () => {
      g.part && (g.root.remove(g.part), g.ghost && g.part.remove(g.ghost), me(g.part), g.part = null, g.localBox = null);
    };
    if (!t && !e.comparison) {
      nd(g), L(), fi(g, null), Ft(g, null), g.pieces = 0, S.current.onPieces?.([]), on(g, S.current.bed), rd(g), g.cut.detach(), hi(g, [], null, null), ln(g, S.current.section);
      return;
    }
    const _ = new Ll();
    (e.comparison ? _.parseAsync(Uint8Array.from(atob(e.comparison.glb), (j) => j.charCodeAt(0)).buffer, "") : _.loadAsync(t)).then((j) => {
      if (D !== g.generation) {
        me(j.scene);
        return;
      }
      const Q = w5(j.scene, g.plane, Ce);
      if (g.loaded = D, g.loadedUrl = t ?? void 0, !Q.children.length) {
        L(), me(Q), g.cut.detach(), hi(g, [], null, null), ln(g, S.current.section);
        return;
      }
      nd(g);
      const ne = g.part;
      ne && g.ghost && ne.remove(g.ghost), g.ghost && Q.add(g.ghost), es(Q, ns(S.current)), S.current.comparison && ld(Q, S.current.comparison.layer), g.hardware = S.current.hardware ?? !0, S.current.seeThrough && Uo(Q, !0), g.root.add(Q, g.rims), g.part = Q, g.localBox = D3(Q), fi(g, null), Ft(g, null);
      const ae = A5(Q);
      g.pieces = ae.length, ts(g, Q, S.current.hiddenPieces ?? []), id(g, S.current.camera), Yo(g, S.current.explode ?? 0, S.current.up), g.posed = "", Xo(g, S.current.playback, { ...S.current, section: null }), Dr(g, S.current.playback, S.current.trail), S.current.onPieces?.(ae), on(g, S.current.bed), ad(g, S.current.purge, M), P.current = S.current.camera ?? null, fi(g, S.current.change), g.cut.detach(), ln(g, S.current.section), Jo(g, S.current), hi(g, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges);
      const le = g.sketch;
      Zo(g, S.current.sketch, null);
      const Le = ne && le ? new fe().add(ne, le) : ne ?? le;
      Le && (g.root.add(Le), Qo(g, Le, Q, !!S.current.instantSwap));
      const { inside: ce } = S.current;
      ce && ce !== "soon" ? od(g, ce) : Lr(g), S.current.follow && (ed(g, !0), td(g, S.current.follow, S.current.onTurned)), g.render();
    }).catch((j) => {
      if (D !== g.generation) return;
      fi(g, S.current.change), S.current.comparison?.failed();
      const Q = g.sketch;
      Zo(g, S.current.sketch, null), Qo(g, Q, g.sketch, !0), g.render(), console.warn(`ViewerIsland: could not load ${t}`, j);
    });
  }, [t, e.comparison?.glb]), O(() => {
    const g = A.current;
    !g || !e.comparison || (ld(g.part, e.comparison.layer), g.render());
  }, [e.comparison?.layer]), O(() => {
    const g = A.current;
    if (!g) return;
    const { sketch: D } = S.current;
    if (t && g.loaded !== g.generation || !D && !g.sketch) return;
    yi(g);
    const L = g.sketch;
    Zo(g, D, S.current.camera), g.part || on(g, S.current.bed), Qo(g, L, g.sketch, !1), g.render();
  }, [e.sketch?.id]);
  const Ji = JSON.stringify(e.change ?? null);
  O(() => {
    const g = A.current;
    !g || t && g.loaded !== g.generation || !e.change && !g.change || (fi(g, e.change), g.render());
  }, [Ji]);
  const ii = (i ?? [0, 0, 0]).join(",");
  O(() => {
    const g = A.current;
    if (!g || !g.controls) return;
    const D = ++g.targetGeneration;
    if (g.ghost && (g.ghost.parent?.remove(g.ghost), g.ghost.geometry.dispose(), g.ghost.material.dispose(), g.ghost = null), !n) {
      g.render();
      return;
    }
    new Ll().loadAsync(n).then((L) => {
      if (D !== g.targetGeneration) {
        me(L.scene);
        return;
      }
      const _ = w3(L.scene);
      if (!_) return;
      _.attributes.normal || _.computeVertexNormals();
      const Z = new he(
        _,
        new Ti({
          color: Ce.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Lt,
          clippingPlanes: [g.plane]
        })
      );
      Z.name = "target";
      const j = ii.split(",").map(Number);
      Z.position.set(j[0], j[1], j[2]), g.ghost = Z, g.part?.add(Z), g.render();
    }).catch(() => {
    });
  }, [n, ii]), qe(() => {
    const g = A.current;
    g && Jo(g, S.current);
  }, [t, e.holes, e.activeSize]), qe(() => {
    E.current = N.current = null, T.current && (T.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Tn = e.follow?.id;
  qe(() => {
    const g = A.current;
    g && ed(g, !!Tn);
  }, [Tn]);
  const nt = I(e.posedBy);
  qe(() => {
    const g = A.current;
    if (!g) return;
    const D = g.loadedUrl === t ? e.playback : void 0, L = nt.current !== e.posedBy;
    L && !nt.current && (g.recut = g.cut.keep()), L && !e.posedBy && (g.recut?.(), g.recut = null), nt.current = e.posedBy, Xo(g, D, L ? { ...S.current, section: null } : S.current), Dr(g, D, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), qe(() => {
    const g = A.current;
    g && Bp(g, e.measurement);
  }, [e.measurement]), qe(() => {
    const g = A.current;
    g && zp(g, e.selected);
  }, [e.selected]), O(() => {
    const g = A.current;
    g && !e.measuring && an(g, null);
  }, [e.measuring]), O(() => {
    const g = A.current;
    !g || g.loaded !== g.generation || hi(g, r ?? [], s, o);
  }, [r, s, o]), O(() => {
    const g = A.current;
    g && (es(g.part, y), g.render());
  }, [y]), O(() => A.current?.render(!0), [e.motionHandles]), O(() => {
    const g = A.current;
    g && (g.hardware = e.hardware ?? !0, ni(g), g.render());
  }, [e.hardware]), O(() => {
    const g = A.current;
    g && (g.floorGrid = e.floorGrid ?? !0, g.openFloor = !!e.openFloor, g.keptClear = e.keptClear, g.floorGrid || Ys(g), on(g, a), rd(g), g.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear)]);
  const ri = !!e.seeThrough;
  O(() => {
    const g = A.current;
    g?.part && (yi(g), Uo(g.part, ri), g.render());
  }, [ri]);
  const er = typeof e.inside == "string" ? e.inside : e.inside?.id;
  O(() => {
    const g = A.current;
    if (!g || t && g.loaded !== g.generation) return;
    const { inside: D } = S.current;
    if (D && D !== "soon") return od(g, D);
    if (!(!g.controls || !g.inside && !g.outside)) {
      if (Lr(g), g.part && (Uo(g.part, !!S.current.seeThrough), ts(g, g.part, S.current.hiddenPieces ?? []), es(g.part, ns(S.current))), g.outside && !D) {
        const L = wn(g);
        g.quiet = !0, g.camera.position.copy(g.outside.position), g.controls.target.copy(g.outside.target), g.controls.update(), g.quiet = !1, g.outside = null, Gn(g, L);
      }
      g.render();
    }
  }, [er]);
  const tr = I(d);
  O(() => {
    const g = A.current, D = tr.current;
    tr.current = d, !(!g || d === void 0 || d === D || g.before) && N3(g);
  }, [d]), O(() => {
    const g = A.current;
    g && ad(g, f, M);
  }, [f, a?.[0], a?.[1]]), O(() => {
    let g = null;
    const D = () => {
      b(!0), g && clearTimeout(g), g = setTimeout(() => b(!1), h3);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), g && clearTimeout(g);
    };
  }, []), O(() => {
    const g = A.current;
    g && (g.pitch = v ? f3 : Yu, on(g, S.current.bed), g.render());
  }, [v]);
  const oi = (l ?? [0, 0, 1]).join(",");
  O(() => {
    const g = A.current;
    if (!g) return;
    const D = new R(...oi.split(",").map(Number)).normalize();
    g.root.quaternion.setFromUnitVectors(D, new R(0, 0, 1)), g.root.updateMatrixWorld(!0), g.part && (id(g, S.current.camera), Yo(g, g.explode, S.current.up), on(g, S.current.bed), ln(g, S.current.section), Jo(g, S.current), hi(g, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges)), g.render();
  }, [oi]), O(() => {
    const g = A.current;
    if (g) {
      g.measured.length && g.explode !== (m ?? 0) && S.current.onMeasure?.(null), Yo(g, m ?? 0, S.current.up), !m && g.loadedUrl === t && Xo(g, S.current.playback, { ...S.current, section: null });
      for (const D of g.picks.children) D.matrixWorldNeedsUpdate = !0;
    }
  }, [m]), O(() => {
    const g = A.current;
    g && ln(g, c);
  }, [c]);
  const Xt = (e.hiddenPieces ?? []).join(",");
  O(() => {
    const g = A.current;
    g?.part && (ts(g, g.part, S.current.hiddenPieces ?? []), ln(g, S.current.section));
  }, [Xt]), O(() => {
    const g = A.current;
    g && td(g, S.current.follow, S.current.onTurned);
  }, [Tn]), qe(() => {
    const g = A.current;
    g && (cd(g, e.piece?.index, J.current), g.render());
  }, [e.piece]);
  const yl = !!e.onPick || !!e.measuring;
  O(() => {
    const g = A.current;
    g && yl && Ft(g, null);
  }, [yl]), O(() => {
    const g = A.current;
    if (!g || !(g.part || g.sketch) || !u || b3(u, P.current) || (P.current = u, g.before)) return;
    g.nudgeRaf && cancelAnimationFrame(g.nudgeRaf), g.nudgeRaf = 0, g.quiet = !0;
    const D = ul(g, u, g.box);
    g.quiet = !1, D && g.render();
  }, [u]);
  function dm(g) {
    const D = A.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), Si(D), g === "home")
        $p(D);
      else {
        const L = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(g), g[0] === 0 && g[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(L).add(D.controls.target), D.controls.update();
      }
      Ks(D);
    }
  }
  function fm(g) {
    const D = A.current;
    if (!D?.controls || !D.part) return;
    const L = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), Si(D);
    const { position: _, target: Z } = Vp(g, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(_), D.controls.target.copy(Z), D.controls.update(), D.quiet = !1, D.touched = !0, D.before && (D.before = null, S.current.onTurned?.()), Gn(D, L, () => {
      ye(g.name), D.report();
    }), D.render(!0);
  }
  function xl() {
    const g = A.current;
    g?.before && (g.nudgeRaf && cancelAnimationFrame(g.nudgeRaf), g.nudgeRaf = 0, g.quiet = !1, g.before = null, S.current.onTurned?.());
  }
  const si = (g, D) => {
    const L = T.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const _ = new tg();
    return _.setFromCamera(
      new ot((g.clientX - L.left) / L.width * 2 - 1, -((g.clientY - L.top) / L.height) * 2 + 1),
      D.camera
    ), _;
  };
  function nr(g, D, L, _ = !1, Z = L) {
    const j = (g.part?.children ?? []).filter((C) => C.isMesh && C.visible), Q = (C) => !g.cut.on || g.plane.distanceToPoint(C.point) >= 0, ne = D.intersectObjects(j.filter((C) => !Ke(C.name)), !1).find(Q), ae = Z ? D.intersectObjects(j.filter((C) => C.name === "context"), !1).find(Q) : void 0, le = ae && (!ne || ae.distance < ne.distance) ? ae : ne, Le = (C) => 2 * Math.tan(fn.degToRad(g.camera.fov / 2)) * C / (g.free.height || g.lastH || 1);
    if (g.part && !g.cut.on) {
      const C = ek(D.ray.clone().applyMatrix4(g.part.matrixWorld.clone().invert()), j.filter((Ot) => !Ke(Ot.name)));
      if (C && (!le || le.distance > C.far && C.found.feature.across < Le(C.far) * 40)) return C.found;
    }
    if (!le?.face || le.faceIndex == null) return null;
    const ce = Le(g.camera.position.distanceTo(le.point));
    return Oi(le.object, le.faceIndex, le.object.worldToLocal(le.point.clone()), le.face.normal, L ? ce * (_ ? 14 : 7) : 0, le === ne ? "part" : "object");
  }
  function bl(g, D, L) {
    const _ = L ?? nr(g, D, !1, !1, !0);
    if (!_) return null;
    const Z = _.feature.on === "object" || ["spot", "curved"].includes(_.feature.kind), j = Z ? J5(_) : _, Q = Z ? [j] : tk(j, g.part.children.filter((ae) => ae.isMesh && !Ke(ae.name))), ne = `${j.mesh.uuid}:${j.shape.slice(0, 9).join()}`;
    return g.chosen = { id: ne, found: Q }, { ...j.feature, id: ne, count: Q.length };
  }
  function hm(g, D, L) {
    if (nr(g, D, !1)?.feature.kind === "hole") return null;
    const _ = (g.part?.children ?? []).filter((ne) => ne.isMesh && ne.visible && !Ke(ne.name)), Z = (g.part?.children ?? []).filter((ne) => ne.isMesh && ne.visible && ne.name === "context"), j = D.intersectObjects([..._, ...Z], !1).find((ne) => !g.cut.on || g.plane.distanceToPoint(ne.point) >= 0);
    if (!j?.face || j.faceIndex == null || j.object.name === "context") return null;
    const Q = 2 * Math.tan(fn.degToRad(g.camera.fov / 2)) * g.camera.position.distanceTo(j.point) / (g.free.height || g.lastH || 1);
    return fk(_, j.object, j.faceIndex, j.object.worldToLocal(j.point.clone()), j.face.normal, Q * (L ? 14 : 7));
  }
  function wl(g, D) {
    const L = (g.part?.children ?? []).filter((j) => j.isMesh && j.visible && !Ke(j.name)), _ = D.intersectObjects(L, !1)[0];
    if (!_?.face) return;
    const Z = _.object.userData.piece?.index;
    return pk(L.filter((j) => j.userData.piece?.index === Z), {
      mesh: _.object,
      point: _.object.worldToLocal(_.point.clone()),
      normal: _.face.normal
    });
  }
  function vl(g, D) {
    const L = S.current.playback;
    if (!L || !D || !g.part || g.loadedUrl !== t || g.loaded !== g.generation) return;
    const _ = D.intersectObjects(g.part.children.filter((Q) => Q.visible && Q.isMesh), !1).find((Q) => !g.cut.on || g.plane.distanceToPoint(Q.point) >= 0), Z = _?.object.userData.piece;
    if (!_ || !Z) return;
    const j = L.tracks.findIndex((Q) => Q.pieces.includes(Z.index));
    if (j >= 0) return { index: j, piece: Z, point: _.point };
  }
  const Ft = (g, D, L, _ = "") => {
    const Z = B.current, j = T.current?.getBoundingClientRect();
    if (Z && j && D && L) {
      Z.textContent = Qe(D) + _;
      const Q = Math.min(L.clientX - j.left + 14, j.width - Z.offsetWidth - 8), ne = Math.min(L.clientY - j.top + 14, j.height - Z.offsetHeight - 8);
      Z.style.transform = `translate(${Q}px, ${ne}px)`, Z.style.visibility = "visible";
    } else Z && (Z.style.visibility = "hidden");
    T.current && (T.current.style.cursor = D ? "pointer" : ""), !(D === g.lit || !g.part) && (g.lit = D, V5(g.part, D), g.render(!0));
  };
  return /* @__PURE__ */ k(
    "div",
    {
      ref: T,
      className: K("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", p),
      onPointerDown: (g) => {
        const D = A.current, L = S.current.playback;
        if (E.current = null, N.current = g.isPrimary === !1 || D?.controls?.enabled === !1 ? null : [g.clientX, g.clientY], !N.current || !L || !D?.part || g.target !== D.renderer?.domElement || g.button !== 0 || g.shiftKey || g.ctrlKey || g.metaKey) return;
        const _ = vl(D, si(g, D));
        if (!_) return;
        D.controls?.stopMotion();
        const Z = L.tracks[_.index], { width: j, height: Q } = g.currentTarget.getBoundingClientRect();
        E.current = {
          id: g.pointerId,
          origin: new ot(g.clientX, g.clientY),
          index: _.index,
          active: !1,
          start: Z === L.track ? L.frame : Z.positions.indexOf(Z.at),
          path: G5(Z, _.piece.index, _.point, D.part, D.camera, j, Q)
        };
      },
      onLostPointerCapture: () => {
        E.current = null;
      },
      onPointerCancel: () => {
        E.current = N.current = null;
      },
      onPointerMove: (g) => {
        const D = A.current, L = E.current, { onPiece: _, onPick: Z, playback: j } = S.current;
        if (L && j && L.id === g.pointerId) {
          const ae = new ot(g.clientX, g.clientY).sub(L.origin);
          if (!L.active) {
            if (ae.length() <= 5) return g.stopPropagation();
            if (N.current = null, D && Ft(D, null), Math.abs(ae.cross(L.path)) > Math.abs(ae.dot(L.path))) {
              E.current = null;
              return;
            }
            L.active = !0, g.currentTarget.style.cursor = "grabbing";
          }
          g.stopPropagation();
          const le = j.tracks[L.index], Le = le.positions.length - 1, ce = Math.round(ae.dot(L.path) / L.path.lengthSq() * Le);
          xl(), j.seek(le, Math.max(0, Math.min(Le, L.start + ce)), !0);
          return;
        }
        if (S.current.onSide) {
          if (!D?.part || g.buttons || g.target !== D.renderer?.domElement) return;
          const ae = si(g, D);
          return an(D, ae && wl(D, ae) || null);
        }
        if (S.current.measuring) {
          if (!D?.part || g.buttons || g.target !== D.renderer?.domElement) return;
          const ae = si(g, D);
          return an(D, ae && nr(D, ae, !0));
        }
        if (!D?.part || !D.pieces || !_ && !j || Z || g.buttons) return;
        const Q = si(g, D), ne = vl(D, Q);
        ne ? (Ft(D, ne.piece.part || null, g, " · Drag to move"), g.currentTarget.style.cursor = "grab") : Ft(D, Q && _ && Au(D.part, Q, D.plane, D.cut.on)?.part || null, g);
      },
      onPointerLeave: () => {
        const g = A.current;
        g && (Ft(g, null), an(g, null));
      },
      onPointerUp: (g) => {
        E.current && (g.currentTarget.style.cursor = ""), E.current = null;
        const D = N.current;
        N.current = null;
        const L = A.current, { onHighlight: _, onPick: Z, onPiece: j, measuring: Q, onMeasure: ne, onSelect: ae, onSide: le, onHand: Le } = S.current;
        if (!D || !L || !_ && !Z && !j && !Q && !ae && !le || Math.hypot(g.clientX - D[0], g.clientY - D[1]) > 5) return;
        const ce = si(g, L);
        if (!ce) return;
        if (le) {
          if (g.button !== 0 || L.loaded !== L.generation) return;
          const Ae = wl(L, ce);
          return Ae === void 0 ? void 0 : (an(L, null), le(Ae && { normal: Ae.feature.normal, piece: Ae.feature.piece }));
        }
        if (Q) {
          if (g.button !== 0 || L.loaded !== L.generation) return;
          const Ae = nr(L, ce, !0, g.pointerType === "touch");
          if (!Ae) return;
          L.measured = L.measured.length === 1 ? [L.measured[0], Ae] : [Ae], an(L, null), ne?.(ak(L.measured[0], L.measured[1], L.explode > 0 || L.previewing));
          return;
        }
        if (Z) {
          if (g.button !== 0 || L.loaded !== L.generation) return;
          const Ae = (L.part?.children ?? []).filter((Re) => Re.isMesh && Re.visible), li = (Re) => !L.cut.on || L.plane.distanceToPoint(Re.point) >= 0, ci = ce.intersectObjects(Ae.filter((Re) => !Ke(Re.name)), !1).find(li), Zt = ci ?? ce.intersectObjects(Ae.filter((Re) => Re.name === "context"), !1).find(li);
          if (Zt?.face) {
            const Re = Zt.object.worldToLocal(Zt.point.clone()), Qt = Zt.face.normal;
            Z({ point: [Re.x, Re.y, Re.z], normal: [Qt.x, Qt.y, Qt.z], on: ci ? "part" : "object" });
          }
          return;
        }
        const C = L.marks.visible ? ce.intersectObjects(L.glows, !1).find((Ae) => !L.cut.on || L.plane.distanceToPoint(Ae.point) >= 0) : void 0, Ue = g.shiftKey;
        if (C && !Ue) {
          _?.(C.object.userData.finding);
          return;
        }
        const Ot = j && L.part ? Au(L.part, ce, L.plane, L.cut.on) : null, Bt = Le && g.button === 0 && L.loaded === L.generation ? hm(L, ce, g.pointerType === "touch") : null;
        Le?.(!Ue && Bt?.spot || null, Ot);
        const ai = Bt?.spot.kind === "round" ? Bt.found : void 0;
        if (Ot && j && !Ue) {
          Ft(L, null), j(Ot, L.loaded === L.generation ? bl(L, ce, ai) : null);
          return;
        }
        if (j?.(null), ae && g.button === 0 && L.loaded === L.generation) {
          const Ae = bl(L, ce, ai);
          (Ae || !Ue) && ae(Ae, Ue);
        }
        _?.(null);
      },
      children: [
        kt.map((g, D) => /* @__PURE__ */ h(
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
        Mt.some((g) => g.line) ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: Mt.map((g, D) => /* @__PURE__ */ k("g", { ref: (L) => {
          se.current[D] = L;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, g.key)) }) : null,
        Mt.map((g, D) => /* @__PURE__ */ h(
          "div",
          {
            ref: (L) => {
              z.current[D] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            onWheel: (L) => T.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", L.nativeEvent)),
            children: g.node
          },
          g.key
        )),
        e.rulers?.length ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: e.rulers.map((g, D) => /* @__PURE__ */ k("g", { ref: (L) => {
          _e.current[D] = L;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, g.key)) }) : null,
        e.rulers?.map((g, D) => /* @__PURE__ */ h("div", { ref: (L) => {
          It.current[D] = L;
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
        Sn.map(({ text: g }, D) => /* @__PURE__ */ h(
          "div",
          {
            ref: (L) => {
              Ne.current[D] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: g
          },
          g
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((g, D) => /* @__PURE__ */ h(
          X5,
          {
            ref: (L) => {
              U.current[D] = L;
            },
            track: g,
            frame: g === e.playback.track ? e.playback.frame : g.positions.indexOf(g.at),
            path: () => A.current ? Op(A.current, g) : [],
            onSeek: (L) => {
              xl(), S.current.playback?.seek(g, L, !0);
            }
          },
          D
        )),
        c && e.onSection ? /* @__PURE__ */ h(
          u3,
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
                Ek,
                {
                  cube: w,
                  snap: dm,
                  views: e.views,
                  at: G,
                  onView: fm,
                  onSave: e.onSaveView && t ? async (g) => {
                    const D = A.current;
                    !D?.controls || !D.part || (await e.onSaveView?.(d3(g, D.part, D.camera, D.controls.target)), ye(g));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (g) => {
                    await e.onRemoveView?.(g), ye(null);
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
const $3 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function j3(e, t) {
  return `${Rh(e, t)} ${t ?? "mm"}`;
}
function W3(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function tM({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ h("div", { className: "chrome border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ k("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ h(ud, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ h(ud, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ h("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ k("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${$3[e.joint]}` : null
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ h(we, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ k("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        W3(e.meshes)
      ] })
    ) : null
  ] });
}
function ud({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ k("span", { className: K("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ h("span", { className: "mono-value font-normal", children: j3(t, n) })
  ] });
}
const Wp = ea(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = I(null);
  return Pd(l, () => c.current), Mp(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Vd(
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
}), _p = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], Up = "nurb.exportFormat";
function _3() {
  try {
    const e = localStorage.getItem(Up);
    if (_p.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function nM({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = F(_3), [c, u] = F(!1), [d, f] = F(null), [m, p] = F(null), y = I(null), x = I(null), b = I(null), v = I(null), w = I(0);
  Pd(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => b.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const T = I({ partId: t, revision: r, runId: s });
  O(() => {
    const P = T.current;
    P.partId === t && Object.is(P.revision, r) && Object.is(P.runId, s) || (T.current = { partId: t, revision: r, runId: s }, w.current += 1, f(null), p(null));
  }, [t, r, s]), O(() => {
    if (!c) return;
    const P = (M) => {
      const V = M.target;
      y.current?.contains(V) || v.current?.contains(V) || u(!1);
    }, S = (M) => {
      if (M.key === "Escape") {
        u(!1), x.current?.focus();
        return;
      }
      if (M.key !== "ArrowDown" && M.key !== "ArrowUp") return;
      const V = Array.from(b.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (V.length === 0) return;
      M.preventDefault();
      const z = M.key === "ArrowDown" ? 1 : -1, W = V.indexOf(document.activeElement), se = W === -1 ? z === 1 ? 0 : V.length - 1 : (W + z + V.length) % V.length;
      V[se].focus();
    };
    return document.addEventListener("pointerdown", P), document.addEventListener("keydown", S), () => {
      document.removeEventListener("pointerdown", P), document.removeEventListener("keydown", S);
    };
  }, [c]);
  const A = async (P, S) => {
    const M = ++w.current;
    f(P), p(null);
    try {
      await S(), M === w.current && u(!1);
    } catch (V) {
      if (M !== w.current) return;
      p(V instanceof Error ? V.message : "The download did not finish."), u(!0);
    } finally {
      M === w.current && f(null);
    }
  }, E = (P) => A(P, () => n(P)), N = (P) => {
    l(P);
    try {
      localStorage.setItem(Up, P);
    } catch {
    }
    E(P);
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
            o ? A("slicer", o.open) : E(a);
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
          onClick: () => u((P) => !P),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-on-accent/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ k(
      Wp,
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
            r != null ? /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: Ka(r) }) : null
          ] }),
          m ? /* @__PURE__ */ k("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ h("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ h("p", { className: "mt-0.5", children: m })
          ] }) : null,
          /* @__PURE__ */ k(
            "div",
            {
              ref: b,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                _p.map((P) => {
                  const S = d === P.format, M = !o && a === P.format;
                  return /* @__PURE__ */ k(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": M || void 0,
                      onClick: () => N(P.format),
                      className: K(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        M && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ k("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ h("span", { className: "text-label text-ink", children: P.format.toUpperCase() }),
                          M ? /* @__PURE__ */ h(ee, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          S ? /* @__PURE__ */ k("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ h("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "Preparing"
                          ] }) : P.recommended ? /* @__PURE__ */ h("span", { className: "text-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ h("span", { className: "text-xs leading-4 text-ink-soft", children: P.caption })
                      ]
                    },
                    P.format
                  );
                }),
                /* @__PURE__ */ k(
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
function iM({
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
      const m = f.target;
      c.current?.contains(m) || a.current?.contains(m) || l();
    }, d = (f) => {
      f.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", u), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", u), document.removeEventListener("keydown", d);
    };
  }, [l, a]), /* @__PURE__ */ k(
    Wp,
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
function Hp({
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
const dd = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Dn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", mr = "text-caption text-muted";
function rM({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const [a, l] = F("catalog"), [c, u] = F(""), [d, f] = F(null), [m, p] = F(""), [y, x] = F("256"), [b, v] = F("256"), [w, T] = F("256"), [A, E] = F(""), [N, P] = F(""), [S, M] = F(null);
  O(() => {
    const B = (J) => {
      J.key === "Escape" && o();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [o]);
  const V = ht(() => {
    const B = c.trim().toLowerCase(), J = B ? e.filter(
      (G) => G.label.toLowerCase().includes(B) || G.brand.toLowerCase().includes(B) || dd(G.bed).toLowerCase().includes(B)
    ) : e, H = [], U = /* @__PURE__ */ new Map();
    for (const G of J)
      U.has(G.brand) || (U.set(G.brand, []), H.push(G.brand)), U.get(G.brand).push(G);
    return H.map((G) => ({ brand: G, rows: U.get(G) }));
  }, [e, c]), z = (B) => {
    B && !m.trim() && p(B.trim()), M(null), l("custom");
  }, W = () => {
    if (!s) return;
    const B = m.trim();
    if (!B) {
      M("Give this printer a name.");
      return;
    }
    const J = [Number(y), Number(b), Number(w)];
    if (J.some((H) => !Number.isFinite(H) || H < 10 || H > 2e3)) {
      M("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    M(null), s({
      label: B,
      bed: [J[0], J[1], J[2]],
      ...A.trim() ? { slicer: A.trim() } : {},
      ...N ? { slicer_app: N } : {}
    });
  }, se = S || i;
  return /* @__PURE__ */ h(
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
              Hp,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ h(po, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ k("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ k("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                s ? /* @__PURE__ */ h(
                  zs,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (B) => {
                      M(null), l(B);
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
                        /* @__PURE__ */ h("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: dd(J.bed) })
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
                /* @__PURE__ */ h(we, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                /* @__PURE__ */ h(
                  we,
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
                      /* @__PURE__ */ h("span", { className: mr, children: "Printer name" }),
                      /* @__PURE__ */ h(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: Dn,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: m,
                          onChange: (B) => p(B.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ k("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ h("span", { className: mr, children: "Build volume (mm)" }),
                      /* @__PURE__ */ k("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ h(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${Dn} font-mono tabular-nums`,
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
                              className: `${Dn} font-mono tabular-nums`,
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
                              className: `${Dn} font-mono tabular-nums`,
                              value: w,
                              onChange: (B) => T(B.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ h("span", { className: mr, children: "Preferred slicer" }),
                      /* @__PURE__ */ k(
                        "select",
                        {
                          name: "slicer-app",
                          className: Dn,
                          value: N,
                          onChange: (B) => P(B.target.value),
                          children: [
                            /* @__PURE__ */ h("option", { value: "", children: "Automatic" }),
                            t.map((B) => /* @__PURE__ */ h("option", { value: B.name, children: B.label }, B.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ h("span", { className: mr, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ h(
                        "input",
                        {
                          name: "slicer-profile",
                          className: Dn,
                          placeholder: "e.g. Voron 2.4 300",
                          value: A,
                          onChange: (B) => E(B.target.value)
                        }
                      ),
                      /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  se ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: se }) : null,
                  /* @__PURE__ */ k("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ h(we, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                    /* @__PURE__ */ h(we, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
function U3(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -H3(e));
  return { lo: fd(Math.floor(n / r) * r, r), hi: fd(Math.ceil(i / r) * r, r), step: r };
}
function oM(e, t) {
  const n = U3(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Gp(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const Xs = 25.4;
function Rr(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? Gp(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : Xs);
}
function pl(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < Xs, s = i === "int" ? 1 : (t === "mm" ? 1 : Xs / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? Ya(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: s,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && Rr(l, t) === Rr(a(c), t),
    read: (l) => {
      const c = o(Rr(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
function sM(e, t) {
  const n = pl(e);
  if (n) return n.read(t);
  const i = Gp(t);
  return Number.isFinite(i) || Kp(e) || Yp(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +Rr(t, "mm").toFixed(6);
}
function aM(e, t) {
  const n = e && pl(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function H3(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function fd(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const G3 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function qp(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : G3.has(e.kind);
}
function lM(e, t) {
  const n = {};
  for (const i of e) {
    if (!qp(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function cM(e, t, n, i) {
  const r = e.filter(qp), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const q3 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, Kp = (e) => e.kind === "int" && !q3.test(e.name);
function uM(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const K3 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, Y3 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, X3 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function Yp(e) {
  const t = pl(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return X3.test(n) || n.endsWith("_mm") ? "mm" : K3.test(n) ? "°" : Y3.test(n) ? "" : "mm";
}
const dM = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !Kp(e) && ["mm", "in"].includes(Yp(e)), Z3 = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, fM = (e) => Qe(Z3(e)), Q3 = [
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
function Xp(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), s = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), o = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * s - 0.0040720468 * o, 1.9779984951 * r - 2.428592205 * s + 0.4505937099 * o, 0.0259040371 * r + 0.7827717662 * s - 0.808675766 * o];
}
const J3 = Q3.map(([e, t]) => ({ name: e, at: Xp(t) }));
function hM(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = Xp(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return J3.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const e4 = "" + new URL("nurb-lockup.svg", import.meta.url).href, t4 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, n4 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, i4 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, r4 = "" + new URL("favicon.svg", import.meta.url).href, o4 = "" + new URL("auth-plane.svg", import.meta.url).href, s4 = "" + new URL("ghost-bracket.svg", import.meta.url).href, a4 = "" + new URL("404-squiggle.svg", import.meta.url).href, ml = { lockup: e4, mark: t4, markOutline: n4, markSmall: i4, favicon: r4, authPlane: o4, ghostBracket: s4, squiggle: a4 }, gl = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), pi = 240, gr = 148;
function jt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Zp({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((M) => M > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((M) => M / s), c = [
    jt(0, 0, 0),
    jt(o, 0, 0),
    jt(o, a, 0),
    jt(0, a, 0),
    jt(0, 0, l),
    jt(o, 0, l),
    jt(o, a, l),
    jt(0, a, l)
  ], u = c.map((M) => M[0]), d = c.map((M) => M[1]), f = Math.min(...u), m = Math.max(...u), p = Math.min(...d), y = Math.max(...d), x = Math.min((pi - 60) / (m - f), (gr - 40) / (y - p)), b = pi / 2 - (f + m) / 2 * x, v = gr / 2 - (p + y) / 2 * x, w = (M) => `${(c[M][0] * x + b).toFixed(1)},${(c[M][1] * x + v).toFixed(1)}`, T = `${w(4)} ${w(5)} ${w(6)} ${w(7)}`, A = `${w(3)} ${w(2)} ${w(6)} ${w(7)}`, E = `${w(1)} ${w(2)} ${w(6)} ${w(5)}`, N = pi / 2, P = Math.max(...c.map((M) => M[1])) * x + v + 6, S = (m - f) * x / 2 + 8;
  return t || !i ? /* @__PURE__ */ h("svg", { viewBox: `0 0 ${pi} ${gr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ k("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ h("polygon", { points: T }),
    /* @__PURE__ */ h("polygon", { points: A }),
    /* @__PURE__ */ h("polygon", { points: E })
  ] }) }) : /* @__PURE__ */ k("svg", { viewBox: `0 0 ${pi} ${gr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ h("ellipse", { cx: N, cy: P, rx: S, ry: S * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ k("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("polygon", { points: T, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ h("polygon", { points: A, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ h("polygon", { points: E, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Qp = oe.out, Jp = 2.5, yr = 20, l4 = 10;
function c4({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [s, o] = F("idle"), a = I("idle"), l = I(!1), c = I(0), u = I(0), d = I(0), f = I(null), m = I(e);
  m.current = e;
  const p = be((w) => {
    a.current = w, o(w);
  }, []), y = be(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, f.current = null, r(0), p("idle");
  }, [p]), x = be(
    (w) => {
      if (n || a.current === "committed" || a.current === "holding" || (f.current = w ?? null, l.current = !0, p("holding"), qn("press"), d.current)) return;
      u.current = performance.now();
      const T = (A) => {
        const E = Math.max(0, Math.min(64, A - u.current));
        if (u.current = A, c.current += l.current ? E : -E * Jp, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, f.current = null, r(yr), p("committed"), m.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, f.current = null, r(0), p("idle");
          return;
        }
        const N = Math.min(yr, Math.floor(c.current / t * yr));
        r((P) => P === N ? P : N), d.current = requestAnimationFrame(T);
      };
      d.current = requestAnimationFrame(T);
    },
    [n, t, p]
  ), b = be(() => {
    a.current === "holding" && (l.current = !1, f.current = null, p("releasing"));
  }, [p]);
  return O(() => {
    const w = () => b(), T = () => {
      document.hidden && b();
    };
    return window.addEventListener("blur", w), document.addEventListener("visibilitychange", T), () => {
      window.removeEventListener("blur", w), document.removeEventListener("visibilitychange", T), cancelAnimationFrame(d.current), d.current = 0;
    };
  }, [b]), { bind: {
    onPointerDown: (w) => {
      w.pointerType === "mouse" && w.button !== 0 || (w.currentTarget.setPointerCapture?.(w.pointerId), x({ x: w.clientX, y: w.clientY }));
    },
    onPointerMove: (w) => {
      const T = f.current;
      a.current !== "holding" || !T || Math.hypot(w.clientX - T.x, w.clientY - T.y) > l4 && b();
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
  }, phase: s, progress: i / yr, reset: y };
}
function u4({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = c4({ onConfirm: i, holdMs: n, disabled: s }), u = ge(), d = at(), f = l === "committed", m = Math.round(n / 100) / 10, p = qr(0), y = Nr(p, (x) => `inset(0 ${(1 - x) * 100}% 0 0)`);
  return O(() => {
    if (!f) return;
    const x = setTimeout(c, 1600);
    return () => clearTimeout(x);
  }, [f, c]), O(() => {
    if (u) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const v = Hn(p, 1, { duration: X.tick, ease: "linear" });
      return () => v.stop();
    }
    const x = p.get();
    if (l === "holding") {
      const v = Hn(p, 1, { duration: n * (1 - x) / 1e3, ease: "linear" });
      return () => v.stop();
    }
    const b = Hn(p, 0, { duration: n * x / Jp / 1e3, ease: Qp });
    return () => b.stop();
  }, [l, n, u, p]), /* @__PURE__ */ k(
    we,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || f,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ h(hd, { committed: f, label: e, confirmLabel: t }),
        /* @__PURE__ */ h(
          q.span,
          {
            "aria-hidden": "true",
            style: { clipPath: y },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ h(hd, { committed: f, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ k("span", { id: d, className: "sr-only", children: [
          "Press and hold for ",
          m,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: f ? t : "" })
      ]
    }
  );
}
function hd({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: X.settle, ease: Qp };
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
const d4 = oe.out;
function pM({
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
      transition: { duration: X.settle, ease: d4 },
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
          /* @__PURE__ */ h(we, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ h(u4, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ h(we, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const f4 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', h4 = f4.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function mM({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ h(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: h4 }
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
const p4 = oe.out, m4 = { duration: 0 }, g4 = typeof window > "u" ? O : qe;
function y4({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = I(null), [r, s] = F({ status: "loading", instant: !1 }), o = I(t);
  o.current = t;
  const a = I(n);
  return a.current = n, g4(() => {
    const l = i.current, c = (p, y) => s((x) => x.status === p && x.instant === y ? x : { status: p, instant: y });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let u = !0;
    const d = l.complete && l.naturalWidth > 0, f = () => {
      u && (c("ready", d), o.current?.());
    }, m = () => {
      u && (c("error", d), a.current?.());
    };
    return l.complete ? (d ? f() : m(), () => {
      u = !1;
    }) : (c("loading", !1), l.addEventListener("load", f), l.addEventListener("error", m), () => {
      u = !1, l.removeEventListener("load", f), l.removeEventListener("error", m);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function x4({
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
  const d = ge() === !0, { ref: f, status: m, instant: p } = y4({ src: e, onReady: l, onError: c }), y = m === "ready", x = d || p, b = x ? m4 : { duration: X.arrive, ease: p4 };
  return /* @__PURE__ */ k(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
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
        m === "error" ? /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ h(ee, { name: "image" }) }) : null
      ]
    }
  );
}
const pd = 3e4;
function b4(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return O(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + pd - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < pd : !1;
}
function gM({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = Rh(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Lh(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = b4(c, e.buildingSince), f = Sp(), m = Bd(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                x4,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ h(Zp, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
          cl,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ h(w4, { name: e.name, onDone: (y) => r?.(y) }) : /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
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
        /* @__PURE__ */ k("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          u ? /* @__PURE__ */ k("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ h("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ h("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (u ? "" : Ka(e.revision)) })
        ] })
      ]
    }
  );
}
function w4({ name: e, onDone: t }) {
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
function yM({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Sp(), r = Bd(), s = Lh(e.builtAt), o = e.pictures.slice(0, 4);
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
            ) : /* @__PURE__ */ h(Zp, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
        cl,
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
function xM({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: s
}) {
  return /* @__PURE__ */ k("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    s ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", style: gl(ml.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ h("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ h("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ h(we, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ h(we, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    s
  ] });
}
function bM({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ k("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: gl(ml.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const v4 = 300, em = "nurb.odd-drawer", md = 40, tm = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function k4() {
  try {
    return localStorage.getItem(em) !== tm();
  } catch {
    return !1;
  }
}
function wM({ query: e, onAsk: t }) {
  const [n, i] = F(null), [r] = F(k4), s = n !== null;
  O(() => {
    const l = setTimeout(() => i(e.trim()), v4);
    return () => clearTimeout(l);
  }, [e]), O(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(em, tm());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > md ? `${o.slice(0, md).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    s ? /* @__PURE__ */ h(M4, {}) : null,
    /* @__PURE__ */ k("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: s ? `Nothing here matches “${a}”.` : null }),
      s && r ? /* @__PURE__ */ h("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    s ? /* @__PURE__ */ h(we, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ k("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const _t = "#2B3748", nm = "#CBD3DE", xr = "#8E6D3C", gd = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function br({ shaft: e, head: [t, n], slot: i, color: r = nm }) {
  return /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h("path", { d: e, stroke: _t, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: _t }),
    i ? /* @__PURE__ */ h("path", { d: i, stroke: _t, strokeWidth: "0.9" }) : null
  ] });
}
function M4() {
  return /* @__PURE__ */ k("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ h("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ k("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: xr }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ h(br, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ h(br, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: _t, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: nm, stroke: _t }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: xr, stroke: _t }),
    /* @__PURE__ */ h("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: _t }),
    /* @__PURE__ */ h("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: xr, stroke: _t }),
    /* @__PURE__ */ h("path", { d: gd, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ h("path", { d: gd, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: xr, stroke: "#6E5216" }),
    /* @__PURE__ */ h(br, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ h("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ h(br, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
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
function vM({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
  return /* @__PURE__ */ k(
    "div",
    {
      className: K("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...s ? { "data-tauri-drag-region": !0 } : {},
      children: [
        s ? /* @__PURE__ */ h("div", { className: "fixed inset-x-0 top-0 z-[1] h-[84px]", "data-tauri-drag-region": !0 }) : null,
        e,
        /* @__PURE__ */ h("div", { className: "relative flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function S4({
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
function kM({ children: e, className: t }) {
  return /* @__PURE__ */ h(S4, { className: K("items-center justify-center", t), children: e });
}
const yd = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, im = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function rm(e, t) {
  return im.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const MM = (e, t) => im.has(e.kind) && rm(e, t), T4 = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function SM({ items: e, saved: t, onManage: n, plain: i, using: r }) {
  return /* @__PURE__ */ k("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ h("ul", { className: "flex flex-col", children: e.map((s) => {
      const o = !!t?.length && !rm(s, t);
      return /* @__PURE__ */ k("li", { "aria-current": r?.includes(s.name) ? "step" : void 0, className: i ? T4(!!r?.includes(s.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ h("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ h(
          "span",
          {
            className: "size-2 rounded-full",
            style: s.kind === "oring" ? { border: `2px solid ${yd.oring}` } : { backgroundColor: yd[s.kind] ?? "#5A5E66" }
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
function TM(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function AM({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
function CM() {
  return /* @__PURE__ */ h("div", { className: "h-full w-px bg-line" });
}
function A4({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: K("flex h-full items-center px-4", t), children: e });
}
function NM({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ h(A4, { className: n, children: /* @__PURE__ */ k("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function PM({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: K("flex h-full items-center gap-1 px-3", t), children: e });
}
const C4 = vn(null);
function EM({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Se(C4);
  return /* @__PURE__ */ k("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ h("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ h(
      Hp,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ k("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ h(po, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ h("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ h("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const N4 = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function DM({ hand: e, problem: t, print: n, actions: i, printRef: r, handRef: s }) {
  return /* @__PURE__ */ k("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ h("section", { ref: s, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    /* @__PURE__ */ k("section", { ref: r, "aria-label": "Print", className: `panel mt-auto min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ k("div", { className: "min-h-0 overflow-y-auto", style: N4, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ h("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null
    ] })
  ] });
}
function LM({ children: e, plain: t }) {
  return /* @__PURE__ */ k("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ h("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ h("span", { className: "text-label text-ink", children: e })
  ] });
}
const xd = oe.out;
function RM({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ h(We, { children: e ? /* @__PURE__ */ h(P4, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function P4({ expected: e, label: t, onStop: n }) {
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
      animate: { opacity: 1, y: 0, transition: { duration: X.settle, ease: xd, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: X.settle, ease: xd },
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
        /* @__PURE__ */ h("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: Jn(s) }),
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
const E4 = oe.out, D4 = oe.inOut, Wt = 31, Vr = 226, Zs = Vr - Wt, L4 = 700, R4 = 7;
function V4(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => Zs / e * i >= R4) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: Wt - 1 + (r + 1) * n * Zs / e, long: (r + 1) % 5 === 0 }));
}
function I4({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = ge() === !0, o = at(), a = qr(Wt), l = qr(0), c = I(r);
  c.current = r;
  const [u, d] = F(t), f = Wt + Zs * Math.min(1, Math.max(0, e / t)), m = I({ to: f, total: t });
  m.current = { to: f, total: t };
  const p = I(Wt), y = I(void 0);
  O(() => {
    if (i) return;
    const w = (T) => {
      clearTimeout(y.current), y.current = void 0, p.current = m.current.to, d(m.current.total), s ? a.jump(p.current) : Hn(a, p.current, T ? { duration: X.arrive, ease: D4 } : { duration: X.settle, ease: E4 });
    };
    f >= p.current ? w(!1) : y.current ??= setTimeout(() => w(!0), L4);
  }, [f, t, i, s]), O(() => () => {
    clearTimeout(y.current), y.current = void 0;
  }, []), O(() => {
    if (!i) return;
    if (clearTimeout(y.current), y.current = void 0, p.current = Wt, s) return c.current?.();
    let w;
    const T = Hn(a, Wt, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        w = Hn(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      T.stop(), w?.stop();
    };
  }, [i, s]);
  const x = Nr(a, (w) => Math.min(w + 4, Vr)), b = Nr(a, (w) => Math.max(0, w - 24)), v = Nr(a, (w) => w > Wt + 0.5 ? 1 : 0);
  return /* @__PURE__ */ h("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ k("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ k("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ h(q.line, { x1: x, x2: Vr, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ h("path", { d: `M${Vr} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ h("clipPath", { id: o, children: /* @__PURE__ */ h(q.rect, { x: "24", y: "0", width: b, height: "30" }) }),
    /* @__PURE__ */ k(q.g, { style: { opacity: v }, children: [
      /* @__PURE__ */ h(q.rect, { x: "24", y: "17", width: b, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ h("path", { clipPath: `url(#${o})`, d: V4(u).map(({ at: w, long: T }) => `M${w.toFixed(1)} 17.5v${T ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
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
const F4 = 12, O4 = 700;
function VM({ open: e = !0, ...t }) {
  return /* @__PURE__ */ h(We, { children: e ? /* @__PURE__ */ h(B4, { ...t }, "waiting") : null });
}
function B4({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = Ua(), [a] = F(() => performance.now()), [l, c] = F(0);
  O(() => {
    const v = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(v);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, f] = F(null), [m, p] = F(!1);
  O(() => {
    if (u)
      return f({ done: n, total: i }), p(!1);
    const v = setTimeout(() => p(!0), O4);
    return () => clearTimeout(v);
  }, [u, n, i]);
  const y = u ? { done: n, total: i } : d, x = I(!1), b = () => {
    if (!s) return o();
    x.current = !0, f(null);
  };
  return O(() => {
    !s && !y && o();
  }, [s, y === null]), /* @__PURE__ */ k("div", { "aria-hidden": s ? void 0 : !0, className: K("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: gl(ml.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ k("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ k("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        y ? /* @__PURE__ */ k("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ h(I4, { ...y, label: e, over: !s || m && !u, onGone: b }),
          /* @__PURE__ */ h("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${y.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        y ? null : /* @__PURE__ */ k(q.span, { initial: x.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: X.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ h("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ h("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: Jn(l) })
        ] })
      ] }),
      /* @__PURE__ */ h("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= F4 ? r : null })
    ] })
  ] });
}
const om = oe.out, z4 = 3e3;
function IM({ on: e }) {
  const t = ge();
  return /* @__PURE__ */ h(We, { children: e ? /* @__PURE__ */ h(
    q.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : X.settle, ease: om },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function FM({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = ge(), a = I(e), [l, c] = F(!1), [u, d] = F(!1), f = u || r;
  O(() => {
    const y = a.current;
    if (a.current = e, d(!1), e || !y || !i) return c(!1);
    c(!0);
    const x = setTimeout(() => c(!1), z4);
    return () => clearTimeout(x);
  }, [e]);
  const m = e ? "working" : l ? "finished" : null, p = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : X.settle, ease: om }
  };
  return /* @__PURE__ */ h("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ h(We, { mode: "popLayout", initial: !1, children: m ? /* @__PURE__ */ h(
    q.div,
    {
      ...p,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: m === "working" ? /* @__PURE__ */ k(Y, { children: [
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
    m
  ) : null }) });
}
const $4 = oe.out;
function OM({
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
      transition: { duration: s ? 0 : X.settle, ease: $4 },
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
          t || !n ? null : /* @__PURE__ */ h(we, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ h(we, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const j4 = oe.out, W4 = { duration: X.settle, ease: j4 }, _4 = { duration: 0 };
function U4({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = F("idle"), r = I("idle"), s = I(0), o = I(null), a = I(!0), l = I(e);
  l.current = e;
  const c = be(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), u = be(() => {
    if (r.current === "pending") return;
    c();
    const d = ++s.current;
    r.current = "pending", i("pending");
    const f = (m) => {
      !a.current || d !== s.current || (r.current = m, i(m), o.current = setTimeout(() => {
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
function H4({ still: e }) {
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
      transition: e ? void 0 : { duration: X.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ h("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function bd({ d: e, extra: t }) {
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
function BM({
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
  const c = ge(), { status: u, run: d, pending: f } = U4({ action: r, resetAfter: s }), m = c ? _4 : W4, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ h(H4, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ h(bd, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ h(bd, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], y = p.find((x) => x.key === u) ?? p[0];
  return /* @__PURE__ */ k(Y, { children: [
    /* @__PURE__ */ h(
      we,
      {
        variant: o,
        disabled: a,
        "aria-label": y.text,
        "aria-busy": f || void 0,
        "aria-disabled": f || void 0,
        className: l,
        onClick: () => {
          f || (qn("press"), d());
        },
        children: /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((x) => /* @__PURE__ */ k(
          q.span,
          {
            initial: !1,
            animate: x.key === u ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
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
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: u === "success" ? n : u === "error" ? i : "" })
  ] });
}
const wd = oe.out;
function G4(e, t = 900) {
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
function zM({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = G4(e, i), l = ge(), c = t ? t(e) : String(e), [u, d] = F(c);
  O(() => {
    const p = setTimeout(() => d(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const f = { duration: l ? 0 : X.settle, ease: wd }, m = { duration: l ? 0 : X.tick * 2, ease: wd };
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
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ h(We, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
          q.span,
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
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ h(We, { initial: !1, children: o && s ? /* @__PURE__ */ h(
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
const q4 = oe.out, vd = [100, 93, 97, 88, 95, 91];
function K4(e, t) {
  return t > 1 && e === t - 1 ? 62 : vd[(e * 7 + 3) % vd.length];
}
function Y4({ loading: e, delay: t = 120, minVisible: n = 380 }) {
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
function $M({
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
  const { showSkeleton: c } = Y4({ loading: e, delay: s, minVisible: o }), u = ge(), d = I(null), f = I(null), [m, p] = F(!1), y = r ?? n * i, x = { duration: u ? 0 : X.settle, ease: q4 };
  return O(() => {
    const b = d.current;
    if (!b || typeof ResizeObserver > "u") return;
    const v = () => p(b.scrollHeight - b.clientHeight > 1);
    v();
    const w = new ResizeObserver(v);
    return w.observe(b), f.current && w.observe(f.current), () => w.disconnect();
  }, []), /* @__PURE__ */ k(
    "div",
    {
      ref: d,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: m ? 0 : void 0,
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
        /* @__PURE__ */ h(We, { initial: !1, children: c ? /* @__PURE__ */ h(
          q.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: x,
            children: Array.from({ length: n }, (b, v) => /* @__PURE__ */ h("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ h("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${K4(v, n)}%` } }) }, v))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ h("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const kd = oe.out, Md = 0.35, X4 = 2200;
function jM({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = ge(), l = at(), [c, u] = F(0), d = e === null;
  O(() => {
    if (!d || a) return;
    const w = performance.now();
    let T = requestAnimationFrame(function A() {
      const E = Md * (1 - Math.exp(-(performance.now() - w) / X4));
      u((N) => Math.max(N, E)), Md - E > 2e-3 && (T = requestAnimationFrame(A));
    });
    return () => cancelAnimationFrame(T);
  }, [d, a]);
  const f = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(d ? c : 0, f), p = n ? Math.round(m * n) / n : m, y = Math.round(p * 100), x = !d && p >= 1, b = d ? {} : { "aria-valuenow": Math.round(f * t * 100) / 100, "aria-valuetext": `${y}%` }, v = { duration: a ? 0 : X.settle, ease: kd };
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
        children: n ? /* @__PURE__ */ h("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (w, T) => /* @__PURE__ */ h(
          q.span,
          {
            "data-lit": T < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: T < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : X.tick, ease: kd }
          },
          T
        )) }) : /* @__PURE__ */ h(
          q.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: p },
            transition: v
          }
        )
      }
    ),
    /* @__PURE__ */ h("span", { "aria-live": "polite", className: "sr-only", children: x ? s : d ? r : "" })
  ] });
}
const is = oe.out, Sd = { duration: 0 }, Td = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function Z4({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = F(t), o = e ?? r, a = I(n);
  a.current = n;
  const l = I(i);
  l.current = i;
  const c = be((p) => {
    s(p), a.current?.(p);
  }, []), u = be(() => c("folded"), [c]), d = be(() => c("open"), [c]), f = be(() => c(o === "open" ? "folded" : "open"), [c, o]), m = be(() => {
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
    dismiss: m
  };
}
function WM({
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
  const f = ge() === !0, m = at(), p = `${m}-body`, y = `${m}-title`, { state: x, open: b, dismissed: v, toggle: w, fold: T, dismiss: A } = Z4({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), E = !!(t || n || i), N = { duration: f ? 0 : X.settle, ease: is };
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
            className: K("rounded-[12px] border", Td[r].surface, d),
            children: [
              /* @__PURE__ */ k("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: K("flex shrink-0", Td[r].mark), children: /* @__PURE__ */ h(ee, { name: r === "neutral" ? "box" : "warning" }) }),
                E ? /* @__PURE__ */ k(
                  "button",
                  {
                    type: "button",
                    onClick: w,
                    onKeyDown: (P) => {
                      P.key !== "Escape" || !b || (P.stopPropagation(), T());
                    },
                    "aria-expanded": b,
                    "aria-controls": p,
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
                          transition: f ? Sd : { duration: X.tick, ease: is },
                          children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ h("span", { id: y, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ h(po, { icon: "xmark", label: u, onClick: A }) : null
              ] }),
              E ? /* @__PURE__ */ h(
                q.div,
                {
                  id: p,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: f ? Sd : { height: N, opacity: { duration: X.tick, ease: is, delay: b ? 0.05 : 0 } },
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
const Q4 = oe.out, sm = { duration: 0 }, J4 = { duration: X.coast, ease: "linear", repeat: 1 / 0 };
function _M({ linger: e = 2e3 } = {}) {
  const [t, n] = F(null), i = I(0), r = I(null), s = be(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = be(
    (d) => {
      s(), i.current += 1;
      const f = `activity-${i.current}`;
      return n({ ...d, id: f, tone: "working" }), f;
    },
    [s]
  ), a = be((d) => {
    n((f) => f && { ...f, ...d });
  }, []), l = be(() => {
    s(), n(null);
  }, [s]), c = be(
    (d) => {
      n((f) => f && { ...f, ...d, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), u = be(
    (d) => {
      s(), n((f) => f && { ...f, ...d, tone: "fail" });
    },
    [s]
  );
  return O(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: u, dismiss: l };
}
function UM({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = ge() === !0, s = e6(e, r ? 0 : X.settle * 1e3), o = !e && s !== null, [a, l] = F(""), c = I(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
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
        transition: r ? sm : { duration: X.settle, ease: Q4 },
        style: { transformOrigin: "50% 0%" },
        className: K(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ h(t6, { tone: u, reduced: r }),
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
          t && u !== "working" ? /* @__PURE__ */ h(po, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function e6(e, t) {
  const [n, i] = F(e);
  return e && e !== n && i(e), O(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function t6({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ h(ee, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ h(ee, { name: "warning" }) }) : /* @__PURE__ */ h(
    q.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? sm : J4,
      children: /* @__PURE__ */ h(ee, { name: "loader" })
    }
  );
}
const n6 = oe.out, Ad = { duration: 0 }, i6 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function HM({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = i6,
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
        /* @__PURE__ */ h(We, { initial: !1, children: e > 0 ? /* @__PURE__ */ k(
          q.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: Ad } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? Ad : { duration: X.settle, ease: n6 },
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
const am = oe.out, Fn = { duration: 0 };
function r6({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function o6({ reduced: e }) {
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
      transition: { duration: e ? 0 : X.settle, ease: am }
    }
  ) });
}
function s6() {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function a6({ reduced: e }) {
  return /* @__PURE__ */ k(
    q.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Fn : { duration: X.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ h("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ h("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const l6 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function GM({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = r6({ steps: e, current: t, failed: n }), l = ge() === !0, [c, u] = F("");
  O(() => {
    if (!a) return;
    const f = setTimeout(() => u(a), 500);
    return () => clearTimeout(f);
  }, [a]);
  const d = { duration: l ? 0 : X.settle, ease: am };
  return /* @__PURE__ */ k("div", { className: K("w-full", r), children: [
    /* @__PURE__ */ h("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((f) => /* @__PURE__ */ k(
      "li",
      {
        "data-status": f.status,
        "aria-current": f.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ h("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ h(We, { initial: !1, children: f.status === "done" ? /* @__PURE__ */ h(
            q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Fn },
              transition: d,
              children: /* @__PURE__ */ h(o6, { reduced: l })
            },
            "done"
          ) : f.status === "failed" ? /* @__PURE__ */ h(
            q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Fn },
              transition: d,
              children: /* @__PURE__ */ h(s6, {})
            },
            "failed"
          ) : f.status === "active" ? /* @__PURE__ */ h(
            q.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Fn },
              transition: d,
              children: /* @__PURE__ */ h(a6, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ h(
            q.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Fn },
              transition: Fn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ h("span", { className: K("text-caption min-w-0 flex-1 truncate transition-colors", l6[f.status]), children: f.label }),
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
const c6 = oe.out, lm = /-?\d*\.?\d+/g, u6 = "12", d6 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function f6(e) {
  const t = e.match(lm);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function h6(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(lm, u6);
    return { key: s, d: l, visible: !f6(l) };
  });
}
function qM({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = d6[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = ht(() => h6(o, a), [o, a]), u = ge() ? { duration: 0 } : { duration: X.settle, ease: c6 };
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
const cm = oe.out;
function p6({ value: e }) {
  const t = ge() === !0;
  return /* @__PURE__ */ h("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ h(We, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
    q.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : X.tick, ease: cm },
      children: e
    },
    e
  ) }) });
}
function KM({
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
    s.current || (s.current = !0, qn("scan"));
  }, [o]);
  const a = Xa(!0), l = e[0];
  if (!l) return null;
  const c = i + o, u = Math.min(i + 1, c), d = (f) => {
    r((m) => m + 1), t(l.id, f);
  };
  return /* @__PURE__ */ k("div", { className: K("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ k("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ k("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ h(p6, { value: u }),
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
    /* @__PURE__ */ h(q.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: a.ref, children: /* @__PURE__ */ h(We, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ k(
      q.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: X.settle, ease: cm },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ h("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((f) => /* @__PURE__ */ h(we, { variant: f.variant ?? "outline", onClick: () => d(f.id), children: f.label }, f.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const m6 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function g6(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Cd(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(m6);
  if (!n) return t;
  for (const i of g6(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function y6(e, t) {
  const n = Cd(e), i = Cd(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function x6(e, t) {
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
function b6(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Nd = 12;
function YM({ input: e, className: t }) {
  const [n, i] = F(null), [r, s] = F(!1), o = Xa(n !== null), a = b6(e), l = a?.before !== void 0 ? y6(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = x6(a.before ?? "", a.after), d = r ? u : u.slice(0, Nd);
  return /* @__PURE__ */ k("div", { className: K("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1", children: c.map((f) => /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        "aria-expanded": n === f,
        onClick: () => i((m) => m === f ? null : f),
        className: K(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === f && "text-ink"
        ),
        children: f
      },
      f
    )) }),
    /* @__PURE__ */ h(q.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: o.ref, children: n !== null && u.length > 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((f, m) => /* @__PURE__ */ k(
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
        m
      )),
      !r && u.length > Nd ? /* @__PURE__ */ h(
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
const um = oe.out;
function XM({ active: e, label: t = "Drop the photo here" }) {
  const n = ge() === !0;
  return /* @__PURE__ */ h(We, { initial: !1, children: e ? /* @__PURE__ */ h(
    q.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : X.tick, ease: um },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ h("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function ZM({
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
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: K("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ h(We, { initial: !1, children: /* @__PURE__ */ h(
    q.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : X.settle, ease: um },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function QM(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  zv as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  rM as AddPrinterDialog,
  KM as ApprovalCard,
  W6 as AssistantMarkdown,
  x4 as BlurUpImage,
  j6 as BuildCard,
  we as Button,
  EM as ChatPanel,
  WM as CollapsibleBanner,
  pM as ConfirmDialog,
  ZM as CyclingPlaceholder,
  G6 as DesignsCard,
  XM as DropHint,
  YM as EditChips,
  bM as EmptyProject,
  xM as EmptyShelf,
  nM as ExportMenu,
  Wp as Floating,
  AM as FloatingHeader,
  C4 as FoldChatContext,
  SM as HardwareList,
  A4 as HeaderCell,
  CM as HeaderDivider,
  PM as HeaderIcons,
  NM as HeaderStack,
  u4 as HoldToConfirm,
  ee as Icon,
  po as IconButton,
  qM as IconMorph,
  Zp as IsoBox,
  UM as LiveActivity,
  BM as LoadingButton,
  mM as Lockup,
  U6 as MeasurementCard,
  cl as Menu,
  HM as NewItemsPill,
  wM as NothingMatches,
  Y6 as PRINTER,
  Hp as PanelStrip,
  gM as PartCard,
  DM as PartRail,
  tM as PartSize,
  iM as PrinterMenu,
  jM as ProgressBar,
  yM as ProjectCard,
  zs as SegmentedControl,
  K6 as SizeCard,
  $M as SkeletonSwap,
  _6 as SpecCard,
  vM as Stage,
  RM as StageBuilding,
  S4 as StageColumn,
  kM as StageEmpty,
  LM as StageNotice,
  VM as StageWaiting,
  FM as StageWorking,
  GM as TaskSteps,
  Fh as ToolStepCard,
  l2 as ToolStepGroup,
  OM as UpdateCard,
  zM as ValueFlash,
  eM as ViewerIsland,
  IM as WorkingFrame,
  q6 as askedSizes,
  dd as bedLine,
  ml as brand,
  x6 as changedLines,
  Hv as changedSize,
  Dh as clock,
  hM as colorName,
  uM as countName,
  qn as cue,
  cM as currentVariant,
  H3 as decimals,
  y6 as diffDefaults,
  _v as dimensionSource,
  lM as dirtyValues,
  X as duration,
  oe as ease,
  Jn as elapsedLabel,
  Rh as formatBbox,
  Ya as inches,
  $6 as initials,
  Kp as isCount,
  Ht as isDark,
  dM as isLength,
  Cd as keywordDefaults,
  H5 as motionUnit,
  MM as owned,
  fM as paramWords,
  QM as photoDescription,
  T4 as plainRow,
  Z6 as plug,
  oM as rangeFor,
  sM as readSize,
  L6 as readSoundPrefs,
  vg as readThemeChoice,
  Lh as relativeTime,
  Ka as rev,
  pl as saidIn,
  R6 as setSoundEnabled,
  V6 as setSoundVolume,
  I6 as setThemeChoice,
  H6 as settledDesigns,
  aM as sizeSaid,
  b6 as sourceEdit,
  z6 as stackLabel,
  F6 as startTheme,
  Q6 as steer,
  J6 as step,
  fd as tidy,
  X6 as toolUnits,
  TM as totalHardware,
  Gp as typedNumber,
  Yp as unitOf,
  U4 as useAsyncAction,
  Xa as useAutoHeight,
  Mp as useBeside,
  y4 as useBlurUpImage,
  Z4 as useCollapsibleBanner,
  Sp as useContextMenu,
  O6 as useCopyToClipboard,
  c4 as useHoldToConfirm,
  Bd as useIsDark,
  _M as useLiveActivity,
  Y4 as useSkeletonSwap,
  r6 as useTaskSteps,
  G4 as useValueFlash,
  Qe as words
};
