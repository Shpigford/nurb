import * as _r from "react";
import { useSyncExternalStore as Op, useState as F, useRef as I, useEffect as j, useCallback as ve, createContext as Tn, useLayoutEffect as Ge, useId as ut, useContext as Ie, useInsertionEffect as Hs, useMemo as Ve, Children as $p, isValidElement as zp, Fragment as Gs, createElement as Bp, forwardRef as qs, Component as jp, useImperativeHandle as _p } from "react";
import { jsx as u, jsxs as b, Fragment as X } from "react/jsx-runtime";
import $ from "clsx";
import Wp from "react-markdown";
import { Vector3 as L, Vector2 as wt, Matrix4 as Qn, Triangle as Qu, Euler as Xo, Quaternion as kr, Mesh as Se, RingGeometry as Up, MeshBasicMaterial as We, DoubleSide as Cn, Group as Ee, EdgesGeometry as Ks, Box3 as zt, SphereGeometry as Vi, CylinderGeometry as Hp, LatheGeometry as Gp, BoxGeometry as Zu, MathUtils as qn, Ray as qp, MeshStandardMaterial as Ju, GreaterDepth as Kp, IncrementWrapStencilOp as ao, BackSide as Xp, AlwaysStencilFunc as Yp, DecrementWrapStencilOp as lo, FrontSide as Qp, LineBasicMaterial as Yt, PlaneGeometry as Wr, BufferGeometry as An, BufferAttribute as Pn, LineSegments as vi, Color as wn, Frustum as Zp, SRGBColorSpace as Jp, WebGLRenderTarget as em, Scene as Yo, OrthographicCamera as tm, ShaderMaterial as ed, DirectionalLight as nm, ShadowMaterial as im, NeutralToneMapping as rm, PCFShadowMap as om, PMREMGenerator as sm, Plane as td, ReplaceStencilOp as co, NotEqualStencilFunc as am, PerspectiveCamera as lm, WebGLRenderer as cm, Raycaster as um, Box2 as dm, Sphere as fm } from "three";
import { OrbitControls as hm } from "three/addons/controls/OrbitControls.js";
import { createPortal as nd } from "react-dom";
import { GLTFLoader as ll } from "three/addons/loaders/GLTFLoader.js";
import { LineMaterial as Qt } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as vt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as vn } from "three/addons/lines/LineSegmentsGeometry.js";
import { RoomEnvironment as pm } from "three/addons/environments/RoomEnvironment.js";
const id = {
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
function mm(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(id, e);
}
const Xs = 0.05, gm = 0.05, xm = 1e-3, ym = 4;
function bm(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Xs);
}
function wm(e, t, n, i) {
  const r = n.attack + n.decay + Xs, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let f = 0; f < s; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function vm(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function km(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Xs));
}
function Nm(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(xm) / Math.log(e.feedback)));
}
let uo = null;
function Mm(e) {
  if (uo)
    return uo;
  const t = e.createGain();
  t.gain.value = ym;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), uo = t, t;
}
function cl(e, t, n) {
  const i = e.currentTime, r = Mm(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? vm(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? bm(e, s, l, c) : wm(e, s, l, c);
  }
  const a = (km(t) + Nm(t.shimmer) + gm) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let Yi = null, Qo = !0, Zo = 1;
function rd(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Sm(e) {
  typeof e == "boolean" && (Qo = e);
}
function Tm(e) {
  Zo = rd(e, Zo);
}
function Cm() {
  if (Yi)
    return Yi;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Yi = new e();
  } catch {
    return null;
  }
  return Yi;
}
function Am(e = "chime", t) {
  if (!Qo || !mm(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Zo * rd(t?.volume, 1);
  if (n === 0)
    return;
  const i = Cm();
  if (!i)
    return;
  const r = id[e];
  if (i.state === "running")
    cl(i, r, n);
  else
    try {
      i.resume().then(() => {
        Qo && i.state === "running" && cl(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Kn = "nurb-sound-enabled", Ys = "nurb-sound-volume", ul = "nurb-completion-sound", Qs = 0.6;
function pn(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Nr(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Zs(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Qs;
}
function _4() {
  const e = pn(ul);
  e !== null && (e === "off" && pn(Kn) === null && Nr(Kn, "off"), Nr(ul, null));
  const t = pn(Kn) !== "off", n = pn(Ys), i = n === null ? Qs : Zs(Number(n));
  return Js(t, i), { enabled: t, volume: i };
}
function W4(e) {
  Nr(Kn, e ? null : "off"), Js(e, Pm());
}
function U4(e) {
  const t = Zs(e);
  Nr(Ys, String(t)), Js(pn(Kn) !== "off", t);
}
function Pm() {
  const e = pn(Ys);
  return e === null ? Qs : Zs(Number(e));
}
function Js(e, t) {
  try {
    Sm(e), Tm(t);
  } catch {
  }
}
function kn(e, t) {
  if (!(typeof window > "u") && pn(Kn) !== "off")
    try {
      Am(e, t);
    } catch {
    }
}
const Jo = "nurb-theme", od = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Em() {
  let e = null;
  try {
    e = localStorage.getItem(Jo);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function es() {
  const e = Em(), t = e === "dark" || e === "system" && !!od?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function H4(e) {
  try {
    e === "system" ? localStorage.removeItem(Jo) : localStorage.setItem(Jo, e);
  } catch {
  }
  es();
}
function G4() {
  es(), od?.addEventListener("change", es);
}
const Nn = () => document.documentElement.dataset.theme === "dark", Dm = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, sd = () => Op(Dm, Nn, () => !1), ee = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, he = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function q4({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = F("idle"), s = I(null);
  j(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = ve(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = ve(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!Rm(l)) throw new Error("clipboard unavailable");
        kn("success"), t?.(l), o("copied");
      } catch (c) {
        kn("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function Rm(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Lm = {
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
function K({ name: e, className: t, ...n }) {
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
      children: Lm[e]
    }
  );
}
const ea = Tn({});
function Ii(e) {
  const t = I(null);
  return t.current === null && (t.current = e()), t.current;
}
const Vm = typeof window < "u", ki = Vm ? Ge : j, Fi = /* @__PURE__ */ Tn(null);
function ta(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Mn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Nt = (e, t, n) => n > t ? t : n < e ? e : n;
function ts(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let En = () => {
}, ct = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (En = (e, t, n) => {
  !e && typeof console < "u" && console.warn(ts(t, n));
}, ct = (e, t, n) => {
  if (!e)
    throw new Error(ts(t, n));
});
const Bt = {}, na = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), ia = (e) => typeof e == "object" && e !== null, ra = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function ad(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const kt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Oi = (...e) => e.reduce((t, n) => (i) => n(t(i))), Zn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Mr {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return ta(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Mn(this.subscriptions, t);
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
const et = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, at = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, ld = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, dl = /* @__PURE__ */ new Set();
function Ur(e, t, n) {
  e || dl.has(t) || (console.warn(ts(t, n)), dl.add(t));
}
const Im = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, cd = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, Fm = 1e-7, Om = 12;
function $m(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = cd(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > Fm && ++a < Om);
  return o;
}
// @__NO_SIDE_EFFECTS__
function $i(e, t, n, i) {
  if (e === t && n === i)
    return kt;
  const r = (s) => $m(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : cd(r(s), t, i);
}
const ud = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, oa = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), dd = /* @__PURE__ */ $i(0.33, 1.53, 0.69, 0.99), sa = /* @__PURE__ */ oa(dd), fd = /* @__PURE__ */ ud(sa), hd = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * sa(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), aa = (e) => 1 - Math.sin(Math.acos(e)), pd = /* @__PURE__ */ oa(aa), md = /* @__PURE__ */ ud(aa), zm = /* @__PURE__ */ $i(0.42, 0, 1, 1), Bm = /* @__PURE__ */ $i(0, 0, 0.58, 1), gd = /* @__PURE__ */ $i(0.42, 0, 0.58, 1), xd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function yd(e, t) {
  return /* @__PURE__ */ xd(e) ? e[Im(0, e.length, t)] : e;
}
const bd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", fl = {
  linear: kt,
  easeIn: zm,
  easeInOut: gd,
  easeOut: Bm,
  circIn: aa,
  circInOut: md,
  circOut: pd,
  backIn: sa,
  backInOut: fd,
  backOut: dd,
  anticipate: hd
}, jm = (e) => typeof e == "string", hl = (e) => {
  if (/* @__PURE__ */ bd(e)) {
    ct(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ $i(t, n, i, r);
  } else if (jm(e))
    return ct(fl[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), fl[e];
  return e;
}, Qi = [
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
function _m(e) {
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
      const p = f && i ? t : n;
      return d && s.add(c), p.add(c), c;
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
const Wm = 40;
function wd(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = Qi.reduce((k, M) => (k[M] = _m(s), k), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = o, g = () => {
    const k = Bt.useManualTiming, M = k ? r.timestamp : performance.now();
    n = !1, k || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(M - r.timestamp, Wm), 1)), r.timestamp = M, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, w = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Qi.reduce((k, M) => {
    const T = o[M];
    return k[M] = (P, C = !1, S = !1) => (n || w(), T.schedule(P, C, S)), k;
  }, {}), cancel: (k) => {
    for (let M = 0; M < Qi.length; M++)
      o[Qi[M]].cancel(k);
  }, state: r, steps: o };
}
const { schedule: ce, cancel: jt, state: Re, steps: fo } = /* @__PURE__ */ wd(typeof requestAnimationFrame < "u" ? requestAnimationFrame : kt, !0);
let fr;
function Um() {
  fr = void 0;
}
const _e = {
  now: () => (fr === void 0 && _e.set(Re.isProcessing || Bt.useManualTiming ? Re.timestamp : performance.now()), fr),
  set: (e) => {
    fr = e, queueMicrotask(Um);
  }
}, Xn = (e) => Math.round(e * 1e5) / 1e5, vd = (e) => (t) => typeof t == "string" && t.startsWith(e), kd = /* @__PURE__ */ vd("--"), Hm = /* @__PURE__ */ vd("var(--"), la = (e) => Hm(e) ? Gm.test(e.split("/*")[0].trim()) : !1, Gm = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function pl(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const ti = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Ni = {
  ...ti,
  transform: (e) => Nt(0, 1, e)
}, Zi = {
  ...ti,
  default: 1
}, ca = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function qm(e) {
  return e == null;
}
const Km = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, ua = (e, t) => (n) => !!(typeof n == "string" && Km.test(n) && n.startsWith(e) || t && !qm(n) && Object.prototype.hasOwnProperty.call(n, t)), Nd = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(ca);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Xm = (e) => Nt(0, 255, e), ho = {
  ...ti,
  transform: (e) => Math.round(Xm(e))
}, mn = {
  test: /* @__PURE__ */ ua("rgb", "red"),
  parse: /* @__PURE__ */ Nd("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + ho.transform(e) + ", " + ho.transform(t) + ", " + ho.transform(n) + ", " + Xn(Ni.transform(i)) + ")"
};
function Ym(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const ns = {
  test: /* @__PURE__ */ ua("#"),
  parse: Ym,
  transform: mn.transform
}, zi = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Ft = /* @__PURE__ */ zi("deg"), Dt = /* @__PURE__ */ zi("%"), W = /* @__PURE__ */ zi("px"), Qm = /* @__PURE__ */ zi("vh"), Zm = /* @__PURE__ */ zi("vw"), ml = {
  ...Dt,
  parse: (e) => Dt.parse(e) / 100,
  transform: (e) => Dt.transform(e * 100)
}, _n = {
  test: /* @__PURE__ */ ua("hsl", "hue"),
  parse: /* @__PURE__ */ Nd("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Dt.transform(Xn(t)) + ", " + Dt.transform(Xn(n)) + ", " + Xn(Ni.transform(i)) + ")"
}, Le = {
  test: (e) => mn.test(e) || ns.test(e) || _n.test(e),
  parse: (e) => mn.test(e) ? mn.parse(e) : _n.test(e) ? _n.parse(e) : ns.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? mn.transform(e) : _n.transform(e),
  getAnimatableNone: (e) => {
    const t = Le.parse(e);
    return t.alpha = 0, Le.transform(t);
  }
}, Jm = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Md = /* @__PURE__ */ new RegExp(ca.source), Sd = /* @__PURE__ */ new RegExp(Jm.source, "i");
function eg(e) {
  return isNaN(e) && typeof e == "string" && (Md.test(e) || Sd.test(e));
}
const Td = "number", Cd = "color", tg = "var", ng = "var(", gl = "${}", ig = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function rg(e) {
  const t = e.toString();
  return Md.test(t) || Sd.test(t);
}
function Mi(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(ig, (l) => (Le.test(l) ? (i.color.push(s), r.push(Cd), n.push(Le.parse(l))) : l.startsWith(ng) ? (i.var.push(s), r.push(tg), n.push(l)) : (i.number.push(s), r.push(Td), n.push(parseFloat(l))), ++s, gl)).split(gl);
  return { values: n, split: a, indexes: i, types: r };
}
function og(e) {
  return Mi(e).values;
}
function Ad({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === Td ? r += Xn(i[s]) : o === Cd ? r += Le.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function sg(e) {
  return Ad(Mi(e));
}
const ag = (e) => typeof e == "number" ? 0 : Le.test(e) ? Le.getAnimatableNone(e) : e, lg = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : ag(e);
function cg(e) {
  const t = Mi(e);
  return Ad(t)(t.values.map((i, r) => lg(i, t.split[r])));
}
const lt = {
  test: eg,
  parse: og,
  createTransformer: sg,
  getAnimatableNone: cg
};
function po(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function ug({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = po(l, a, e + 1 / 3), s = po(l, a, e), o = po(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function Sr(e, t) {
  return (n) => n > 0 ? t : e;
}
const de = (e, t, n) => e + (t - e) * n, mo = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, dg = [ns, mn, _n], fg = (e) => dg.find((t) => t.test(e));
function xl(e) {
  const t = fg(e);
  if (!t)
    return En(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === _n && (n = ug(n)), n;
}
const yl = (e, t) => {
  const n = xl(e), i = xl(t);
  if (!n || !i)
    return Sr(e, t);
  const r = { ...n };
  return (s) => (r.red = mo(n.red, i.red, s), r.green = mo(n.green, i.green, s), r.blue = mo(n.blue, i.blue, s), r.alpha = de(n.alpha, i.alpha, s), mn.transform(r));
}, is = /* @__PURE__ */ new Set(["none", "hidden"]);
function hg(e, t) {
  return is.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function pg(e, t) {
  return (n) => de(e, t, n);
}
function da(e) {
  return typeof e == "number" ? pg : typeof e == "string" ? la(e) ? Sr : Le.test(e) ? yl : xg : Array.isArray(e) ? Pd : typeof e == "object" ? Le.test(e) ? yl : mg : Sr;
}
function Pd(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => da(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function mg(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = da(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function gg(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const xg = (e, t) => {
  const n = lt.createTransformer(t), i = Mi(e), r = Mi(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? is.has(e) && !r.values.length || is.has(t) && !i.values.length ? hg(e, t) : Oi(Pd(gg(i, r), r.values), n) : (En(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Sr(e, t));
}, bl = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function yg(e, t) {
  const n = bl.exec(e);
  if (!n)
    return;
  const i = bl.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => Xn(de(s, o, a)) + r;
}
function fa(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return de(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = yg(e, t);
    if (r)
      return r;
  }
  return da(e)(e, t);
}
const bg = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ce.update(t, n),
    stop: () => jt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Re.isProcessing ? Re.timestamp : _e.now()
  };
}, Ed = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, ha = 2e4;
function pa(e, t = 50, n = ha, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Dd(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(pa(i), ha);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ at(r)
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
function rs(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const wg = 12;
function vg(e, t, n) {
  let i = n;
  for (let r = 1; r < wg; r++)
    i = i - e(i) / t(i);
  return i;
}
const go = 1e-3;
function kg({ duration: e = we.duration, bounce: t = we.bounce, velocity: n = we.velocity, mass: i = we.mass }) {
  let r, s;
  En(e <= /* @__PURE__ */ et(we.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = Nt(we.minDamping, we.maxDamping, o), e = Nt(we.minDuration, we.maxDuration, /* @__PURE__ */ at(e)), o < 1 ? (r = (c) => {
    const d = c * o, f = d * e, h = d - n, p = rs(c, o), m = Math.exp(-f);
    return go - h / p * m;
  }, s = (c) => {
    const f = c * o * e, h = f * n + n, p = o * o * c * c * e, m = Math.exp(-f), g = rs(c * c, o);
    return (-r(c) + go > 0 ? -1 : 1) * ((h - p) * m) / g;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -go + d * f;
  }, s = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = vg(r, s, a);
  if (e = /* @__PURE__ */ et(e), isNaN(l))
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
const Rd = ["duration", "bounce"], Ld = ["stiffness", "damping", "mass"];
function Tr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Ng(e) {
  let t = {
    velocity: we.velocity,
    stiffness: we.stiffness,
    damping: we.damping,
    mass: we.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Tr(e, Ld) && Tr(e, Rd))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * Nt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: we.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = kg({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: we.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Si(e = we.visualDuration, t = we.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = Ng({
    ...n,
    velocity: -/* @__PURE__ */ at(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(o * l)), p = /* @__PURE__ */ at(Math.sqrt(o / l)), m = h * p, g = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, w = () => {
    const C = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (C ? we.restSpeed.granular : we.restSpeed.default), g.restDelta = n.restDelta || (C ? we.restDelta.granular : we.restDelta.default);
  };
  w();
  let y, N, k;
  if (h < 1) {
    const C = rs(p, h), S = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    k = () => {
      S.A = (g.velocity + m * g.delta) / C, S.sinC = m * S.A + g.delta * C, S.cosC = m * g.delta - S.A * C;
    };
    const R = (v) => {
      v !== S.t && (S.t = v, S.env = Math.exp(-m * v), S.sin = Math.sin(C * v), S.cos = Math.cos(C * v));
    };
    y = (v) => (R(v), g.target - S.env * (S.A * S.sin + g.delta * S.cos)), N = (v) => (R(v), S.env * (S.sinC * S.sin + S.cosC * S.cos));
  } else if (h === 1) {
    y = (S) => g.target - Math.exp(-p * S) * (g.delta + (g.velocity + p * g.delta) * S);
    const C = { C: 0 };
    k = () => {
      C.C = g.velocity + p * g.delta;
    }, N = (S) => Math.exp(-p * S) * (p * C.C * S - g.velocity);
  } else {
    const C = p * Math.sqrt(h * h - 1);
    y = (R) => {
      const v = Math.exp(-m * R), z = Math.min(C * R, 300);
      return g.target - v * ((g.velocity + m * g.delta) * Math.sinh(z) + C * g.delta * Math.cosh(z)) / C;
    };
    const S = { P: 0, sinh: 0, cosh: 0 };
    k = () => {
      S.P = (g.velocity + m * g.delta) / C, S.sinh = m * S.P - g.delta * C, S.cosh = m * g.delta - S.P * C;
    }, N = (R) => {
      const v = Math.exp(-m * R), z = Math.min(C * R, 300);
      return v * (S.sinh * Math.sinh(z) + S.cosh * Math.cosh(z));
    };
  }
  k();
  const M = !Tr(n, Ld) && Tr(n, Rd), T = f && c || null, P = {
    calculatedDuration: T,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, S) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = M ? 0 : -/* @__PURE__ */ at(S), n.restSpeed && n.restDelta || w(), P.calculatedDuration = T, s.done = !1, k();
    },
    velocity: (C) => /* @__PURE__ */ et(N(C)),
    next: (C) => {
      const S = y(C);
      if (f)
        s.done = C >= c;
      else {
        const R = /* @__PURE__ */ et(N(C));
        s.done = Math.abs(R) <= g.restSpeed && Math.abs(g.target - S) <= g.restDelta;
      }
      return s.value = s.done ? g.target : S, s;
    },
    toString: () => {
      const C = Math.min(pa(P), ha), S = Ed((R) => P.next(C * R).value, C, 30);
      return C + "ms " + S;
    },
    toTransition: () => {
    }
  };
  return P;
}
Si.applyToOptions = (e) => {
  const t = Dd(e, 100, Si);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ et(t.duration), e.type = "keyframes", e;
};
function os({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (C) => C < a || C > l, m = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let g = n * t;
  const w = f + g, y = o === void 0 ? w : o(w);
  y !== w && (g = y - f);
  const N = (C) => -g * Math.exp(-C / i), k = (C) => {
    const S = N(C);
    h.done = Math.abs(S) <= c, h.value = h.done ? y : y + S;
  };
  let M, T;
  const P = (C) => {
    p(h.value) && (M = C, T = Si({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -N(C) / i * 1e3,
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
      return !T && M === void 0 && (S = !0, k(C), P(C)), M !== void 0 && C >= M ? T.next(C - M) : (!S && k(C), h);
    }
  };
}
function Mg(e, t, n) {
  const i = [], r = n || Bt.mix || fa, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || kt : t;
      a = Oi(l, a);
    }
    i.push(a);
  }
  return i;
}
function Vd(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (ct(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Mg(t, i, r), l = a.length, c = (d) => {
    if (o && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ Zn(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(Nt(e[0], e[s - 1], d)) : c;
}
function Id(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Zn(0, t, i);
    e.push(de(n, 1, r));
  }
}
function Fd(e) {
  const t = [0];
  return Id(t, e.length - 1), t;
}
function Sg(e, t) {
  return e.map((n) => n * t);
}
function Tg(e, t) {
  return e.map(() => t || gd).splice(0, e.length - 1);
}
function Wn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ xd(i) ? i.map(hl) : hl(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (Bt.mix || fa)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (s.value = d ? d(r(e > 0 ? Nt(0, 1, f / e) : 1)) : c, s.done = f >= e, s)
    };
  }
  const o = Sg(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Fd(t),
    e
  ), a = Vd(o, t, {
    ease: Array.isArray(r) ? r : Tg(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const Cg = 5;
function Ag(e, t, n) {
  const i = Math.max(t - Cg, 0);
  return /* @__PURE__ */ ld(n - e(i), t - i);
}
function Pg(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Ag((i) => e.next(i).value, t, e.next(t).value);
}
const Eg = (e) => e !== null;
function Hr(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(Eg), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const Dg = {
  decay: os,
  inertia: os,
  tween: Wn,
  keyframes: Wn,
  spring: Si
};
function Od(e) {
  typeof e.type == "string" && (e.type = Dg[e.type]);
}
function $d(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: _e.now(),
    frameTimestamp: Re.timestamp,
    frameIsProcessing: Re.isProcessing
  };
}
function zd(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...$d("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Rg(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...$d("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class ma {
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
const Lg = (e) => e / 100;
class Cr extends ma {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== _e.now() && this.tick(_e.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), zd(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Od(t);
    const { type: n = Wn, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Wn;
    process.env.NODE_ENV !== "production" && l !== Wn && ct(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Wn && typeof a[0] != "number" && (this.mixKeyframes = Oi(Lg, fa(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = pa(c));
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
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: p, type: m, onUpdate: g, finalKeyframe: w } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const y = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), N = this.playbackSpeed >= 0 ? y < 0 : y > r;
    this.currentTime = Math.max(y, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let k = this.currentTime, M = i;
    if (f) {
      const S = Math.min(this.currentTime, r) / a;
      let R = Math.floor(S), v = S % 1;
      !v && S >= 1 && (v = 1), v === 1 && R--, R = Math.min(R, f + 1), R % 2 && (h === "reverse" ? (v = 1 - v, p && (v -= p / a)) : h === "mirror" && (M = o)), k = Nt(0, 1, v) * a;
    }
    let T;
    N ? (this.delayState.value = d[0], T = this.delayState) : T = M.next(k), s && !N && (T.value = s(T.value));
    let { done: P } = T;
    !N && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return C && m !== os && (T.value = Hr(d, this.options, w, this.speed)), g && g(T.value), C && this.finish(), T;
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
    return /* @__PURE__ */ at(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ at(t);
  }
  get time() {
    return /* @__PURE__ */ at(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ et(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Pg(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(_e.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ at(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = bg, startTime: n } = this.options;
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
const Vg = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Ig(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(ca) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = Vg.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const Fg = /\b([a-z-]*)\(.*?\)/gu, ss = {
  ...lt,
  getAnimatableNone: (e) => {
    const t = e.match(Fg);
    return t ? t.map(Ig).join(" ") : e;
  }
}, as = {
  ...lt,
  getAnimatableNone: (e) => {
    const t = lt.parse(e);
    return lt.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, wl = {
  ...ti,
  transform: Math.round
}, ls = {
  rotate: Ft,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Ft,
  rotateX: Ft,
  rotateY: Ft,
  rotateZ: Ft,
  scale: Zi,
  scaleX: Zi,
  scaleY: Zi,
  scaleZ: Zi,
  skew: Ft,
  skewX: Ft,
  skewY: Ft,
  distance: W,
  translateX: W,
  translateY: W,
  translateZ: W,
  x: W,
  y: W,
  z: W,
  perspective: W,
  transformPerspective: W,
  opacity: Ni,
  originX: ml,
  originY: ml,
  originZ: W
}, Rt = {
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
  ...ls,
  zIndex: wl,
  // SVG
  fillOpacity: Ni,
  strokeOpacity: Ni,
  numOctaves: wl
}, Og = {
  ...Rt,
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
  filter: ss,
  WebkitFilter: ss,
  mask: as,
  WebkitMask: as
}, Bd = (e) => Og[e], $g = /* @__PURE__ */ new Set([ss, as]);
function ga(e, t) {
  let n = Bd(e);
  return $g.has(n) || (n = lt), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function zg(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const gn = (e) => e * 180 / Math.PI, cs = (e) => {
  const t = gn(Math.atan2(e[1], e[0]));
  return us(t);
}, Bg = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: cs,
  rotateZ: cs,
  skewX: (e) => gn(Math.atan(e[1])),
  skewY: (e) => gn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, us = (e) => (e = e % 360, e < 0 && (e += 360), e), vl = cs, kl = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Nl = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), jg = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: kl,
  scaleY: Nl,
  scale: (e) => (kl(e) + Nl(e)) / 2,
  rotateX: (e) => us(gn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => us(gn(Math.atan2(-e[2], e[0]))),
  rotateZ: vl,
  rotate: vl,
  skewX: (e) => gn(Math.atan(e[4])),
  skewY: (e) => gn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function ds(e) {
  return e.includes("scale") ? 1 : 0;
}
function fs(e, t) {
  if (!e || e === "none")
    return ds(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = jg, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Bg, r = a;
  }
  if (!r)
    return ds(t);
  const s = i[t], o = r[1].split(",").map(_g);
  return typeof s == "function" ? s(o) : o[s];
}
const jd = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return fs(n, t);
};
function _g(e) {
  return parseFloat(e.trim());
}
const Zt = [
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
], Ut = /* @__PURE__ */ new Set([...Zt, "pathRotation"]), Ml = (e) => e === ti || e === W, Wg = /* @__PURE__ */ new Set(["x", "y", "z"]), Ug = Zt.filter((e) => !Wg.has(e));
function Hg(e) {
  const t = [];
  return Ug.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const Gg = /* @__PURE__ */ new Set(["bottom", "right"]);
function Sl(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const xn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Sl(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Sl(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => fs(e, "x"),
  y: ({ transform: e }) => fs(e, "y")
};
xn.translateX = xn.x;
xn.translateY = xn.y;
const yn = /* @__PURE__ */ new Set();
let hs = !1, ps = !1, ms = !1;
function _d() {
  if (ps) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    yn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), Gg.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = Hg(r);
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
  ps = !1, hs = !1, yn.forEach((e) => e.complete(ms)), yn.clear();
}
function Wd() {
  yn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (ps = !0);
  });
}
function qg() {
  ms = !0, Wd(), _d(), ms = !1;
}
function Kg(e, t, n) {
  if (typeof e == "string") {
    if (na(e) || ra(e))
      return parseFloat(e);
    if (!lt.test(e) && lt.test(n))
      return ga(t, n);
  }
  return e ?? void 0;
}
class xa {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (yn.add(this), hs || (hs = !0, ce.read(Wd), ce.resolveKeyframes(_d))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = Kg(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    zg(t);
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
const ya = (e) => e.startsWith("--");
function Ud(e, t, n) {
  ya(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Xg = {};
function Hd(e, t) {
  const n = /* @__PURE__ */ ad(e);
  return () => Xg[t] ?? n();
}
const Yg = /* @__PURE__ */ Hd(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Gd = /* @__PURE__ */ Hd(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), mi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Tl = {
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
function qd(e, t) {
  if (e)
    return typeof e == "function" ? Gd() ? Ed(e, t) : "ease-out" : /* @__PURE__ */ bd(e) ? mi(e) : Array.isArray(e) ? e.map((n) => qd(n, t) || Tl.easeOut) : Tl[e];
}
function Qg(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = qd(a, r);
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
function ba(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Zg({ type: e, ...t }) {
  return ba(e) && Gd() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Kd extends ma {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, ct(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = Zg(t);
    this.animation = Qg(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const d = Hr(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), Ud(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, zd(this, t, c);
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
    return /* @__PURE__ */ at(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ at(t);
  }
  get time() {
    return /* @__PURE__ */ at(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ et(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Yg() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), kt) : r(this);
  }
}
const Xd = {
  anticipate: hd,
  backInOut: fd,
  circInOut: md
};
function Jg(e) {
  return e in Xd;
}
function e0(e) {
  typeof e.ease == "string" && Jg(e.ease) && (e.ease = Xd[e.ease]);
}
const xo = 10;
class t0 extends Kd {
  constructor(t) {
    e0(t), Od(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Cr({
      ...o,
      autoplay: !1
    }), l = Math.max(xo, _e.now() - this.startTime), c = Nt(0, xo, l - xo), d = a.sample(l).value, { name: f } = this.options;
    s && f && Ud(s, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const Cl = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(lt.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function n0(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function i0(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = Cl(r, t), a = Cl(s, t);
  return !o || !a ? (o !== a && En(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : n0(e) || (n === "spring" || ba(n)) && i;
}
function gs(e) {
  e.duration = 0, e.type = "keyframes";
}
const xs = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), r0 = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function o0(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && r0.test(e[t]))
      return !0;
  return !1;
}
const Al = /* @__PURE__ */ new Set([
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
]), s0 = /* @__PURE__ */ ad(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function a0(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(xs.has(n) || Al.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return s0() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (xs.has(n) || Al.has(n) && o0(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const l0 = 40;
class c0 extends ma {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = _e.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || xa;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, o, !d), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = _e.now();
    let f = !0;
    i0(t, s, o, a) || (f = !1, (Bt.instantAnimations || !l) && d?.(Hr(t, i, n)), t[0] = t[t.length - 1], gs(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > l0 ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !c && a0(i);
    let g;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new t0(i);
      } catch {
        g = new Cr(i);
      }
    } else
      g = new Cr(i);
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
    return this._animation || (this.keyframeResolver?.resume(), qg()), this._animation;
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
class u0 {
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
    return Pl(this.animations, "duration");
  }
  get iterationDuration() {
    return Pl(this.animations, "iterationDuration");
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
function Pl(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class d0 extends u0 {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Yd(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const El = 30, f0 = (e) => !isNaN(parseFloat(e)), gi = {
  current: void 0
};
class xi {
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
    this.current = t, this.updatedAt = _e.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = f0(this.current));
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
    return process.env.NODE_ENV !== "production" && Ur(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Mr())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Mr(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return gi.current && gi.current.push(this), this.current;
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
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > El)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, El);
    return /* @__PURE__ */ ld(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function _t(e, t) {
  return new xi(e, t);
}
function Qd(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function wa(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Qd(n, e) : n;
}
const h0 = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, p0 = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), m0 = {
  type: "keyframes",
  duration: 0.8
}, g0 = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, x0 = (e, { keyframes: t }) => t.length > 2 ? m0 : Ut.has(e) ? e.startsWith("scale") ? p0(t[1]) : h0 : g0, y0 = /* @__PURE__ */ new Set([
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
function b0(e) {
  for (const t in e)
    if (!y0.has(t))
      return !0;
  return !1;
}
const Gr = (e, t, n, i = {}, r, s) => (o) => {
  const a = wa(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ et(l);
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
  b0(a) || Object.assign(d, x0(e, d)), d.duration && (d.duration = /* @__PURE__ */ et(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ et(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (gs(d), d.delay === 0 && (f = !0)), (Bt.instantAnimations || Bt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, gs(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !s && t.get() !== void 0) {
    const h = Hr(d.keyframes, a);
    if (h !== void 0) {
      ce.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Cr(d) : new c0(d);
}, w0 = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function v0(e) {
  const t = w0.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const k0 = 4;
function Zd(e, t, n = 1) {
  ct(n <= k0, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = v0(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return na(o) ? parseFloat(o) : o;
  }
  return la(r) ? Zd(r, t, n + 1) : r;
}
function Dl(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function va(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = Dl(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = Dl(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function bn(e, t, n) {
  const i = e.getProps();
  return va(i, t, n !== void 0 ? n : i.custom, e);
}
const ka = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Zt
]), ys = (e) => Array.isArray(e);
function N0(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, _t(n));
}
function M0(e) {
  return ys(e) ? e[e.length - 1] || 0 : e;
}
function S0(e, t) {
  const n = bn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = M0(s[o]);
    N0(e, o, a);
  }
}
const Fe = (e) => !!(e && e.getVelocity);
function T0(e) {
  return !!(Fe(e) && e.add);
}
function bs(e, t) {
  const n = e.getValue("willChange");
  if (T0(n))
    return n.add(t);
  if (!n && Bt.WillChange) {
    const i = new Bt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Bi(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const C0 = "framerAppearId", Jd = "data-" + Bi(C0);
function ef(e) {
  return e.props[Jd];
}
const A0 = typeof window < "u";
function P0({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function tf(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Qd(s, l) : l;
  const c = s?.reduceMotion, d = s?.skipAnimations;
  i && (s = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = s?.path;
  p && p.animateVisualElement(e, a, s, n, f);
  for (const m in a) {
    const g = e.getValue(m, e.latestValues[m] ?? null), w = a[m];
    if (w === void 0 || h && P0(h, m))
      continue;
    const y = {
      delay: n,
      ...wa(s || {}, m)
    };
    d && (y.skipAnimations = !0);
    const N = g.get();
    if (N !== void 0 && !g.isAnimating() && !Array.isArray(w) && w === N && !y.velocity) {
      ce.update(() => g.set(w));
      continue;
    }
    let k = !1;
    if (A0 && window.MotionHandoffAnimation) {
      const P = ef(e);
      if (P) {
        const C = window.MotionHandoffAnimation(P, m, ce);
        C !== null && (y.startTime = C, k = !0);
      }
    }
    bs(e, m);
    const M = c ?? e.shouldReduceMotion;
    g.start(Gr(m, g, w, M && ka.has(m) ? { type: !1 } : y, e, k));
    const T = g.animation;
    T && f.push(T);
  }
  if (o) {
    const m = () => ce.update(() => {
      o && S0(e, o);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function ws(e, t, n = {}) {
  const i = bn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(tf(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return E0(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function E0(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(ws(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + Yd(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function D0(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => ws(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = ws(e, t, n);
  else {
    const r = typeof t == "function" ? bn(e, t, n.custom) : t;
    i = Promise.all(tf(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const R0 = {
  test: (e) => e === "auto",
  parse: (e) => e
}, L0 = (e) => (t) => t.test(e), V0 = [ti, W, Dt, Ft, Zm, Qm, R0], Rl = (e) => V0.find(L0(e));
function I0(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ra(e) : !0;
}
const F0 = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function O0(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !F0.has(s) && rg(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = ga(n, r));
}
class nf extends xa {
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
      if (typeof f == "string" && (f = f.trim(), la(f))) {
        const h = Zd(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !ka.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = Rl(r), a = Rl(s), l = pl(r), c = pl(s);
    if (l !== c && xn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (Ml(o) && Ml(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else xn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || I0(t[r])) && i.push(r);
    i.length && O0(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return xn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Na = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Ma = [];
function $0(e) {
  ct(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), rf(e), Ma.unshift(e);
}
function rf(e) {
  Mn(Ma, e);
}
function z0(e) {
  return Ma.find((t) => t.test(e));
}
function of(e, t, n = {}, i) {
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
    d.start(Gr(l, d, c, o && ka.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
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
function sf(e, t, n, i, r) {
  return of((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = B0(l) ?? e.read(t, s, l), ct(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = _t(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function B0(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Yn(e) {
  return ia(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function ni(e) {
  return ia(e) && "ownerSVGElement" in e;
}
const Wt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Sa(e, t, n) {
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
class j0 {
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
function Ta(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new j0(t);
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
const _0 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Ll = {};
function W0(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Ll[o] || (Ll[o] = (_0[o] || o) + "(")) + Wt(a, ls[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Wt(r, ls.pathRotation) + ")"), t || "none";
}
const U0 = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), yo = (e, t) => Wt(e.get(t)?.get(), Rt[t]), Ca = (e, t, n, i) => {
  let r, s;
  if (Ut.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => Zt.indexOf(a) - Zt.indexOf(l)));
    }
    t.get("transform") || (!Yn(e) && !t.get("transformBox") && Ca(e, t, "transformBox", new xi("fill-box")), t.set("transform", new xi("none"), () => {
      e.style.transform = W0(t);
    })), s = t.get("transform");
  } else U0.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new xi(""), () => {
    const o = yo(t, "originX") ?? "50%", a = yo(t, "originY") ?? "50%", l = yo(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : ya(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Wt(i.get(), Rt[n]);
  };
  return t.set(n, i, r, s);
}, H0 = (e) => Yn(e) || ni(e), af = (e, t) => {
  if (Ut.has(t))
    return jd(e, t);
  const n = getComputedStyle(e), i = ya(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, G0 = /* @__PURE__ */ Ta(Ca, {
  test: H0,
  read: af
}), q0 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, K0 = Zt.length;
function X0(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < K0; o++) {
    const a = Zt[o], l = e[a];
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
      const d = Wt(l, Rt[a]);
      if (!c) {
        r = !1;
        const f = q0[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Wt(s, Rt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Aa(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Ut.has(l)) {
      o = !0;
      continue;
    } else if (kd(l)) {
      r[l] = c;
      continue;
    } else {
      const d = Wt(c, Rt[l]);
      l.startsWith("origin") ? (a = !0, s[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (o || n ? i.transform = X0(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = s;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const Y0 = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Q0 = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Z0(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? Y0 : Q0;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const Pa = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function lf(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Aa(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of Pa)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && Z0(f, r, s, o, !1);
}
function J0(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Vl = (e, t, n, i, r = n) => {
  const s = J0(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = Bi(r));
  const o = Rt[n] || Rt[r], a = s ? () => {
    e[r] = Wt(i.get(), Rt[n]);
  } : () => {
    const l = Wt(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function ex(e, t, n, i) {
  return ce.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new xi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const tx = (e, t, n, i) => n.startsWith("path") ? ex(e, t, n, i) : n.startsWith("attr") ? Vl(e, t, n, i, cf(n)) : (n in e.style ? Ca : Vl)(e, t, n, i), nx = (e, t) => Ut.has(t) ? Rt[t]?.default || 0 : Pa.includes(t) ? af(e, t) : (t = cf(t), e.getAttribute(Bi(t)) ?? e.getAttribute(t) ?? void 0), ix = /* @__PURE__ */ Ta(tx, {
  test: ni,
  read: nx
});
function cf(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function uf({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function rx({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function ox(e, t) {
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
function bo(e) {
  return e === void 0 || e === 1;
}
function vs({ scale: e, scaleX: t, scaleY: n }) {
  return !bo(e) || !bo(t) || !bo(n);
}
function dn(e) {
  return vs(e) || df(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function df(e) {
  return Il(e.x) || Il(e.y);
}
function Il(e) {
  return e && e !== "0%";
}
function Ar(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Fl(e, t, n, i, r) {
  return r !== void 0 && (e = Ar(e, r, i)), Ar(e, n, i) + t;
}
function ks(e, t = 0, n = 1, i, r) {
  e.min = Fl(e.min, t, n, i, r), e.max = Fl(e.max, t, n, i, r);
}
function ff(e, { x: t, y: n }) {
  ks(e.x, t.translate, t.scale, t.originPoint), ks(e.y, n.translate, n.scale, n.originPoint);
}
const Ol = 0.999999999999, $l = 1.0000000000001;
function sx(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (Et(e.x, -s.scroll.offset.x), Et(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, ff(e, o)), i && dn(s.latestValues) && hr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < $l && t.x > Ol && (t.x = 1), t.y < $l && t.y > Ol && (t.y = 1);
}
function Et(e, t) {
  e.min += t, e.max += t;
}
function zl(e, t, n, i, r = 0.5) {
  const s = de(e.min, e.max, r);
  ks(e, t, n, s, i);
}
function Bl(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function hr(e, t, n) {
  const i = n ?? e;
  zl(e.x, Bl(t.x, i.x), t.scaleX, t.scale, t.originX), zl(e.y, Bl(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ea(e, t) {
  return uf(ox(e.getBoundingClientRect(), t));
}
function ax(e, t, n) {
  const i = Ea(e, n), { scroll: r } = t;
  return r && (Et(i.x, r.offset.x), Et(i.y, r.offset.y)), i;
}
const lx = {}, cx = (e) => ni(e) ? ix : G0;
class ux {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = nf;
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
    return Ea(this.current);
  }
  getProps() {
    return lx;
  }
}
function dx(e, t, n, i) {
  if (i)
    return of((s) => i.getValue(s, null), t, n, i);
  const r = cx(e);
  return sf(r, e, t, n, new ux(r, e));
}
const fx = /* @__PURE__ */ Ta((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => ia(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Da } = /* @__PURE__ */ wd(queueMicrotask, !1), yt = {
  x: !1,
  y: !1
};
function hf() {
  return yt.x || yt.y;
}
function hx(e) {
  return e === "x" || e === "y" ? yt[e] ? null : (yt[e] = !0, () => {
    yt[e] = !1;
  }) : yt.x || yt.y ? null : (yt.x = yt.y = !0, () => {
    yt.x = yt.y = !1;
  });
}
function pf(e, t) {
  const n = Sa(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function px(e) {
  return !(e.pointerType === "touch" || hf());
}
function mx(e, t, n = {}) {
  const [i, r, s] = pf(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const d = () => {
      o.removeEventListener("pointerleave", m);
    }, f = (w) => {
      c && (c(w), c = void 0), d();
    }, h = (w) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(w));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, m = (w) => {
      if (w.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(w);
      }
    }, g = (w) => {
      if (!px(w))
        return;
      l = !1;
      const y = t(o, w);
      typeof y == "function" && (c = y, o.addEventListener("pointerleave", m, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", p, r);
  }), s;
}
const mf = (e, t) => t ? e === t ? !0 : mf(e, t.parentElement) : !1, Ra = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, gx = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function xx(e) {
  return gx.has(e.tagName) || e.isContentEditable === !0;
}
const yx = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function bx(e) {
  return yx.has(e.tagName) || e.isContentEditable === !0;
}
const pr = /* @__PURE__ */ new WeakSet();
function jl(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function wo(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const wx = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = jl(() => {
    if (pr.has(n))
      return;
    wo(n, "down");
    const r = jl(() => {
      wo(n, "up");
    }), s = () => wo(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function _l(e) {
  return Ra(e) && !hf();
}
const Wl = /* @__PURE__ */ new WeakSet();
function vx(e, t, n = {}) {
  const [i, r, s] = pf(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!_l(a) || Wl.has(a))
      return;
    pr.add(l), n.stopPropagation && Wl.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (m, g) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), pr.has(l) && pr.delete(l), _l(m) && typeof c == "function" && c(m, { success: g });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || mf(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), Yn(a) && (a.addEventListener("focus", (c) => wx(c, r)), !xx(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const mr = /* @__PURE__ */ new WeakMap();
let gr;
const gf = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : ni(i) && "getBBox" in i ? i.getBBox()[t] : i[n], kx = /* @__PURE__ */ gf("inline", "width", "offsetWidth"), Nx = /* @__PURE__ */ gf("block", "height", "offsetHeight");
function Mx({ target: e, borderBoxSize: t }) {
  mr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return kx(e, t);
      },
      get height() {
        return Nx(e, t);
      }
    });
  });
}
function Sx(e) {
  e.forEach(Mx);
}
function Tx() {
  typeof ResizeObserver > "u" || (gr = new ResizeObserver(Sx));
}
function Cx(e, t) {
  gr || Tx();
  const n = Sa(e);
  return n.forEach((i) => {
    let r = mr.get(i);
    r || (r = /* @__PURE__ */ new Set(), mr.set(i, r)), r.add(t), gr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = mr.get(i);
      r?.delete(t), r?.size || gr?.unobserve(i);
    });
  };
}
const xr = /* @__PURE__ */ new Set();
let Un;
function Ax() {
  Un = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    xr.forEach((t) => t(e));
  }, window.addEventListener("resize", Un);
}
function Px(e) {
  return xr.add(e), Un || Ax(), () => {
    xr.delete(e), !xr.size && typeof Un == "function" && (window.removeEventListener("resize", Un), Un = void 0);
  };
}
function Ul(e, t) {
  return typeof e == "function" ? Px(e) : Cx(e, t);
}
function Ex(e) {
  return ni(e) && e.tagName === "svg";
}
function Dx(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = Vd(r, s, o);
  return t ? a(i) : a;
}
const Hl = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Hn = () => ({
  x: Hl(),
  y: Hl()
}), Gl = () => ({ min: 0, max: 0 }), De = () => ({
  x: Gl(),
  y: Gl()
}), xf = /* @__PURE__ */ new WeakMap();
function qr(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Ti(e) {
  return typeof e == "string" || Array.isArray(e);
}
const La = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Pr = ["initial", ...La];
function Kr(e) {
  if (qr(e.animate))
    return !0;
  for (let t = 0; t < Pr.length; t++)
    if (Ti(e[Pr[t]]))
      return !0;
  return !1;
}
function yf(e) {
  return !!(Kr(e) || e.variants);
}
function Rx(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Fe(r))
      e.addValue(i, r);
    else if (Fe(s))
      e.addValue(i, _t(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, _t(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Er = { current: null }, Va = { current: !1 }, Lx = typeof window < "u";
function bf() {
  if (Va.current = !0, !!Lx)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Er.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Er.current = !1;
}
const ql = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Dr = {};
function wf(e) {
  Dr = e;
}
function Vx() {
  return Dr;
}
class Ix {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = xa, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = _e.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ce.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = Kr(n), this.isVariantNode = yf(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && Fe(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, xf.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Va.current || bf(), this.shouldReduceMotion = Er.current), process.env.NODE_ENV !== "production" && Ur(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), jt(this.notifyUpdate), jt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && xs.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Kd({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ et(d)
      }), h = o(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = Ut.has(t);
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
    for (t in Dr) {
      const n = Dr[t];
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
    for (let i = 0; i < ql.length; i++) {
      const r = ql[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = Rx(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = _t(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (na(i) || ra(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !lt.test(i) && lt.test(n) && (i = ga(t, n))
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
      const s = va(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Fe(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Mr()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Da.render(this.render);
  }
}
class vf extends Ix {
  constructor() {
    super(...arguments), this.KeyframeResolver = nf;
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
class Jt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function kf(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function Kl(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const ui = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (W.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Kl(e, t.target.x), i = Kl(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, Fx = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = lt.parse(e);
    if (r.length > 5)
      return i;
    const s = lt.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = de(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, Ns = {
  borderRadius: {
    ...ui,
    applyTo: [...Na]
  },
  borderTopLeftRadius: ui,
  borderTopRightRadius: ui,
  borderBottomLeftRadius: ui,
  borderBottomRightRadius: ui,
  boxShadow: Fx
};
function Nf(e, { layout: t, layoutId: n }) {
  return Ut.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Ns[e] || e === "opacity");
}
function Ia(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Fe(i[o]) || r && Fe(r[o]) || Nf(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function Ox(e) {
  return window.getComputedStyle(e);
}
class $x extends vf {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = kf;
  }
  mount(t) {
    ct(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Ut.has(n))
      return this.projection?.isProjecting ? ds(n) : jd(t, n);
    {
      const i = Ox(t), r = (kd(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Ea(t, n);
  }
  build(t, n, i) {
    Aa(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Ia(t, n, i);
  }
}
const Mf = /* @__PURE__ */ new Set([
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
]), Sf = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function zx(e, t, n, i) {
  kf(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Mf.has(r) ? r : Bi(r), t.attrs[r]);
}
function Tf(e, t, n) {
  const i = Ia(e, t, n);
  for (const r in e)
    if (Fe(e[r]) || Fe(t[r])) {
      const s = Zt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class Bx extends vf {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = De;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Ut.has(n)) {
      const i = Bd(n);
      return i && i.default || 0;
    }
    if (Pa.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Mf.has(n) ? n : Bi(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Tf(t, n, i);
  }
  build(t, n, i) {
    lf(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    zx(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Sf(t.tagName), super.mount(t);
  }
}
const jx = Pr.length;
function Cf(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Cf(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < jx; n++) {
    const i = Pr[n], r = e.props[i];
    (Ti(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Af(e, t) {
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
const _x = [...La].reverse(), Wx = La.length;
function Ux(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => D0(e, n, i)));
}
function Hx(e) {
  let t = Ux(e), n = Xl(), i = !0, r = !1;
  const s = (c) => (d, f) => {
    const h = bn(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: p, transitionEnd: m, ...g } = h;
      d = { ...d, ...g, ...m };
    }
    return d;
  };
  function o(c) {
    t = c(e);
  }
  function a(c) {
    const { props: d } = e, f = Cf(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let y = 0; y < Wx; y++) {
      const N = _x[y], k = n[N], M = d[N] !== void 0 ? d[N] : f[N], T = Ti(M), P = N === c ? k.isActive : null;
      P === !1 && (g = y);
      let C = M === f[N] && M !== d[N] && T;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), k.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !k.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !M && !k.prevProp || // Or if the prop doesn't define an animation
      qr(M) || typeof M == "boolean")
        continue;
      if (N === "exit" && k.isActive && P !== !0) {
        k.prevResolvedValues && (m = {
          ...m,
          ...k.prevResolvedValues
        });
        continue;
      }
      const S = Gx(k.prevProp, M);
      let R = S || // If we're making this variant active, we want to always make it active
      N === c && k.isActive && !C && T || // If we removed a higher-priority variant (i is in reverse order)
      y > g && T, v = !1;
      const z = Array.isArray(M) ? M : [M];
      let U = z.reduce(s(N), {});
      P === !1 && (U = {});
      const { prevResolvedValues: B = {} } = k, re = {
        ...B,
        ...U
      }, _ = (H) => {
        R = !0, p.has(H) && (v = !0, p.delete(H)), k.needsAnimating[H] = !0;
        const V = e.getValue(H);
        V && (V.liveStyle = !1);
      };
      for (const H in re) {
        const V = U[H], Q = B[H];
        if (m.hasOwnProperty(H))
          continue;
        let se = !1;
        ys(V) && ys(Q) ? se = !Af(V, Q) || S : se = V !== Q, se ? V != null ? _(H) : p.add(H) : V !== void 0 && p.has(H) ? _(H) : k.protectedKeys[H] = !0;
      }
      k.prevProp = M, k.prevResolvedValues = U, k.isActive && (m = { ...m, ...U }), (i || r) && e.blockInitialAnimation && (R = !1);
      const oe = C && S;
      R && (!oe || v) && h.push(...z.map((H) => {
        const V = { type: N };
        if (typeof H == "string" && (i || r) && !oe && e.manuallyAnimateOnMount && e.parent) {
          const { parent: Q } = e, se = bn(Q, H);
          if (Q.enteringChildren && se) {
            const { delayChildren: pe } = se.transition || {};
            V.delay = Yd(Q.enteringChildren, e, pe);
          }
        }
        return {
          animation: H,
          options: V
        };
      }));
    }
    if (p.size) {
      const y = {};
      if (typeof d.initial != "boolean") {
        const N = bn(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        N && N.transition && (y.transition = N.transition);
      }
      p.forEach((N) => {
        const k = e.getBaseTarget(N), M = e.getValue(N);
        M && (M.liveStyle = !0), y[N] = k ?? null;
      }), h.push({ animation: y });
    }
    let w = !!h.length;
    return i && (d.initial === !1 || d.initial === d.animate) && !e.manuallyAnimateOnMount && (w = !1), i = !1, r = !1, w ? t(h) : Promise.resolve();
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
      n = Xl(), r = !0;
    }
  };
}
function Gx(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Af(t, e) : !1;
}
function sn(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Xl() {
  return {
    animate: sn(!0),
    whileInView: sn(),
    whileHover: sn(),
    whileTap: sn(),
    whileDrag: sn(),
    whileFocus: sn(),
    exit: sn()
  };
}
function Ms(e, t) {
  e.min = t.min, e.max = t.max;
}
function xt(e, t) {
  Ms(e.x, t.x), Ms(e.y, t.y);
}
function Yl(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Pf = 1e-4, qx = 1 - Pf, Kx = 1 + Pf, Ef = 0.01, Xx = 0 - Ef, Yx = 0 + Ef;
function Ke(e) {
  return e.max - e.min;
}
function Qx(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Ql(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = de(t.min, t.max, e.origin), e.scale = Ke(n) / Ke(t), e.translate = de(n.min, n.max, e.origin) - e.originPoint, (e.scale >= qx && e.scale <= Kx || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Xx && e.translate <= Yx || isNaN(e.translate)) && (e.translate = 0);
}
function yi(e, t, n, i) {
  Ql(e.x, t.x, n.x, i ? i.originX : void 0), Ql(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Zl(e, t, n, i = 0) {
  const r = i ? de(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Ke(t);
}
function Zx(e, t, n, i) {
  Zl(e.x, t.x, n.x, i?.x), Zl(e.y, t.y, n.y, i?.y);
}
function Jl(e, t, n, i = 0) {
  const r = i ? de(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Ke(t);
}
function Rr(e, t, n, i) {
  Jl(e.x, t.x, n.x, i?.x), Jl(e.y, t.y, n.y, i?.y);
}
function ec(e, t, n, i, r) {
  return e -= t, e = Ar(e, 1 / n, i), r !== void 0 && (e = Ar(e, 1 / r, i)), e;
}
function Jx(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (Dt.test(t) && (t = parseFloat(t), t = de(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = de(s.min, s.max, i);
  e === s && (a -= t), e.min = ec(e.min, t, n, a, r), e.max = ec(e.max, t, n, a, r);
}
function tc(e, t, [n, i, r], s, o) {
  Jx(e, t[n], t[i], t[r], t.scale, s, o);
}
const e1 = ["x", "scaleX", "originX"], t1 = ["y", "scaleY", "originY"];
function nc(e, t, n, i) {
  tc(e.x, t, e1, n ? n.x : void 0, i ? i.x : void 0), tc(e.y, t, t1, n ? n.y : void 0, i ? i.y : void 0);
}
function ic(e) {
  return e.translate === 0 && e.scale === 1;
}
function Df(e) {
  return ic(e.x) && ic(e.y);
}
function rc(e, t) {
  return e.min === t.min && e.max === t.max;
}
function n1(e, t) {
  return rc(e.x, t.x) && rc(e.y, t.y);
}
function oc(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Rf(e, t) {
  return oc(e.x, t.x) && oc(e.y, t.y);
}
function sc(e) {
  return Ke(e.x) / Ke(e.y);
}
function ac(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Pt(e) {
  return [e("x"), e("y")];
}
function i1(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const r1 = Na.length, lc = (e) => typeof e == "string" ? parseFloat(e) : e, cc = (e) => typeof e == "number" || W.test(e);
function o1(e, t, n, i, r, s) {
  r ? (e.opacity = de(0, n.opacity ?? 1, s1(i)), e.opacityExit = de(t.opacity ?? 1, 0, a1(i))) : s && (e.opacity = de(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < r1; o++) {
    const a = Na[o];
    let l = uc(t, a), c = uc(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || cc(l) === cc(c) ? (e[a] = Math.max(de(lc(l), lc(c), i), 0), (Dt.test(c) || Dt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = de(t.rotate || 0, n.rotate || 0, i));
}
function uc(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const s1 = /* @__PURE__ */ Lf(0, 0.5, pd), a1 = /* @__PURE__ */ Lf(0.5, 0.95, kt);
function Lf(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Zn(e, t, i));
}
function Vf(e, t, n) {
  const i = Fe(e) ? e : _t(e);
  return i.start(Gr("", i, t, n)), i.animation;
}
function Ci(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const l1 = (e, t) => e.depth - t.depth;
class c1 {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    ta(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Mn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(l1), this.isDirty = !1, this.children.forEach(t);
  }
}
function u1(e, t) {
  const n = _e.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (jt(i), e(s - t));
  };
  return ce.setup(i, !0), () => jt(i);
}
function yr(e) {
  return Fe(e) ? e.get() : e;
}
class d1 {
  constructor() {
    this.members = [];
  }
  add(t) {
    ta(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Mn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Mn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const br = {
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
}, vo = ["", "X", "Y", "Z"], f1 = 1e3;
let h1 = 0;
function ko(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function If(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = ef(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ce, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && If(i);
}
function Ff({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = h1++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(g1), this.nodes.forEach(k1), this.nodes.forEach(N1), this.nodes.forEach(x1);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new c1());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new Mr()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = ni(o) && !Ex(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ce.read(() => {
          f = window.innerWidth;
        }), e(o, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = u1(h, 250), br.hasAnimatedSinceResize && (br.hasAnimatedSinceResize = !1, this.nodes.forEach(hc)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || A1, { onLayoutAnimationStart: g, onLayoutAnimationComplete: w } = c.getProps(), y = !this.targetLayout || !Rf(this.targetLayout, p), N = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || N || f && (y || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const k = {
            ...wa(m, "layout"),
            onPlay: g,
            onComplete: w
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (k.delay = 0, k.type = !1), this.startAnimation(k), this.setAnimationOrigin(d, N, k.path);
        } else
          f || hc(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), jt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(M1), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && If(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(b1), this.nodes.forEach(dc);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(fc);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(w1), this.nodes.forEach(v1), this.nodes.forEach(p1), this.nodes.forEach(m1)) : this.nodes.forEach(fc), this.clearAllSnapshots();
      const a = _e.now();
      Re.delta = Nt(0, 1e3 / 60, a - Re.timestamp), Re.timestamp = a, Re.isProcessing = !0, fo.update.process(Re), fo.preRender.process(Re), fo.render.process(Re), Re.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Da.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(y1), this.sharedNodes.forEach(S1);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Ke(this.snapshot.measuredBox.x) && !Ke(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Df(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || dn(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), P1(l), {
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
      if (!(this.scroll?.wasRoot || this.path.some(E1))) {
        const { scroll: c } = this.root;
        c && (Et(a.x, c.offset.x), Et(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = De();
      if (xt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && xt(a, o), Et(a.x, d.offset.x), Et(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || De();
      xt(c, o);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (Et(c.x, -f.scroll.offset.x), Et(c.y, -f.scroll.offset.y)), dn(f.latestValues) && hr(c, f.latestValues, f.layout?.layoutBox);
      }
      return dn(this.latestValues) && hr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = De();
      xt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!dn(c.latestValues))
          continue;
        let d;
        c.instance && (vs(c.latestValues) && c.updateSnapshot(), d = De(), xt(d, c.measurePageBox())), nc(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return dn(this.latestValues) && nc(a, this.latestValues), a;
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
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = De(), this.targetWithTransforms = De()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Zx(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : xt(this.target, this.layout.layoutBox), ff(this.target, this.targetDelta)) : xt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || vs(this.parent.latestValues) || df(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = De(), this.relativeTargetOrigin = De(), Rr(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), xt(this.relativeTarget, this.relativeTargetOrigin);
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
      xt(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      sx(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = De());
      const { target: p } = o;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Yl(this.prevProjectionDelta.x, this.projectionDelta.x), Yl(this.prevProjectionDelta.y, this.projectionDelta.y)), yi(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !ac(this.projectionDelta.x, this.prevProjectionDelta.x) || !ac(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = Hn(), this.projectionDelta = Hn(), this.projectionDeltaWithTransform = Hn();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = Hn();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = De(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, w = m !== g, y = this.getStack(), N = !y || y.members.length <= 1, k = !!(w && !N && this.options.crossfade === !0 && !this.path.some(C1));
      this.animationProgress = 0;
      let M;
      const T = l?.interpolateProjection(o);
      this.mixTargetDelta = (P) => {
        const C = P / 1e3, S = T?.(C);
        S ? (h.x.translate = S.x, h.x.scale = de(o.x.scale, 1, C), h.x.origin = o.x.origin, h.x.originPoint = o.x.originPoint, h.y.translate = S.y, h.y.scale = de(o.y.scale, 1, C), h.y.origin = o.y.origin, h.y.originPoint = o.y.originPoint) : (pc(h.x, o.x, C), pc(h.y, o.y, C)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Rr(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), T1(this.relativeTarget, this.relativeTargetOrigin, p, C), M && n1(this.relativeTarget, M) && (this.isProjectionDirty = !1), M || (M = De()), xt(M, this.relativeTarget)), w && (this.animationValues = f, o1(f, d, this.latestValues, C, k, N)), S && S.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = S.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (jt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ce.update(() => {
        br.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = _t(0)), this.motionValue.jump(0, !1), this.currentAnimation = Vf(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), Rg(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(f1), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: d } = o;
      if (!(!a || !d || !l)) {
        if (this !== o && this.layout && l && Of(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || De();
          const f = Ke(this.layout.layoutBox.x);
          d.x.min = o.target.x.min, d.x.max = d.x.min + f;
          const h = Ke(this.layout.layoutBox.y);
          d.y.min = o.target.y.min, d.y.max = d.y.min + h;
        }
        xt(a, d), hr(a, c), yi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new d1()), this.sharedNodes.get(o).add(a);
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
      l.z && ko("z", o, c, this.animationValues);
      for (let d = 0; d < vo.length; d++)
        ko(`rotate${vo[d]}`, o, c, this.animationValues), ko(`skew${vo[d]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = yr(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = yr(a?.pointerEvents) || ""), this.hasProjected && !dn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = i1(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), o.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      o.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : o.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in Ns) {
        if (d[m] === void 0)
          continue;
        const { correct: g, applyTo: w, isCSSVariable: y } = Ns[m], N = f === "none" ? d[m] : g(d[m], c);
        if (w) {
          const k = w.length;
          for (let M = 0; M < k; M++)
            o[w[M]] = N;
        } else
          y ? this.options.visualElement.renderState.vars[m] = N : o[m] = N;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? yr(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(dc), this.root.sharedNodes.clear();
    }
  };
}
function p1(e) {
  e.updateLayout();
}
function m1(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      Pt((d) => {
        const f = s ? t.measuredBox[d] : t.layoutBox[d], h = Ke(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Ms(s ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else Of(r, t.layoutBox, n) && Pt((d) => {
      const f = s ? t.measuredBox[d] : t.layoutBox[d], h = Ke(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const o = Hn();
    yi(o, n, t.layoutBox);
    const a = Hn();
    s ? yi(a, e.applyTransform(i, !0), t.measuredBox) : yi(a, n, t.layoutBox);
    const l = !Df(o);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = De();
          Rr(m, t.layoutBox, f.layoutBox, p);
          const g = De();
          Rr(g, n, h.layoutBox, p), Rf(m, g) || (c = !0), d.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = d);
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
function g1(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function x1(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function y1(e) {
  e.clearSnapshot();
}
function dc(e) {
  e.clearMeasurements();
}
function b1(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function fc(e) {
  e.isLayoutDirty = !1;
}
function w1(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function v1(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function hc(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function k1(e) {
  e.resolveTargetDelta();
}
function N1(e) {
  e.calcProjection();
}
function M1(e) {
  e.resetSkewAndRotation();
}
function S1(e) {
  e.removeLeadSnapshot();
}
function pc(e, t, n) {
  e.translate = de(t.translate, 0, n), e.scale = de(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function mc(e, t, n, i) {
  e.min = de(t.min, n.min, i), e.max = de(t.max, n.max, i);
}
function T1(e, t, n, i) {
  mc(e.x, t.x, n.x, i), mc(e.y, t.y, n.y, i);
}
function C1(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const A1 = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, gc = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), xc = gc("applewebkit/") && !gc("chrome/") ? Math.round : kt;
function yc(e) {
  e.min = xc(e.min), e.max = xc(e.max);
}
function P1(e) {
  yc(e.x), yc(e.y);
}
function Of(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Qx(sc(t), sc(n), 0.2);
}
function E1(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const D1 = Ff({
  attachResizeListener: (e, t) => Ci(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), No = {
  current: void 0
}, $f = Ff({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!No.current) {
      const e = new D1({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), No.current = e;
    }
    return No.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Xr = Tn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function bc(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function R1(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = bc(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : bc(e[r], null);
        }
      };
  };
}
function L1(...e) {
  return _r.useCallback(R1(...e), e);
}
class V1 extends _r.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Yn(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Yn(i) && i.offsetWidth || 0, s = Yn(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function I1({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = ut(), a = I(null), l = I({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Ie(Xr), d = s !== !1 ? e.props?.ref ?? e?.ref : void 0, f = L1(a, d);
  return Hs(() => {
    const { width: h, height: p, top: m, left: g, right: w, bottom: y, direction: N } = l.current;
    if (t || s === !1 || !a.current || !h || !p)
      return;
    const k = N === "rtl", M = n === "left" ? k ? `right: ${w}` : `left: ${g}` : k ? `left: ${g}` : `right: ${w}`, T = i === "bottom" ? `bottom: ${y}` : `top: ${m}`;
    a.current.dataset.motionPopId = o;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${M}px !important;
            ${T}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(P) && C.removeChild(P);
    };
  }, [t]), u(V1, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : _r.cloneElement(e, { ref: f }) });
}
const F1 = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const d = Ii(O1), f = ut(), h = I(n), p = I(i);
  ki(() => {
    h.current = n, p.current = i;
  });
  let m = !0, g = Ve(() => (m = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (w) => {
      d.set(w, !0);
      for (const y of d.values())
        if (!y)
          return;
      i && i();
    },
    register: (w) => (d.set(w, !1), () => {
      d.delete(w), !h.current && !d.size && p.current?.();
    })
  }), [n, d, i]);
  return s && m && (g = { ...g }), Ve(() => {
    d.forEach((w, y) => d.set(y, !1));
  }, [n]), _r.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(I1, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(Fi.Provider, { value: g, children: e });
};
function O1() {
  return /* @__PURE__ */ new Map();
}
function zf(e = !0) {
  const t = Ie(Fi);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = ut();
  j(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = ve(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function $1() {
  return z1(Ie(Fi));
}
function z1(e) {
  return e === null ? !0 : e.isPresent;
}
const Ji = (e) => e.key || "";
function wc(e) {
  const t = [];
  return $p.forEach(e, (n) => {
    zp(n) && t.push(n);
  }), t;
}
const Be = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = zf(o), h = Ve(() => wc(e), [e]), p = o && !d ? [] : h.map(Ji), m = I(!0), g = I(h), w = Ii(() => /* @__PURE__ */ new Map()), y = I(/* @__PURE__ */ new Set()), [N, k] = F(h), [M, T] = F(h);
  ki(() => {
    o && !d && !M.length && f?.();
  }, [d, o, M.length, f]), ki(() => {
    m.current = !1, g.current = h;
    for (let S = 0; S < M.length; S++) {
      const R = Ji(M[S]);
      p.includes(R) ? (w.delete(R), y.current.delete(R)) : w.get(R) !== !0 && w.set(R, !1);
    }
  }, [M, p.length, p.join("-")]);
  const P = [];
  if (h !== N) {
    let S = [...h], R = 0;
    for (const v of M) {
      const z = p.indexOf(Ji(v));
      z === -1 ? (S.splice(R++, 0, v), P.push(v)) : R = z + P.length + 1;
    }
    return s === "wait" && P.length && (S = P), T(wc(S)), k(h), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && M.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Ie(ea);
  return u(X, { children: M.map((S) => {
    const R = Ji(S), v = o && !d ? !1 : h === M || p.includes(R), z = () => {
      if (y.current.has(R))
        return;
      if (w.has(R))
        y.current.add(R), w.set(R, !0);
      else
        return;
      let U = !0;
      w.forEach((B) => {
        B || (U = !1);
      }), U && (C?.(), T(g.current), o && f?.(), i && i());
    };
    return u(F1, { isPresent: v, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: v ? void 0 : z, anchorX: a, anchorY: l, children: S }, R);
  }) });
}, Bf = Tn({ strict: !1 }), vc = {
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
let kc = !1;
function B1() {
  if (kc)
    return;
  const e = {};
  for (const t in vc)
    e[t] = {
      isEnabled: (n) => vc[t].some((i) => !!n[i])
    };
  wf(e), kc = !0;
}
function jf() {
  return B1(), Vx();
}
function j1(e) {
  const t = jf();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  wf(t);
}
const Yr = /* @__PURE__ */ Tn({});
function _1(e, t) {
  if (Kr(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Ti(n) ? n : void 0,
      animate: Ti(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function W1(e) {
  const { initial: t, animate: n } = _1(e, Ie(Yr));
  return Ve(() => ({ initial: t, animate: n }), [Nc(t), Nc(n)]);
}
function Nc(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Fa = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function _f(e, t, n) {
  for (const i in t)
    !Fe(t[i]) && !Nf(i, n) && (e[i] = t[i]);
}
function U1({ transformTemplate: e }, t) {
  return Ve(() => {
    const n = Fa();
    return Aa(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function H1(e, t) {
  const n = e.style || {}, i = {};
  return _f(i, n, e), Object.assign(i, U1(e, t)), i;
}
function G1(e, t) {
  const n = {}, i = H1(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Wf = () => ({
  ...Fa(),
  attrs: {}
});
function q1(e, t, n, i) {
  const r = Ve(() => {
    const s = Wf();
    return lf(s, t, Sf(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    _f(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const K1 = /* @__PURE__ */ new Set([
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
function Lr(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || K1.has(e);
}
function X1(e, t) {
  return e.startsWith("on") ? !Lr(e) : t?.(e) ?? !Lr(e);
}
function Y1(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Fe(e[s]) || (X1(s, i) || n === !0 && Lr(s) || !t && !Lr(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const Q1 = [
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
function Oa(e) {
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
      !!(Q1.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Z1(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? Oa(e) ? q1 : G1)(t, i, r, e), d = Y1(t, typeof e == "string", s, a), f = e !== Gs ? { ...d, ...c, ref: n } : {}, { children: h } = t, p = Ve(() => Fe(h) ? h.get() : h, [h]);
  return Bp(e, {
    ...f,
    children: p
  });
}
function J1({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: ey(n, i, r, e),
    renderState: t()
  };
}
function ey(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const h in s)
    r[h] = yr(s[h]);
  let { initial: o, animate: a } = e;
  const l = Kr(e), c = yf(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || o === !1;
  const f = d ? a : o;
  if (f && typeof f != "boolean" && !qr(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = va(e, h[p]);
      if (m) {
        const { transitionEnd: g, transition: w, ...y } = m;
        for (const N in y) {
          let k = y[N];
          if (Array.isArray(k)) {
            const M = d ? k.length - 1 : 0;
            k = k[M];
          }
          k !== null && (r[N] = k);
        }
        for (const N in g)
          r[N] = g[N];
      }
    }
  }
  return r;
}
const Uf = (e) => (t, n) => {
  const i = Ie(Yr), r = Ie(Fi), s = () => J1(e, t, i, r);
  return n ? s() : Ii(s);
}, ty = /* @__PURE__ */ Uf({
  scrapeMotionValuesFromProps: Ia,
  createRenderState: Fa
}), ny = /* @__PURE__ */ Uf({
  scrapeMotionValuesFromProps: Tf,
  createRenderState: Wf
}), iy = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function ry(e, t, n) {
  const i = I(n);
  Hs(() => {
    i.current = n;
  });
  const r = I(null);
  return ve((s) => {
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
const Hf = Tn({});
function $n(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function oy(e, t, n, i, r, s) {
  const { visualElement: o } = Ie(Yr), a = Ie(Bf), l = Ie(Fi), c = Ie(Xr), d = c.reducedMotion, f = c.skipAnimations, h = I(null), p = I(!1);
  i = i || a.renderer, !h.current && i && (h.current = i(e, {
    visualState: t,
    parent: o,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: d,
    skipAnimations: f,
    isSVG: s
  }), p.current && h.current && (h.current.manuallyAnimateOnMount = !0));
  const m = h.current, g = Ie(Hf);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && sy(h.current, n, r, g);
  const w = I(!1);
  Hs(() => {
    m && w.current && m.update(n, l);
  });
  const y = n[Jd], N = I(!!y && typeof window < "u" && !window.MotionHandoffIsComplete?.(y) && window.MotionHasOptimisedAnimation?.(y));
  return ki(() => {
    p.current = !0, m && (w.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), N.current && m.animationState && m.animationState.animateChanges());
  }), j(() => {
    m && (!N.current && m.animationState && m.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(y);
    }), N.current = !1), m.enteringChildren = void 0);
  }), m;
}
function sy(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Gf(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && $n(a),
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
function Gf(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Gf(e.parent);
}
function Mo(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && j1(i);
  const s = n ? n === "svg" : Oa(e), o = s ? ny : ty;
  function a(c, d) {
    let f;
    const h = {
      ...Ie(Xr),
      ...c,
      layoutId: ay(c)
    }, { isStatic: p, isValidProp: m } = h, g = W1(c), w = o(c, p);
    if (!p && typeof window < "u") {
      ly(h, i);
      const y = cy(h);
      f = y.MeasureLayout, g.visualElement = oy(e, w, h, r, y.ProjectionNode, s);
    }
    return b(Yr.Provider, { value: g, children: [f && g.visualElement ? u(f, { visualElement: g.visualElement, ...h }) : null, Z1(e, c, ry(w, g.visualElement, d), w, p, t, s, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = qs(a);
  return l[iy] = e, l;
}
function ay({ layoutId: e }) {
  const t = Ie(ea).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function ly(e, t) {
  const n = Ie(Bf).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? En(!1, i, "lazy-strict-mode") : ct(!1, i, "lazy-strict-mode");
  }
}
function cy(e) {
  const t = jf(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function uy(e, t) {
  if (typeof Proxy > "u")
    return Mo;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => Mo(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && Ur(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, Mo(o, void 0, e, t)), n.get(o))
  });
}
const dy = (e, t) => t.isSVG ?? Oa(e) ? new Bx(t) : new $x(t, {
  allowProjection: e !== Gs
});
class fy extends Jt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Hx(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    qr(t) && (this.unmountControls = t.subscribe(this.node));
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
let hy = 0;
class py extends Jt {
  constructor() {
    super(...arguments), this.id = hy++, this.isExitComplete = !1;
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
          const a = bn(this.node, s, o);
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
const my = {
  animation: {
    Feature: fy
  },
  exit: {
    Feature: py
  }
};
function ji(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const gy = (e) => (t) => Ra(t) && e(t, ji(t));
function bi(e, t, n, i) {
  return Ci(e, t, gy(n), i);
}
const qf = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Mc = (e, t) => Math.abs(e - t);
function xy(e, t) {
  const n = Mc(e.x, t.x), i = Mc(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Sc = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Kf {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = er(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = So(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, w = xy(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !w)
        return;
      const { point: y } = m, { timestamp: N } = Re;
      this.history.push({ ...y, timestamp: N });
      const { onStart: k, onMove: M } = this.handlers;
      g || (k && k(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), M && M(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = er(g, this.transformPagePoint), ce.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: w, onSessionEnd: y, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const k = So(m.type === "pointercancel" ? this.lastMoveEventInfo : er(g, this.transformPagePoint), this.history);
      this.startEvent && w && w(m, k), y && y(m, k);
    }, !Ra(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = ji(t), c = er(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = Re;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, So(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = Oi(bi(this.contextWindow, "pointermove", this.handlePointerMove, p), bi(this.contextWindow, "pointerup", this.handlePointerUp, p), bi(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Sc.has(i.overflowX) || Sc.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), jt(this.updatePoint);
  }
}
function er(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Tc(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function So({ point: e }, t) {
  return {
    point: e,
    delta: Tc(e, Xf(t)),
    offset: Tc(e, yy(t)),
    velocity: by(t, 0.1)
  };
}
function yy(e) {
  return e[0];
}
function Xf(e) {
  return e[e.length - 1];
}
function by(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Xf(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ et(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ et(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ at(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function wy(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? de(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? de(n, e, i.max) : Math.min(e, n)), e;
}
function Cc(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function vy(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Cc(e.x, n, r),
    y: Cc(e.y, t, i)
  };
}
function Ac(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function ky(e, t) {
  return {
    x: Ac(e.x, t.x),
    y: Ac(e.y, t.y)
  };
}
function Ny(e, t) {
  let n = 0.5;
  const i = Ke(e), r = Ke(t);
  return r > i ? n = /* @__PURE__ */ Zn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Zn(e.min, e.max - r, t.min)), Nt(0, 1, n);
}
function My(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Ss = 0.35;
function Sy(e = Ss) {
  return e === !1 ? e = 0 : e === !0 && (e = Ss), {
    x: Pc(e, "left", "right"),
    y: Pc(e, "top", "bottom")
  };
}
function Pc(e, t, n) {
  return {
    min: Ec(e, t),
    max: Ec(e, n)
  };
}
function Ec(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const Ty = /* @__PURE__ */ new WeakMap();
class Cy {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = De(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (f) => {
      n && this.snapToCursor(ji(f).point), this.stopAnimation();
    }, o = (f, h) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = hx(p), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Pt((y) => {
        let N = this.getAxisMotionValue(y).get() || 0;
        if (Dt.test(N)) {
          const { projection: k } = this.visualElement;
          if (k && k.layout) {
            const M = k.layout.layoutBox[y];
            M && (N = Ke(M) * (parseFloat(N) / 100));
          }
        }
        this.originPoint[y] = N;
      }), g && ce.update(() => g(f, h), !1, !0), bs(this.visualElement, "transform");
      const { animationState: w } = this.visualElement;
      w && w.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: g, onDrag: w } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: y } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = Py(y), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, y), this.updateAxis("y", h.point, y), this.visualElement.render(), w && ce.update(() => w(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Kf(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: qf(this.visualElement),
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
    if (!i || !tr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = wy(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && $n(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = vy(i.layoutBox, t) : this.constraints = !1, this.elastic = Sy(n), r !== this.constraints && !$n(t) && i && this.constraints && !this.hasMutatedConstraints && Pt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = My(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !$n(t))
      return !1;
    const i = t.current;
    ct(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = ax(i, r.root, this.visualElement.getTransformPagePoint());
    let o = ky(r.layout.layoutBox, s);
    if (n) {
      const a = n(rx(o));
      this.hasMutatedConstraints = !!a, a && (o = uf(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Pt((d) => {
      if (!tr(d, n, this.currentDirection))
        return;
      let f = l && l[d] || {};
      (o === !0 || o === d) && (f = { min: 0, max: 0 });
      const h = r ? 200 : 1e6, p = r ? 40 : 1e7, m = {
        type: "inertia",
        velocity: i ? t[d] : 0,
        bounceStiffness: h,
        bounceDamping: p,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...s,
        ...f
      };
      return this.startAxisValueAnimation(d, m);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return bs(this.visualElement, t), i.start(Gr(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Pt((t) => this.getAxisMotionValue(t).stop());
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
    Pt((n) => {
      const { drag: i } = this.getProps();
      if (!tr(n, i, this.currentDirection))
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
    if (!$n(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Pt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = Ny({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Pt((o) => {
      if (!tr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(de(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Ty.set(this.visualElement, this);
    const t = this.visualElement.current, n = bi(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, p = h !== t && bx(h);
      d && f && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      $n(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Ay(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ce.read(r);
    const a = Ci(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Pt((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = Ss, dragMomentum: a = !0 } = t;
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
function Dc(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Ay(e, t, n) {
  const i = Ul(e, Dc(n)), r = Ul(t, Dc(n));
  return () => {
    i(), r();
  };
}
function tr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function Py(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Ey extends Jt {
  constructor(t) {
    super(t), this.removeGroupControls = kt, this.removeListeners = kt, this.controls = new Cy(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || kt;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const To = (e) => (t, n) => {
  e && ce.update(() => e(t, n), !1, !0);
};
class Dy extends Jt {
  constructor() {
    super(...arguments), this.removePointerDownListener = kt;
  }
  onPointerDown(t) {
    this.session = new Kf(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: qf(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: To(t),
      onStart: To(n),
      onMove: To(i),
      onEnd: (s, o) => {
        delete this.session, r && ce.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = bi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Co = !1;
class Ry extends jp {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), Co && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), br.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), Co = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || ce.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Da.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Co = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Yf(e) {
  const [t, n] = zf(), i = Ie(ea);
  return u(Ry, { ...e, layoutGroup: i, switchLayoutGroup: Ie(Hf), isPresent: t, safeToRemove: n });
}
const Ly = {
  pan: {
    Feature: Dy
  },
  drag: {
    Feature: Ey,
    ProjectionNode: $f,
    MeasureLayout: Yf
  }
};
function Rc(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ce.postRender(() => s(t, ji(t)));
}
class Vy extends Jt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = mx(t, (n, i) => (Rc(this.node, i, "Start"), (r) => Rc(this.node, r, "End"))));
  }
  unmount() {
  }
}
class Iy extends Jt {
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
    this.unmount = Oi(Ci(this.node.current, "focus", () => this.onFocus()), Ci(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Lc(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && ce.postRender(() => s(t, ji(t)));
}
class Fy extends Jt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = vx(t, (r, s) => (Lc(this.node, s, "Start"), (o, { success: a }) => Lc(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Ts = /* @__PURE__ */ new WeakMap(), Ao = /* @__PURE__ */ new WeakMap(), Oy = (e) => {
  const t = Ts.get(e.target);
  t && t(e);
}, $y = (e) => {
  e.forEach(Oy);
};
function zy({ root: e, ...t }) {
  const n = e || document;
  Ao.has(n) || Ao.set(n, {});
  const i = Ao.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver($y, { root: e, ...t })), i[r];
}
function By(e, t, n) {
  const i = zy(t);
  return Ts.set(e, n), i.observe(e), () => {
    Ts.delete(e), i.unobserve(e);
  };
}
const jy = {
  some: 0,
  all: 1
};
class _y extends Jt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : jy[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = By(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(Wy(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function Wy({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const Uy = {
  inView: {
    Feature: _y
  },
  tap: {
    Feature: Fy
  },
  focus: {
    Feature: Iy
  },
  hover: {
    Feature: Vy
  }
}, Hy = {
  layout: {
    ProjectionNode: $f,
    MeasureLayout: Yf
  }
}, Gy = {
  ...my,
  ...Uy,
  ...Ly,
  ...Hy
}, qy = /* @__PURE__ */ uy(Gy, dy);
function Qf(e) {
  const t = Ii(() => _t(e)), { isStatic: n } = Ie(Xr);
  if (n) {
    const [, i] = F(e);
    j(() => t.on("change", i), []);
  }
  return t;
}
function Zf(e, t) {
  const n = Qf(t()), i = () => n.set(t());
  return i(), ki(() => {
    const r = () => ce.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), jt(i);
    };
  }), n;
}
function Ky(e) {
  gi.current = [], e();
  const t = Zf(gi.current, e);
  return gi.current = void 0, t;
}
function Xy(e, t, n, i) {
  if (typeof e == "function")
    return Ky(e);
  const s = typeof t == "function" ? t : Dx(t, n, i), o = Array.isArray(e) ? Vc(e, s) : Vc([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function Vc(e, t) {
  const n = Ii(() => []);
  return Zf(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function be() {
  !Va.current && bf();
  const [e] = F(Er.current);
  return process.env.NODE_ENV !== "production" && Ur(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function $a(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Jf(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && $a(t) ? Sa(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function Yy(e, t, n) {
  return e * (t + 1) + n * t;
}
function Ic(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function Qy(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Mn(e, r), i--);
  }
}
function Zy(e, t, n, i, r, s) {
  Qy(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: de(r, s, i[o]),
      easing: /* @__PURE__ */ yd(n, o)
    });
}
function Jy(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function eb(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const tb = "easeInOut", Po = 20;
function nb(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, Ic(f, m.at, d, c));
      continue;
    }
    let [g, w, y = {}] = m;
    y.at !== void 0 && (f = Ic(f, y.at, d, c));
    let N = 0;
    const k = (M, T, P, C = 0, S = 0) => {
      const R = ib(M), { delay: v = 0, times: z = Fd(R), type: U = t.type || "keyframes", repeat: B, repeatType: re, repeatDelay: _ = 0, ...oe } = T;
      let { ease: Y = t.ease || "easeOut", duration: H } = T;
      const V = typeof v == "function" ? v(C, S) : v, Q = R.length, se = ba(U) ? U : r?.[U || "keyframes"];
      if (Q <= 2 && se) {
        let $e = 100;
        if (Q === 2 && sb(R)) {
          const Te = R[1] - R[0];
          $e = Math.abs(Te);
        }
        const Ue = {
          ...t,
          ...oe
        };
        H !== void 0 && (Ue.duration = /* @__PURE__ */ et(H));
        const Mt = Dd(Ue, $e, se);
        Y = Mt.ease, H = Mt.duration;
      }
      H ?? (H = s);
      const pe = f + V;
      z.length === 1 && z[0] === 0 && (z[1] = 1);
      const nt = z.length - R.length;
      if (nt > 0 && Id(z, nt), R.length === 1 && R.unshift(null), B && En(B < Po, `Sequence segments can't repeat ${B} times — ignoring repeat option. Use a value below ${Po} or apply repeat at the sequence level instead.`), B && B < Po) {
        const $e = H > 0 ? _ / H : 0;
        H = Yy(H, B, _);
        const Ue = [...R], Mt = [...z];
        Y = Array.isArray(Y) ? [...Y] : [Y];
        const Te = [...Y], Gt = re === "reverse" || re === "mirror";
        let en = Ue, Vt = Te;
        Gt && (en = [...Ue].reverse(), re === "reverse" && (Vt = [...Te].reverse().map((it) => typeof it == "function" ? /* @__PURE__ */ oa(it) : it)));
        for (let it = 0; it < B; it++) {
          const qt = Gt && it % 2 === 0, O = qt ? en : Ue, Z = qt ? Vt : Te, le = (it + 1) * (1 + $e);
          $e > 0 && (R.push(R[R.length - 1]), z.push(le), Y.push("linear")), R.push(...O);
          for (let ke = 0; ke < O.length; ke++)
            z.push(Mt[ke] + le), Y.push(ke === 0 ? "linear" : /* @__PURE__ */ yd(Z, ke - 1));
        }
        Jy(z, B, $e);
      }
      const Xe = pe + H;
      Zy(P, R, Y, z, pe, Xe), N = Math.max(V + H, N), h = Math.max(Xe, h);
    };
    if (Fe(g)) {
      const M = Fc(g, a);
      k(w, y, Oc("default", M));
    } else {
      const M = Jf(g, w, i, l), T = M.length;
      for (let P = 0; P < T; P++) {
        w = w, y = y;
        const C = M[P], S = Fc(C, a);
        for (const R in w)
          k(w[R], rb(y, R), Oc(R, S), P, T);
      }
    }
    d = f, f += N;
  }
  return a.forEach((p, m) => {
    for (const g in p) {
      const w = p[g];
      w.sort(eb);
      const y = [], N = [], k = [];
      for (let C = 0; C < w.length; C++) {
        const { at: S, value: R, easing: v } = w[C];
        y.push(R), N.push(/* @__PURE__ */ Zn(0, h, S)), k.push(v || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), y.unshift(y[0]), k.unshift(tb)), N[N.length - 1] !== 1 && (N.push(1), y.push(null)), o.has(m) || o.set(m, {
        keyframes: {},
        transition: {}
      });
      const M = o.get(m);
      M.keyframes[g] = y;
      const { type: T, ...P } = t;
      M.transition[g] = {
        ...P,
        duration: h,
        ease: k,
        times: N,
        ...n
      };
    }
  }), o;
}
function Fc(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Oc(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function ib(e) {
  return Array.isArray(e) ? e : [e];
}
function rb(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const ob = (e) => typeof e == "number", sb = (e) => e.every(ob);
function ab(e, t) {
  return Fe(e) || typeof e == "number" || typeof e == "string" && !$a(t);
}
function eh(e, t, n, i) {
  const r = [];
  if (ab(e, t))
    r.push(Vf(e, $a(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = Jf(e, t, i), o = s.length;
    ct(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...dx(l, t, c, xf.get(l))) : r.push(...sf(z0(l) ?? fx, l, t, c));
    }
  }
  return r;
}
function lb(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = _t(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return nb(r, t, n, { spring: Si }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...eh(l, o, a));
  }), i;
}
function cb(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function ub(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), cb(s)) {
      const { onComplete: h, ...p } = o || {};
      typeof h == "function" && (c = h), l = lb(s, { ...d, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = eh(s, o, { ...d, ...p }, t);
    }
    const f = new d0(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      Mn(t.animations, f);
    })), f;
  }
  return r;
}
const Eo = Object.assign(ub(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: $0,
  removeEffect: rf
}), J = qy;
function Ai(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function X4(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function th(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function ii(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : th(t);
}
function nh(e, t = Date.now()) {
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
function db(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function Y4(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function ie(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const fb = typeof window > "u" ? j : Ge, hb = he.out;
function za(e) {
  const t = I(null), [n, i] = F(0), [r, s] = F(!1), [o, a] = F(e), l = I(e);
  l.current !== e && (l.current = e, o && a(!1)), fb(() => {
    const d = t.current;
    if (!d) return;
    const f = () => {
      const p = d.getBoundingClientRect().height;
      i((m) => Math.abs(m - p) < 0.5 ? m : p);
    };
    if (f(), s(!0), typeof ResizeObserver > "u") return;
    const h = new ResizeObserver(f);
    return h.observe(d), () => h.disconnect();
  }, []);
  const c = be();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : ee.settle, ease: hb },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const pb = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Vr(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function mb({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  j(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: ii(r) });
}
function ih({ open: e }) {
  const t = be() === !0;
  return /* @__PURE__ */ u(
    J.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : ee.tick, ease: he.out },
      children: /* @__PURE__ */ u(K, { name: "chevron-down" })
    }
  );
}
function rh({ open: e, id: t, className: n, children: i }) {
  const r = za(e);
  return /* @__PURE__ */ u(J.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function gb(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Vr(e, Date.now()))} seconds`;
  const n = Vr(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function oh({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  j(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = ut(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(K, { name: pb[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ u(mb, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: ii(Vr(e, Date.now())) }),
          c ? /* @__PURE__ */ u(ih, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: gb(e) })
        ]
      }
    ),
    /* @__PURE__ */ b(rh, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function xb(e) {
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
function yb({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = ut();
  j(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + Vr(a, Date.now()), 0);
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(K, { name: "dots" }) }),
          /* @__PURE__ */ b("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ b("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            ii(s)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(ih, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(rh, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ u(oh, { step: o }, o.id)) })
  ] });
}
function bb({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: xb(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(yb, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(oh, { step: n.step }, n.step.id)
  ) });
}
function wb({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ b("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(K, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(K, { name: "xmark" }) }),
      /* @__PURE__ */ b("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ b("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: $("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(K, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function vb({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return j(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(X, { children: ii(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function Q4({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? Ai(e.revision) : null,
    n ? /* @__PURE__ */ u(vb, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? th(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ b("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(K, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(K, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ b("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ b("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(bb, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(wb, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function $c(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Pi = Zr(/[A-Za-z]/), Ba = Zr(/[\dA-Za-z]/);
function kb(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Gn(e) {
  return e !== null && e < -2;
}
function tt(e) {
  return e !== null && (e < 0 || e === 32);
}
function Ot(e) {
  return e === -2 || e === -1 || e === 32;
}
const Qr = Zr(new RegExp("\\p{P}|\\p{S}", "u")), Sn = Zr(/\s/);
function Zr(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function Nb(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Jr = (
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
      return Cb;
    if (typeof e == "function")
      return eo(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Mb(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        Sb(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return Tb(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Mb(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Jr(e[n]);
  return eo(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function Sb(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return eo(n);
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
function Tb(e) {
  return eo(t);
  function t(n) {
    return n && n.type === e;
  }
}
function eo(e) {
  return t;
  function t(n, i, r) {
    return !!(Ab(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function Cb() {
  return !0;
}
function Ab(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const sh = [], Pb = !0, wi = !1, Cs = "skip";
function ah(e, t, n, i) {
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
  const c = Jr(s), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, p, m) {
    const g = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof g.type == "string") {
      const y = (
        // `hast`
        typeof g.tagName == "string" ? g.tagName : (
          // `xast`
          typeof g.name == "string" ? g.name : void 0
        )
      );
      Object.defineProperty(w, "name", {
        value: "node (" + (h.type + (y ? "<" + y + ">" : "")) + ")"
      });
    }
    return w;
    function w() {
      const y = !s || c(h, p, m[m.length - 1] || void 0);
      let N = sh;
      if (a && y && (N = zc(a(h, m, p)), N[0] === wi))
        return N;
      if ("children" in h && h.children) {
        const k = (
          /** @type {UnistParent} */
          h
        );
        if (k.children && N[0] !== Cs) {
          let M = (r ? -1 : k.children.length) + d;
          const T = [...m, k];
          for (; M > -1 && M < k.children.length; ) {
            const P = k.children[M], C = f(P, M, T)();
            if (C[0] === wi)
              return C;
            M = typeof C[1] == "number" ? C[1] : M + d;
          }
        }
      }
      if (l && y) {
        const k = zc(l(h, m, p));
        if (k[0] === Cs)
          throw new Error(
            "Unexpected value `" + k[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (k[0] === wi || typeof k[1] == "number")
          return k;
      }
      return N;
    }
  }
}
function zc(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [Pb, e] : e == null ? sh : [e];
}
function Eb(e, t, n) {
  const r = Jr((n || {}).ignore || []), s = Db(t);
  let o = -1;
  for (; ++o < s.length; )
    ah(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Cs;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], p = s[o][0], m = s[o][1];
    let g = 0, w = !1, y = [];
    p.lastIndex = 0;
    let N = p.exec(c.value);
    for (; N; ) {
      const M = N.index, T = {
        index: N.index,
        input: N.input,
        stack: [...d, c]
      };
      let P = m(...N, T);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        p.lastIndex = M + 1;
      else {
        if (g !== M && k({ type: "text", value: c.value.slice(g, M) }), Array.isArray(P))
          for (const C of P) k(C);
        else P && k(P);
        g = M + N[0].length, w = !0;
      }
      if (!p.global)
        break;
      N = p.exec(c.value);
    }
    return w ? (g < c.value.length && k({ type: "text", value: c.value.slice(g) }), h.children.splice(f, 1, ...y)) : y = [c], f + y.length;
    function k(M) {
      const T = y[y.length - 1];
      T && T.type === "text" && M.type === "text" ? T.value += M.value : y.push(M);
    }
  }
}
function Db(e) {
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
    t.push([Rb(r[0]), Lb(r[1])]);
  }
  return t;
}
function Rb(e) {
  return typeof e == "string" ? new RegExp(Nb(e), "g") : e;
}
function Lb(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Do = "phrasing", Ro = ["autolink", "link", "image", "label"];
function Vb() {
  return {
    transforms: [jb],
    enter: {
      literalAutolink: Fb,
      literalAutolinkEmail: Lo,
      literalAutolinkHttp: Lo,
      literalAutolinkWww: Lo
    },
    exit: {
      literalAutolink: Bb,
      literalAutolinkEmail: zb,
      literalAutolinkHttp: Ob,
      literalAutolinkWww: $b
    }
  };
}
function Ib() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Do,
        notInConstruct: Ro
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Do,
        notInConstruct: Ro
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Do,
        notInConstruct: Ro
      }
    ]
  };
}
function Fb(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Lo(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function Ob(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function $b(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function zb(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function Bb(e) {
  this.exit(e);
}
function jb(e) {
  Eb(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, _b],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, Wb]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function _b(e, t, n, i, r) {
  let s = "";
  if (!lh(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !Ub(n)))
    return !1;
  const o = Hb(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function Wb(e, t, n, i) {
  return (
    // Not an expected previous character.
    !lh(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function Ub(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function Hb(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = $c(e, "(");
  let s = $c(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function lh(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Sn(n) || Qr(n)) && (!t || n !== 47);
}
function _i(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
ch.peek = ew;
function Gb() {
  this.buffer();
}
function qb(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function Kb() {
  this.buffer();
}
function Xb(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function Yb(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = _i(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Qb(e) {
  this.exit(e);
}
function Zb(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = _i(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Jb(e) {
  this.exit(e);
}
function ew() {
  return "[";
}
function ch(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function tw() {
  return {
    enter: {
      gfmFootnoteCallString: Gb,
      gfmFootnoteCall: qb,
      gfmFootnoteDefinitionLabelString: Kb,
      gfmFootnoteDefinition: Xb
    },
    exit: {
      gfmFootnoteCallString: Yb,
      gfmFootnoteCall: Qb,
      gfmFootnoteDefinitionLabelString: Zb,
      gfmFootnoteDefinition: Jb
    }
  };
}
function nw(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: ch },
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
        t ? uh : iw
      )
    )), c(), l;
  }
}
function iw(e, t, n) {
  return t === 0 ? e : uh(e, t, n);
}
function uh(e, t, n) {
  return (n ? "" : "    ") + e;
}
const rw = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
ja.attention = cw;
ja.peek = uw;
function ow() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: aw },
    exit: { strikethrough: lw }
  };
}
function sw() {
  return {
    handlers: { delete: ja },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: rw
      }
    ]
  };
}
function aw(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function lw(e) {
  this.exit(e);
}
function ja(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function cw() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function uw() {
  return "~";
}
function dw(e) {
  return e.length;
}
function fw(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || dw, s = [], o = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const g = [], w = [];
    let y = -1;
    for (e[d].length > c && (c = e[d].length); ++y < e[d].length; ) {
      const N = hw(e[d][y]);
      if (n.alignDelimiters !== !1) {
        const k = r(N);
        w[y] = k, (l[y] === void 0 || k > l[y]) && (l[y] = k);
      }
      g.push(N);
    }
    o[d] = g, a[d] = w;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      s[f] = Bc(i[f]);
  else {
    const g = Bc(i);
    for (; ++f < c; )
      s[f] = g;
  }
  f = -1;
  const h = [], p = [];
  for (; ++f < c; ) {
    const g = s[f];
    let w = "", y = "";
    g === 99 ? (w = ":", y = ":") : g === 108 ? w = ":" : g === 114 && (y = ":");
    let N = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - w.length - y.length
    );
    const k = w + "-".repeat(N) + y;
    n.alignDelimiters !== !1 && (N = w.length + N + y.length, N > l[f] && (l[f] = N), p[f] = N), h[f] = k;
  }
  o.splice(1, 0, h), a.splice(1, 0, p), d = -1;
  const m = [];
  for (; ++d < o.length; ) {
    const g = o[d], w = a[d], y = n.fillRows === !1 ? Math.max(1, o[d === 1 ? 0 : d].length) : c;
    f = -1;
    const N = [];
    for (; ++f < y; ) {
      const k = g[f] || "";
      let M = "", T = "";
      if (n.alignDelimiters !== !1) {
        const P = l[f] - (w[f] || 0), C = s[f];
        if (C === 114)
          M = " ".repeat(P);
        else if (C === 99) {
          const S = P / 2;
          P % 2 ? (M = " ".repeat(S + 0.5), T = " ".repeat(S - 0.5)) : (M = " ".repeat(S), T = M);
        } else
          T = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !f && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && k === "") && (n.delimiterStart !== !1 || f) && N.push(" "), n.alignDelimiters !== !1 && N.push(M), N.push(k), n.alignDelimiters !== !1 && N.push(T), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || f !== y - 1) && N.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? N.join("").replace(/ +$/, "") : N.join("")
    );
  }
  return m.join(`
`);
}
function hw(e) {
  return e == null ? "" : String(e);
}
function Bc(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function pw(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    mw
  );
  return r(), o;
}
function mw(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function gw(e, t) {
  return jc(e, t.inConstruct, !0) && !jc(e, t.notInConstruct, !1);
}
function jc(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function _c(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && gw(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function xw(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function yw(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function bw(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function ww(e, t, n, i) {
  const r = bw(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (yw(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(s, vw);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(xw(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function vw(e, t, n) {
  return (n ? "" : "    ") + e;
}
function _a(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function kw(e, t, n, i) {
  const r = _a(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function Ei(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Ir(e) {
  if (e === null || tt(e) || Sn(e))
    return 1;
  if (Qr(e))
    return 2;
}
function Fr(e, t, n) {
  const i = Ir(e), r = Ir(t);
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
dh.peek = Mw;
function dh(e, t, n, i) {
  const r = Nw(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), d = Fr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Ei(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Fr(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Ei(f));
  const p = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function Mw(e, t, n) {
  return n.options.emphasis || "*";
}
function fh(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), ah(e, s, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return o(l, f, d);
  }
}
const Sw = {};
function Wa(e, t) {
  const n = Sw, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return hh(e, i, r);
}
function hh(e, t, n) {
  if (Tw(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Wc(e.children, t, n);
  }
  return Array.isArray(e) ? Wc(e, t, n) : "";
}
function Wc(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = hh(e[r], t, n);
  return i.join("");
}
function Tw(e) {
  return !!(e && typeof e == "object");
}
function Cw(e, t) {
  let n = !1;
  return fh(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, wi;
  }), !!((!e.depth || e.depth < 3) && Wa(e) && (t.options.setext || n));
}
function Aw(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (Cw(e, n)) {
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
  return /^[\t ]/.test(c) && (c = Ei(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
ph.peek = Pw;
function ph(e) {
  return e.value || "";
}
function Pw() {
  return "<";
}
mh.peek = Ew;
function mh(e, t, n, i) {
  const r = _a(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function Ew() {
  return "!";
}
gh.peek = Dw;
function gh(e, t, n, i) {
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
function Dw() {
  return "!";
}
xh.peek = Rw;
function xh(e, t, n) {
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
function Rw() {
  return "`";
}
function yh(e, t) {
  const n = Wa(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
bh.peek = Lw;
function bh(e, t, n, i) {
  const r = _a(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (yh(e, n)) {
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
function Lw(e, t, n) {
  return yh(e, n) ? "<" : "[";
}
wh.peek = Vw;
function wh(e, t, n, i) {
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
function Vw() {
  return "[";
}
function Ua(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function Iw(e) {
  const t = Ua(e), n = e.options.bulletOther;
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
function Fw(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function vh(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Ow(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? Fw(n) : Ua(n);
  const a = e.ordered ? o === "." ? ")" : "." : Iw(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), vh(n) === o && d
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
function $w(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function zw(e, t, n, i) {
  const r = $w(n);
  let s = n.bulletCurrent || Ua(n);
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
  function d(f, h, p) {
    return h ? (p ? "" : " ".repeat(o)) + f : (p ? s : s + " ".repeat(o - s.length)) + f;
  }
}
function Bw(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const jw = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Jr([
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
function _w(e, t, n, i) {
  return (e.children.some(function(o) {
    return jw(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Ww(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
kh.peek = Uw;
function kh(e, t, n, i) {
  const r = Ww(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), d = Fr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Ei(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Fr(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Ei(f));
  const p = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function Uw(e, t, n) {
  return n.options.strong || "*";
}
function Hw(e, t, n, i) {
  return n.safe(e.value, i);
}
function Gw(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function qw(e, t, n) {
  const i = (vh(n) + (n.options.ruleSpaces ? " " : "")).repeat(Gw(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const As = {
  blockquote: pw,
  break: _c,
  code: ww,
  definition: kw,
  emphasis: dh,
  hardBreak: _c,
  heading: Aw,
  html: ph,
  image: mh,
  imageReference: gh,
  inlineCode: xh,
  link: bh,
  linkReference: wh,
  list: Ow,
  listItem: zw,
  paragraph: Bw,
  root: _w,
  strong: kh,
  text: Hw,
  thematicBreak: qw
};
function Kw() {
  return {
    enter: {
      table: Xw,
      tableData: Uc,
      tableHeader: Uc,
      tableRow: Qw
    },
    exit: {
      codeText: Zw,
      table: Yw,
      tableData: Vo,
      tableHeader: Vo,
      tableRow: Vo
    }
  };
}
function Xw(e) {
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
function Yw(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Qw(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Vo(e) {
  this.exit(e);
}
function Uc(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Zw(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Jw));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Jw(e, t) {
  return t === "|" ? t : e;
}
function ev(e) {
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
    join: [tv],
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
  function o(p, m, g, w) {
    const y = d(p, g, w), N = y[0];
    if (N) {
      let k = p.align ? p.align.length : 0, M = -1;
      if (!k)
        for (; ++M < y.length; )
          y[M].length > k && (k = y[M].length);
      for (; N.length < k; ) N.push("");
    }
    return c(y, p.align);
  }
  function a(p, m, g, w) {
    const y = f(p, g, w), N = c([y]);
    return N.slice(0, N.indexOf(`
`));
  }
  function l(p, m, g, w) {
    const y = g.enter("tableCell"), N = g.enter("phrasing"), k = g.containerPhrasing(p, {
      ...w,
      before: s,
      after: s
    });
    return N(), y(), k;
  }
  function c(p, m) {
    return fw(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(p, m, g) {
    const { children: w } = p;
    let y = -1;
    const N = [], k = m.enter("table");
    for (; ++y < w.length; )
      N[y] = f(w[y], m, g);
    return k(), N;
  }
  function f(p, m, g) {
    const { children: w } = p;
    let y = -1;
    const N = [], k = m.enter("tableRow");
    for (; ++y < w.length; )
      N[y] = l(w[y], p, m, g);
    return k(), N;
  }
  function h(p, m, g) {
    const w = As.inlineCode(p, m, g);
    if (!g.stack.includes("tableCell")) return w;
    const y = [];
    let N = 0, k = w.indexOf("|");
    for (; k !== -1; ) {
      let M = k;
      for (; M > N && w.charCodeAt(M - 1) === 92; )
        M--;
      y.push(w.slice(N, k)), (k - M) % 2 === 0 && y.push("\\"), N = k, k = w.indexOf("|", k + 1);
    }
    return y.push(w.slice(N)), y.join("");
  }
}
function tv(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && nv(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function nv(e, t) {
  let n = !1;
  return fh(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, wi;
  }), !!((!e.depth || e.depth < 3) && Wa(e) && (t.options.setext || n));
}
function iv() {
  return {
    exit: {
      taskListCheckValueChecked: Hc,
      taskListCheckValueUnchecked: Hc,
      paragraph: ov
    }
  };
}
function rv() {
  return {
    handlers: { paragraph: sv },
    join: [av]
  };
}
function Hc(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function ov(e) {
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
function sv(e, t, n, i) {
  if (!t || t.type !== "listItem" || Nh(t) !== e)
    return As.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = As.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function av(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Nh(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Nh(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function lv() {
  return [
    Vb(),
    tw(),
    ow(),
    Kw(),
    iv()
  ];
}
function cv(e) {
  return {
    extensions: [
      Ib(),
      nw(e),
      sw(),
      ev(e),
      rv()
    ]
  };
}
function wr(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const Gc = {}.hasOwnProperty;
function uv(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    dv(t, e[n]);
  return t;
}
function dv(e, t) {
  let n;
  for (n in t) {
    const r = (Gc.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        Gc.call(r, o) || (r[o] = []);
        const a = s[o];
        fv(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function fv(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  wr(e, 0, 0, i);
}
const hv = {
  tokenize: bv,
  partial: !0
}, Mh = {
  tokenize: wv,
  partial: !0
}, Sh = {
  tokenize: vv,
  partial: !0
}, Th = {
  tokenize: kv,
  partial: !0
}, pv = {
  tokenize: Nv,
  partial: !0
}, Ch = {
  name: "wwwAutolink",
  tokenize: xv,
  previous: Ph
}, Ah = {
  name: "protocolAutolink",
  tokenize: yv,
  previous: Eh
}, Ht = {
  name: "emailAutolink",
  tokenize: gv,
  previous: Dh
}, Lt = {};
function mv() {
  return {
    text: Lt
  };
}
let an = 48;
for (; an < 123; )
  Lt[an] = Ht, an++, an === 58 ? an = 65 : an === 91 && (an = 97);
Lt[43] = Ht;
Lt[45] = Ht;
Lt[46] = Ht;
Lt[95] = Ht;
Lt[72] = [Ht, Ah];
Lt[104] = [Ht, Ah];
Lt[87] = [Ht, Ch];
Lt[119] = [Ht, Ch];
function gv(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(f) {
    return !Ps(f) || !Dh.call(i, i.previous) || Ha(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Ps(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(pv, d, c)(f) : f === 45 || f === 95 || Ba(f) ? (s = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return s && r && Pi(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function xv(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !Ph.call(i, i.previous) || Ha(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(hv, e.attempt(Mh, e.attempt(Sh, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function yv(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(f) {
    return (f === 72 || f === 104) && Eh.call(i, i.previous) && !Ha(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (Pi(f) && r.length < 5)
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
    return f === null || kb(f) || tt(f) || Sn(f) || Qr(f) ? n(f) : e.attempt(Mh, e.attempt(Sh, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function bv(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function wv(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(Th, l, a)(c) : c === null || tt(c) || Sn(c) || c !== 45 && Qr(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function vv(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(Th, t, s)(o) : o === null || tt(o) || Sn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function kv(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || tt(a) || Sn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || tt(a) || Sn(a) ? t(a) : i(a);
  }
  function s(a) {
    return Pi(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : Pi(a) ? (e.consume(a), o) : n(a);
  }
}
function Nv(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Ba(s) ? n(s) : t(s);
  }
}
function Ph(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || tt(e);
}
function Eh(e) {
  return !Pi(e);
}
function Dh(e) {
  return !(e === 47 || Ps(e));
}
function Ps(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Ba(e);
}
function Ha(e) {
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
function Mv(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function $t(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return Ot(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Ot(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Sv = {
  partial: !0,
  tokenize: Tv
};
function Tv(e, t, n) {
  return i;
  function i(s) {
    return Ot(s) ? $t(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || Gn(s) ? t(s) : n(s);
  }
}
const Cv = {
  tokenize: Iv,
  partial: !0
};
function Av() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Rv,
        continuation: {
          tokenize: Lv
        },
        exit: Vv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Dv
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Pv,
        resolveTo: Ev
      }
    }
  };
}
function Pv(e, t, n) {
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
    const c = _i(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Ev(e, t) {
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
function Dv(e, t, n) {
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
      f === null || f === 91 || tt(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(_i(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return tt(f) || (o = !0), s++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), s++, c) : c(f);
  }
}
function Rv(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let s, o = 0, a;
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
      o > 999 || // Closing brace with nothing.
      m === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      m === null || m === 91 || tt(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = _i(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return tt(m) || (a = !0), o++, e.consume(m), m === 92 ? f : d;
  }
  function f(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), o++, d) : d(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(s) || r.push(s), $t(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function Lv(e, t, n) {
  return e.check(Sv, t, e.attempt(Cv, t, n));
}
function Vv(e) {
  e.exit("gfmFootnoteDefinition");
}
function Iv(e, t, n) {
  const i = this;
  return $t(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function Fv(e) {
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
            }, h = [["enter", d, a], ["enter", o[c][1], a], ["exit", o[c][1], a], ["enter", f, a]], p = a.parser.constructs.insideSpan.null;
            p && wr(h, h.length, 0, Mv(p, o.slice(c + 1, l), a)), wr(h, h.length, 0, [["exit", f, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", d, a]]), wr(o, c - 1, l - c + 3, h), l = c + h.length - 2;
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
    function h(m) {
      return c === 126 && d[d.length - 1][1].type !== "characterEscape" ? l(m) : (o.enter("strikethroughSequenceTemporary"), p(m));
    }
    function p(m) {
      const g = Ir(c);
      if (m === 126)
        return f > 1 ? l(m) : (o.consume(m), f++, p);
      if (f < 2 && !n) return l(m);
      const w = o.exit("strikethroughSequenceTemporary"), y = Ir(m);
      return w._open = !y || y === 2 && !!g, w._close = !g || g === 2 && !!y, a(m);
    }
  }
}
class Ov {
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
    $v(this, t, n, i);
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
function $v(e, t, n, i) {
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
function zv(e, t) {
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
function Bv() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: jv,
        resolveAll: _v
      }
    }
  };
}
function jv(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(v) {
    let z = i.events.length - 1;
    for (; z > -1; ) {
      const {
        type: re
      } = i.events[z][1];
      if (re === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      re === "linePrefix")
        z--;
      else
        break;
    }
    const U = z > -1 ? i.events[z][1].type : null, B = U === "tableHead" || U === "tableRow" ? P : l;
    return B === P && i.parser.lazy[i.now().line] ? n(v) : B(v);
  }
  function l(v) {
    return e.enter("tableHead"), e.enter("tableRow"), c(v);
  }
  function c(v) {
    return v === 124 || (o = !0, s += 1), d(v);
  }
  function d(v) {
    return v === null ? n(v) : Gn(v) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(v), e.exit("lineEnding"), p) : n(v) : Ot(v) ? $t(e, d, "whitespace")(v) : (s += 1, o && (o = !1, r += 1), v === 124 ? (e.enter("tableCellDivider"), e.consume(v), e.exit("tableCellDivider"), o = !0, d) : (e.enter("data"), f(v)));
  }
  function f(v) {
    return v === null || v === 124 || tt(v) ? (e.exit("data"), d(v)) : (e.consume(v), v === 92 ? h : f);
  }
  function h(v) {
    return v === 92 || v === 124 ? (e.consume(v), f) : f(v);
  }
  function p(v) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(v) : (e.enter("tableDelimiterRow"), o = !1, Ot(v) ? $t(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(v) : m(v));
  }
  function m(v) {
    return v === 45 || v === 58 ? w(v) : v === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(v), e.exit("tableCellDivider"), g) : T(v);
  }
  function g(v) {
    return Ot(v) ? $t(e, w, "whitespace")(v) : w(v);
  }
  function w(v) {
    return v === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(v), e.exit("tableDelimiterMarker"), y) : v === 45 ? (s += 1, y(v)) : v === null || Gn(v) ? M(v) : T(v);
  }
  function y(v) {
    return v === 45 ? (e.enter("tableDelimiterFiller"), N(v)) : T(v);
  }
  function N(v) {
    return v === 45 ? (e.consume(v), N) : v === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(v), e.exit("tableDelimiterMarker"), k) : (e.exit("tableDelimiterFiller"), k(v));
  }
  function k(v) {
    return Ot(v) ? $t(e, M, "whitespace")(v) : M(v);
  }
  function M(v) {
    return v === 124 ? m(v) : v === null || Gn(v) ? !o || r !== s ? T(v) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(v)) : T(v);
  }
  function T(v) {
    return n(v);
  }
  function P(v) {
    return e.enter("tableRow"), C(v);
  }
  function C(v) {
    return v === 124 ? (e.enter("tableCellDivider"), e.consume(v), e.exit("tableCellDivider"), C) : v === null || Gn(v) ? (e.exit("tableRow"), t(v)) : Ot(v) ? $t(e, C, "whitespace")(v) : (e.enter("data"), S(v));
  }
  function S(v) {
    return v === null || v === 124 || tt(v) ? (e.exit("data"), C(v)) : (e.consume(v), v === 92 ? R : S);
  }
  function R(v) {
    return v === 92 || v === 124 ? (e.consume(v), S) : S(v);
  }
}
function _v(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new Ov();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (qc(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, f = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", d, t]])), r = m.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], f = nr(h, t, s, r, void 0, f), s = [0, 0, 0, 0]), o[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], f = nr(h, t, s, r, void 0, f)), s = o, o = [s[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], f = nr(h, t, s, r, n, f)) : o[1] !== 0 && (f = nr(h, t, o, r, n, f)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && qc(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = zv(t.events, n));
  }
  return e;
}
function nr(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, zn(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = zn(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = zn(t.events, n[2]), d = zn(t.events, n[3]), f = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, d)
    };
    if (e.add(n[2], 0, [["enter", f, t]]), i !== 2) {
      const h = t.events[n[2]], p = t.events[n[3]];
      if (h[1].end = Object.assign({}, p[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const m = n[2] + 1, g = n[3] - n[2] - 1;
        e.add(m, g, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", f, t]]);
  }
  return r !== void 0 && (s.end = Object.assign({}, zn(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function qc(e, t, n, i, r) {
  const s = [], o = zn(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function zn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Wv = {
  name: "tasklistCheck",
  tokenize: Hv
};
function Uv() {
  return {
    text: {
      91: Wv
    }
  };
}
function Hv(e, t, n) {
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
    return tt(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Gn(l) ? t(l) : Ot(l) ? e.check({
      tokenize: Gv
    }, t, n)(l) : n(l);
  }
}
function Gv(e, t, n) {
  return $t(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function qv(e) {
  return uv([
    mv(),
    Av(),
    Fv(e),
    Bv(),
    Uv()
  ]);
}
const Kv = {};
function Xv(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Kv, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(qv(n)), s.push(lv()), o.push(cv(n));
}
const Yv = ["img"], Qv = {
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
}, Zv = [Xv];
function Z4({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: $(t && "md-streaming"), children: /* @__PURE__ */ u(
    Wp,
    {
      skipHtml: !0,
      remarkPlugins: Zv,
      disallowedElements: Yv,
      components: Qv,
      children: e
    }
  ) });
}
const Jv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function e2(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Kc({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function J4({ spec: e }) {
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ b("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(K, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ b("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ b("div", { children: [
          /* @__PURE__ */ b("dt", { className: "sr-only", children: [
            ie(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ u("dd", { children: /* @__PURE__ */ b("details", { className: "group", children: [
            /* @__PURE__ */ b("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 break-words", children: ie(t.name) }),
              /* @__PURE__ */ b("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ b("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ u(K, { name: "chevron-down" }) })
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
                ie(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = e2(t);
        return /* @__PURE__ */ b(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: ie(t.name) }),
              /* @__PURE__ */ b("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: Jv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Kc, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Kc, { children: `${e.params.length} setting${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: ie(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function t2(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function eN({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = t2(e), c = e.provisional && n;
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ b("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(K, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ b("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: ie(e.name) }),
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
function tN(e) {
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
function nN({ designs: e, onChoose: t }) {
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
const n2 = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, i2 = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, xe = qs(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ b(
    "button",
    {
      ref: c,
      type: a,
      className: $(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        n2[t],
        t !== "accent" && "disabled:opacity-50",
        i2[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(K, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ u(K, { name: r }) : null
      ]
    }
  );
});
function Wi({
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
        /* @__PURE__ */ u(K, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const r2 = he.out;
function Es({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const s = ut(), o = be(), a = I([]), [l, c] = F(null), d = e.findIndex((g) => g.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (g) => {
    const w = (g + e.length) % e.length;
    a.current[w]?.focus();
  }, m = (g) => {
    g !== n && (kn("toggle"), i(g));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (g) => {
        g.currentTarget.contains(g.relatedTarget) || c(null);
      },
      className: $(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((g, w) => /* @__PURE__ */ b(
        "button",
        {
          ref: (y) => {
            a.current[w] = y;
          },
          type: "button",
          role: "radio",
          "aria-checked": w === f,
          tabIndex: w === h ? 0 : -1,
          onFocus: () => c(w),
          onClick: () => m(g.value),
          onKeyDown: (y) => {
            if (y.key === "ArrowRight" || y.key === "ArrowDown") p(w + 1);
            else if (y.key === "ArrowLeft" || y.key === "ArrowUp") p(w - 1);
            else if (y.key === "Home") p(0);
            else if (y.key === "End") p(e.length - 1);
            else if (y.key === "Enter" || y.key === " ") m(g.value);
            else return;
            y.preventDefault();
          },
          className: $(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            w === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            w === f ? /* @__PURE__ */ u(
              J.span,
              {
                layoutId: s,
                "aria-hidden": !0,
                transition: { duration: o ? 0 : ee.settle, ease: r2 },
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
const o2 = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], s2 = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function iN(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function rN({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, s] = F(""), [o, a] = F(null), [l, c] = F(""), [d, f] = F(null), [h, p] = F(null), m = e.filter((P) => P.state !== "open"), g = e.find((P) => P.state === "open"), [w, y] = F(g?.id);
  if (g && w !== g.id && (y(g.id), s(""), f(null)), !g) return null;
  const N = o ?? g.unit, k = h === g.id || !!i, M = async (P) => {
    if (!(!t || k)) {
      p(g.id), f(null);
      try {
        await t(g, P);
      } catch (C) {
        f(C instanceof Error ? C.message : String(C));
      } finally {
        p(null);
      }
    }
  }, T = (P) => {
    P.preventDefault(), r.trim() && M({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ b("section", { "aria-label": `Size needed: ${ie(g.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((P) => /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: ie(P.name) }),
      /* @__PURE__ */ b("dd", { className: "mono-value text-ink", children: [
        P.state === "guessed" ? "~" : "",
        P.value_mm,
        " mm"
      ] })
    ] }, P.id)) }) : null,
    /* @__PURE__ */ b("form", { onSubmit: T, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "text-label truncate text-ink", children: ie(g.name) }),
        /* @__PURE__ */ b("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ b("span", { className: "text-caption text-muted", children: [
            m.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${ie(g.name)}`,
              disabled: k,
              onClick: () => {
                M({ skip: !0 });
              },
              className: "text-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ b("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ b("div", { className: "flex flex-col gap-[3px]", children: [
          g.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${g.diagram}`, alt: `Where to measure ${ie(g.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: g.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: g.why })
        ] }),
        t ? /* @__PURE__ */ b(X, { children: [
          /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ b("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${ie(g.name)} in ${N === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: N === "in" ? "5/16" : "0",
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
              /* @__PURE__ */ u(Es, { label: "Unit", options: o2, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Es, { label: "Measured with", options: s2, value: l, onValueChange: c }),
          /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(xe, { type: "submit", variant: "accent", size: "md", disabled: k || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ b("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ b(xe, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                M({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(xe, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
function Ds(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function Rh(e, t, n, i = new Qn()) {
  if ("axis" in e) {
    const r = new L(...e.origin);
    return i.makeRotationAxis(new L(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function a2(e, t) {
  const n = new Qn();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? Ds(t.track, i) : -1;
    t && r >= 0 ? Rh(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function to(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function l2(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(to) ? "mm" : "°";
}
function c2(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && to(a)) {
    const l = a[0], c = a[a.length - 1], d = new L(c[3] - l[3], c[7] - l[7], c[11] - l[11]), f = i.localToWorld(i.worldToLocal(n.clone()).add(d)).project(r), h = n.clone().project(r), p = new wt((f.x - h.x) * s / 2, (h.y - f.y) * o / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new wt(Math.min(260, s * 0.45), 0);
}
function u2(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.children.filter((p) => "axis" in e ? Ds(e, p) >= 0 : Ds(e, p) === o), l = a.flatMap((p) => {
      const m = p.geometry.getAttribute("position"), g = Math.ceil(m.count / 4e3);
      return Array.from({ length: Math.ceil(m.count / g) }, (w, y) => new L().fromBufferAttribute(m, y * g));
    });
    if (!l.length) continue;
    const c = l.reduce((p, m) => p.add(m), new L()).divideScalar(l.length), d = new L();
    if ("axis" in e) {
      const p = new L(...e.axis).normalize(), m = new L(...e.origin), g = (k) => k.clone().sub(m).addScaledVector(p, -k.clone().sub(m).dot(p)), w = Math.max(...l.map((k) => g(k).length()));
      let y = g(c);
      y.length() < w * 0.05 && (y = g(l.reduce((k, M) => g(M).length() > g(k).length() ? M : k)));
      const N = l.map((k) => k.clone().sub(m).dot(p));
      d.copy(m).addScaledVector(p, (Math.min(...N) + Math.max(...N)) / 2).addScaledVector(y.normalize(), w * 1.12);
    } else {
      const p = e.matrices[o], m = p[i === n ? 0 : n], g = new L(m[3] - p[i][3], m[7] - p[i][7], m[11] - p[i][11]);
      to(p) && g.length() ? (g.normalize(), d.copy(c).addScaledVector(g, Math.max(...l.map((w) => w.clone().sub(c).dot(g))) * 1.1)) : d.copy(l.reduce((w, y) => y.distanceTo(c) > w.distanceTo(c) ? y : w)).sub(c).multiplyScalar(1.05).add(c);
    }
    const f = e.positions.map((p, m) => d.clone().applyMatrix4(Rh(e, m, o))), h = f.reduce((p, m, g) => g ? p + m.distanceTo(f[g - 1]) : 0, 0);
    (!r || h > r.far) && (r = { path: f, far: h, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function d2(e, t, n, i) {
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
const f2 = (e) => "matrices" in e && e.matrices.every(to);
function h2({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = I({ handle: null, tag: null }), o = I(null), a = I(!1), [l, c] = F(!1), d = () => {
    o.current = null, c(!1);
  }, f = (w) => (y) => {
    s.current[w] = y, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, h = f2(t), p = l2(t), m = t.positions[n] !== t.at, g = Number(t.positions[n].toFixed(p === "mm" ? 1 : 0));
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
        onPointerDown: (w) => {
          if (a.current = !1, w.button !== 0) return;
          const y = i()[n], N = w.currentTarget.offsetParent?.getBoundingClientRect();
          !y || !N || (w.currentTarget.setPointerCapture(w.pointerId), o.current = { id: w.pointerId, dx: y.x - (w.clientX - N.left), dy: y.y - (w.clientY - N.top), frame: n }, c(!0));
        },
        onPointerMove: (w) => {
          w.stopPropagation();
          const y = o.current, N = w.currentTarget.offsetParent?.getBoundingClientRect();
          if (!y || y.id !== w.pointerId || !N) return;
          const k = d2(i(), y.frame, w.clientX - N.left + y.dx, w.clientY - N.top + y.dy);
          k !== y.frame && (y.frame = k, a.current = !0, r(k));
        },
        onPointerUp: (w) => {
          a.current && w.stopPropagation(), d();
        },
        onWheel: (w) => w.currentTarget.parentElement?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", w.nativeEvent)),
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
        hidden: !l && !m,
        className: "mono-value pointer-events-none absolute top-0 left-0 z-30 rounded-[4px] border border-ink bg-ground px-2 py-1 text-ink",
        style: { visibility: "hidden" },
        children: [
          g,
          p === "mm" ? " mm" : "°"
        ]
      }
    )
  ] });
}
const Ga = 5e3, Io = 1e4, Fo = /* @__PURE__ */ new WeakMap();
function ri(e) {
  if (Fo.has(e)) return Fo.get(e);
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
  return Fo.set(e, n), n;
}
function Jn(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const qe = (e, t) => new L(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function Lh(e) {
  const t = e.length, n = e.reduce((m, g) => m + g[0], 0) / t, i = e.reduce((m, g) => m + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [m, g] of e) {
    const [w, y] = [m - n, g - i], N = w * w + y * y;
    r += w * w, s += w * y, o += y * y, a += w * N, l += y * N;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [d, f] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], h = Math.sqrt(d * d + f * f + (r + o) / t), p = Math.max(...e.map(([m, g]) => Math.abs(Math.hypot(m - n - d, g - i - f) - h)));
  return { x: d + n, y: f + i, r: h, off: p };
}
function p2(e) {
  const t = e.length / 9;
  if (t > Ga) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let M = 0; M < t; M++) {
    const [T, P, C] = [qe(e, M * 3), qe(e, M * 3 + 1), qe(e, M * 3 + 2)], S = P.sub(T).cross(C.sub(T));
    r.push(S.length()), i = Math.max(i, r[M]), n.push(S.normalize());
  }
  const s = n.filter((M, T) => r[T] > i * 1e-3);
  let o = new L();
  for (const M of s) {
    const T = new L().crossVectors(s[0], M);
    T.lengthSq() > o.lengthSq() && (o = T);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((M) => Math.abs(M) > 1e-3) < 0 && o.negate(), s.some((M) => Math.abs(M.dot(o)) > 4e-3))) return null;
  const l = new L().crossVectors(o, Math.abs(o.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), c = new L().crossVectors(o, l), d = [];
  let [f, h] = [1 / 0, -1 / 0];
  for (let M = 0; M < t * 3; M++) {
    const T = qe(e, M);
    d.push([T.dot(l), T.dot(c)]), f = Math.min(f, T.dot(o)), h = Math.max(h, T.dot(o));
  }
  const p = Lh(d);
  if (!p || p.off > 5e-3 + p.r * 5e-4) return null;
  const m = [...new Set(d.map(([M, T]) => Math.round(Math.atan2(T - p.y, M - p.x) * 18e3 / Math.PI) / 100))].sort((M, T) => M - T);
  if (m.length < 4) return null;
  const g = m.map((M, T) => (m[(T + 1) % m.length] - M + 360) % 360 || 360).sort((M, T) => T - M), w = g[0] < 60 && g[0] < g[1] * 1.8, y = qe(e, 0).add(qe(e, 1)).add(qe(e, 2)).divideScalar(3), N = l.clone().multiplyScalar(p.x).addScaledVector(c, p.y), k = y.sub(N);
  return k.addScaledVector(o, -k.dot(o)), { axis: o, foot: N, radius: p.r, hollow: n[0].dot(k) < 0, lo: f, hi: h, turn: w ? 360 : 360 - g[0], step: w ? g[0] : g[1] };
}
function ei(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Ga ? null : p2(Jn(e, t.faces[n]))), t.round.get(n);
}
const Vh = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, Je = (e) => [e.x, e.y, e.z], bt = (e) => `${Math.round(e.x * Io)},${Math.round(e.y * Io)},${Math.round(e.z * Io)}`;
function Ih(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [qe(e, n * 3), qe(e, n * 3 + 1), qe(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(bt);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function Rs([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function m2(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const h of e) for (const p of h) n.set(bt(p), [...n.get(bt(p)) ?? [], h]);
  const i = (h, p) => {
    const m = (n.get(bt(h)) ?? []).filter((y) => y !== p);
    if (m.length !== 1) return null;
    const [g, w] = m[0];
    return bt(g) === bt(h) ? [g, w] : [w, g];
  }, r = ([h, p]) => p.clone().sub(h).normalize(), s = (h, p) => Math.acos(Math.max(-1, Math.min(1, r(h).dot(r(p))))) * 180 / Math.PI, o = ([h, p]) => h.distanceTo(p), a = ([h, p]) => [p, h], l = [t, a(t)].some((h) => {
    const p = i(h[1], t);
    return !!p && s(h, p) > 0.3 && s(h, p) < 25 && o(p) < o(h) * 3 && o(h) < o(p) * 3;
  }), c = (h) => {
    const p = [];
    let m = t, g = h;
    for (let w = 0; w < e.length; w++) {
      const y = (n.get(bt(g[1])) ?? []).filter((M) => M !== m), N = i(g[1], m);
      if (!N || y[0] === t) break;
      const k = s(g, N);
      if (l ? k > 25 || o(N) > o(g) * 3 : k > 0.5) break;
      p.push(N[1]), m = y[0], g = N;
    }
    return p;
  }, d = c(t);
  return { points: l && d.length > 0 && bt(d[d.length - 1]) === bt(t[0]) ? [t[0], t[1], ...d] : [...c(a(t)).reverse(), t[0], t[1], ...d], curved: l };
}
const Bn = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...Je(e[n]), ...Je(t), ...Je(t)]) : [0, 1, 2].flatMap(() => Je(e[0]))), Xc = (e) => e[0].distanceTo(e[e.length - 1]);
function Di(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: Je(n.clone().applyMatrix4(e.matrix)), normal: Je(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, d = (y) => Je(y.clone().applyMatrix4(e.matrix)), f = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: Bn([n]) }), h = ri(o);
  if (!h) return f();
  const p = h.of[t];
  if (p === void 0 || h.faces[p].length > Ga) return f();
  const m = Jn(o, h.faces[p]);
  if (r > 0) {
    let y = null;
    h.border.has(p) || h.border.set(p, Ih(m));
    const N = h.border.get(p);
    for (const k of N) {
      const M = Rs(k, n).distanceTo(n);
      M <= r && (!y || M < y.far) && (y = { line: k, far: M });
    }
    if (y) {
      const { points: k, curved: M } = m2(N, y.line), T = [k[0], k[k.length - 1]].find((Y) => Y.distanceTo(n) <= r), P = bt(k[0]) === bt(k[k.length - 1]);
      if (T && !P && Xc(k) > r * 3)
        return { feature: { ...c, kind: "corner", at: d(T) }, mesh: e, shape: Bn([T]) };
      if (!M) return { feature: { ...c, kind: "edge", length: Xc(k) }, mesh: e, shape: Bn(k) };
      const [C, S, R] = [k[0], k[Math.floor(k.length / 3)], k[Math.floor(k.length * 2 / 3)]], v = S.clone().sub(C).cross(R.clone().sub(C)).normalize(), z = S.clone().sub(C).normalize(), U = new L().crossVectors(v, z), B = v.lengthSq() ? Lh(k.map((Y) => [Y.dot(z), Y.dot(U)])) : null, re = k.every((Y) => Math.abs(Y.clone().sub(C).dot(v)) < 0.01), _ = Math.max(...k.slice(1).map((Y, H) => Y.distanceTo(k[H]))), oe = k.slice(1).reduce((Y, H, V) => Y + H.distanceTo(k[V]), 0);
      if (B && re && B.off < 5e-3 + B.r * 5e-4) {
        const Y = z.clone().multiplyScalar(B.x).addScaledVector(U, B.y).addScaledVector(v, C.dot(v)), H = B.r - Math.sqrt(Math.max(0, B.r ** 2 - (_ / 2) ** 2));
        return {
          feature: { ...c, kind: P ? "rim" : "arc", across: B.r * 2, axis: Je(v.transformDirection(e.matrix)), center: d(Y), slack: H },
          mesh: e,
          shape: Bn(k)
        };
      }
      return { feature: { ...c, kind: "arc", length: oe, slack: _ / 8 }, mesh: e, shape: Bn(k) };
    }
  }
  const g = ei(o, h, p);
  if (g) {
    const y = h.faces.flatMap((P, C) => {
      const S = ei(o, h, C);
      return S && Vh(g, S) && S.lo < g.hi - 0.01 && S.hi > g.lo + 0.01 ? [{ i: C, other: S }] : [];
    }), k = Math.min(360, y.reduce((P, C) => P + C.other.turn, 0)) > 350, [M, T] = [Math.min(...y.map((P) => P.other.lo)), Math.max(...y.map((P) => P.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? k ? "hole" : "groove" : k ? "post" : "round",
        across: g.radius * 2,
        length: T - M,
        axis: Je(g.axis.clone().transformDirection(e.matrix)),
        center: d(g.foot.clone().addScaledVector(g.axis, (M + T) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: y.length > 1 ? Jn(o, y.flatMap((P) => h.faces[P.i])) : m
    };
  }
  let w = !0;
  for (let y = 0; w && y < m.length / 3; y++) w = Math.abs(qe(m, y).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: w ? "face" : "curved", slack: w ? 0 : 0.1 }, mesh: e, shape: m };
}
function g2({ feature: e, mesh: t }) {
  const n = new L(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: Bn([n]) };
}
function x2(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = ri(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, d) => {
      const f = ei(o.geometry, l, d);
      if (!f?.hollow) return;
      const h = a.direction.dot(f.axis);
      if (Math.abs(h) < 0.05) return;
      const p = h < 0 ? f.hi : f.lo, m = (p - a.origin.dot(f.axis)) / h;
      if (m <= 0 || n && m >= n.far) return;
      a.at(m, new L()).sub(f.foot).addScaledVector(f.axis, -p).length() < f.radius && (n = { mesh: o, triangle: c[0], far: m });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new L()).applyMatrix4(i.mesh.matrix.clone().invert()), s = Di(i.mesh, i.triangle, r, new L(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: Je(e.direction.clone().negate()) } }, far: i.far } : null;
}
function y2(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = ri(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, d) => {
      const f = l.has(d) ? null : ei(o.geometry, a, d);
      if (!f || Math.abs(f.radius * 2 - i) > 0.01) return;
      const h = Jn(o.geometry, c.slice(0, 1)), p = qe(h, 0).add(qe(h, 1)).add(qe(h, 2)).divideScalar(3), m = Di(o, c[0], p, new L(0, 0, 1), 0);
      a.faces.forEach((w, y) => {
        const N = ei(o.geometry, a, y);
        N && Vh(f, N) && N.lo < f.hi - 0.01 && N.hi > f.lo + 0.01 && l.add(y);
      });
      const g = Math.max(m.feature.length, r) < Math.min(m.feature.length, r) * 1.5;
      m.feature.kind === n && g && s.push(m);
    });
  }
  return s.length ? s : [e];
}
const b2 = new L(), w2 = new L();
function v2(e, t, n, i) {
  const r = t.clone().sub(e), s = i.clone().sub(n), o = e.clone().sub(n), [a, l, c] = [r.lengthSq(), s.lengthSq(), s.dot(o)], d = (p) => Math.max(0, Math.min(1, p));
  let [f, h] = [0, 0];
  if (a < 1e-12) h = l < 1e-12 ? 0 : d(c / l);
  else {
    const p = r.dot(o);
    if (l < 1e-12) f = d(-p / a);
    else {
      const m = r.dot(s), g = a * l - m * m;
      f = g > 1e-12 ? d((m * c - p * l) / g) : 0, h = (m * f + c) / l, h < 0 ? (h = 0, f = d(-p / a)) : h > 1 && (h = 1, f = d((m - p) / a));
    }
  }
  return [r.multiplyScalar(f).add(e), s.multiplyScalar(h).add(n)];
}
function Yc(e, t, n) {
  const i = n.getNormal(new L());
  if (!i.lengthSq()) return null;
  const [r, s] = [b2.copy(e).sub(n.a).dot(i), w2.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function k2(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const d = l.distanceTo(c);
    d < (s?.far ?? n) && (s = { far: d, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let f = 0; f < 3; f++) o(...v2(i[l], i[(l + 1) % 3], r[f], r[(f + 1) % 3]));
    const [c, d] = [Yc(i[l], i[(l + 1) % 3], t), Yc(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), d && o(d, d);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new L()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new L()), l);
  return s;
}
function Qc(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => qe(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Qu(r, s, o), lo: Je(a), hi: Je(l) };
  });
}
const Zc = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function N2(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Qc(e.shape, e.mesh.matrix), Qc(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Zc(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Zc(a, c) >= o.far ** 2 || (o = k2(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: Je(o.from), to: Je(o.to) };
}
function M2(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new L(...i.at).distanceTo(new L(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, d) => c === t.shape[d]), a = o ? { mm: s, from: i.at, to: r.at } : N2(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new L(...i.axis);
    if (Math.abs(c.dot(new L(...r.axis))) > 0.9999) {
      const d = new L(...r.center).sub(new L(...i.center));
      l.centers = d.addScaledVector(c, -d.dot(c)).length();
    }
  }
  return l;
}
const S2 = 20, T2 = 40, Jc = 1.8, C2 = 60, Oo = (e) => [e.x, e.y, e.z];
function eu(e, t, n, i) {
  const r = ri(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = ei(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = Jn(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new L().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function A2(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new L(), new L(), new L()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, d = l.geometry.getAttribute("position");
    if (!c) continue;
    const f = l === t ? ri(t.geometry)?.of : void 0;
    for (let h = 0; h < c.count / 3; h++) {
      if (f && f[h] === f[n]) continue;
      a.forEach((N, k) => N.fromBufferAttribute(d, c.getX(h * 3 + k)));
      const p = a.filter((N) => !o(N, r) && !o(N, s));
      if (p.length !== 1) continue;
      const m = r.clone().add(s).multiplyScalar(0.5), g = eu(t, n, i, m), w = eu(l, h, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), m);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(w.normal)))) * 180 / Math.PI >= (g.sure && w.sure ? S2 : T2) && p[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function P2(e, t, n, i, r, s) {
  const o = ri(t.geometry);
  if (!o) return null;
  const a = (m, g, w, y = !1) => ({
    found: w,
    spot: { id: `${t.uuid}:${w.shape.slice(0, 9).join()}`, kind: m, at: Oo(g), normal: Oo(r), shown: Oo(g.clone().applyMatrix4(t.matrix)), tight: y }
  }), l = Di(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let m = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [w, y] = [0, 3].map((M) => new L().fromArray(l.shape, g + M)), N = Rs([w, y], i), k = N.distanceTo(i);
      (!m || k < m.far) && (m = { at: N, a: w, b: y, far: k });
    }
    if (m && A2(e, t, n, r, m.a, m.b)) return a("round", m.at, l);
  }
  const c = Di(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const d = o.faces[o.of[n]], f = Ih(Jn(t.geometry, d)), h = (m) => f.reduce((g, w) => Math.min(g, Rs(w, m).distanceTo(m)), 1 / 0);
  if (h(i) >= Jc) return a("hole", i.clone(), c);
  const p = Math.ceil(d.length / C2);
  for (let m = 0; m < d.length; m += p) {
    const [g, w, y] = [0, 3, 6].map((N) => new L().fromArray(c.shape, m * 9 + N));
    if (h(g.add(w).add(y).divideScalar(3)) >= Jc) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function oN(e, t, n) {
  const i = new Xo().setFromQuaternion(new kr().setFromUnitVectors(new L(0, 0, 1), new L(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const E2 = 2;
function D2(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new L(), new L(), new L()];
  for (const h of e) {
    h.updateMatrix();
    const p = h.geometry.getAttribute("position"), m = h.geometry.index, g = m ? m.count : p.count;
    for (let w = 0; w < g; w += 3) {
      let y = 0;
      for (let N = 0; N < 3; N++) {
        const k = l[N].fromBufferAttribute(p, m ? m.getX(w + N) : w + N).applyMatrix4(h.matrix).dot(r) - o;
        if (k > 0.02) return null;
        k > -0.02 && y++;
      }
      if (y === 3) for (const N of l) a.push(N.x, N.y, N.z);
    }
  }
  if (R2(a, r)) return null;
  const c = n.matrix.clone().invert(), d = new Float32Array(a.length);
  for (let h = 0; h < a.length; h += 3) new L(a[h], a[h + 1], a[h + 2]).applyMatrix4(c).toArray(d, h);
  const { piece: f } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: f?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: d
  };
}
function R2(e, t) {
  if (!e.length) return !0;
  const n = new L().crossVectors(t, Math.abs(t.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), i = new L().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const d = new L(e[c], e[c + 1], e[c + 2]), f = d.dot(n) * s + d.dot(i) * o;
      a = Math.min(a, f), l = Math.max(l, f);
    }
    if (l - a < E2) return !0;
  }
  return !1;
}
function tu(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function L2(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let s = null, o = null, a = null;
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
    const [g, w] = m.map(([N, k]) => ({ clientX: N * innerWidth, clientY: k * innerHeight }));
    if (p) {
      if (![g, w].every((N) => document.elementFromPoint(N.clientX, N.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const y = tu(g, w);
    a && !p && l(a, y), a = y;
  }
  window.addEventListener("nurb-touch", c, r);
  function d(h) {
    if (!t.enabled || t.hasTouchPair()) return;
    const p = h.targetTouches;
    if (p.length !== 2) {
      s = null;
      return;
    }
    h.preventDefault(), n();
    const m = tu(p[0], p[1]);
    s && h.type === "touchmove" && l(s, m), s = m;
  }
  function f(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: p, clientY: m, scale: g } = h, w = { x: p, y: m, span: g };
    h.type === "gesturechange" && o && !s && l(o, w), o = h.type === "gestureend" ? null : w;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, d, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, f, r);
  return () => i.abort();
}
class V2 extends hm {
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
const I2 = he.out;
function no({
  label: e,
  items: t,
  align: n = "right",
  above: i,
  className: r,
  menuClassName: s,
  trigger: o,
  footer: a,
  portal: l,
  disabled: c,
  triggerClassName: d,
  onOpenChange: f,
  filter: h
}) {
  const [p, m] = F(!1), [g, w] = F(""), [y, N] = F(), k = I(null), M = I(null), T = I(null), P = ut(), C = I(f);
  C.current = f, j(() => {
    C.current?.(p), p || w("");
  }, [p]);
  const S = g.trim().toLowerCase(), R = S ? t.filter((v) => typeof v.label == "string" && v.label.toLowerCase().includes(S)) : t;
  return Ge(() => {
    if (!p || !l) return;
    const v = T.current?.getBoundingClientRect();
    v && N({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - v.top + 4 } : { top: v.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - v.right } : { left: v.left }
    });
  }, [p, l, n, i]), j(() => {
    if (!p) return;
    const v = (U) => {
      const B = U.target;
      !k.current?.contains(B) && !M.current?.contains(B) && m(!1);
    }, z = (U) => {
      U.key === "Escape" && (m(!1), T.current?.focus());
    };
    return document.addEventListener("pointerdown", v), document.addEventListener("keydown", z), () => {
      document.removeEventListener("pointerdown", v), document.removeEventListener("keydown", z);
    };
  }, [p]), /* @__PURE__ */ b("div", { ref: k, className: $("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: T,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": P,
        disabled: c,
        onClick: (v) => {
          v.preventDefault(), v.stopPropagation(), m((z) => !z);
        },
        onKeyDown: (v) => {
          (v.key !== "Escape" || p) && v.stopPropagation(), v.key === "Escape" && m(!1);
        },
        className: $(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (o ? "rounded-full" : "size-5"),
          !o && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: o ? o(p) : /* @__PURE__ */ u(K, { name: "dots" })
      }
    ),
    zh(
      l,
      /* @__PURE__ */ u(Be, { children: p ? /* @__PURE__ */ b(
        $h,
        {
          id: P,
          ref: M,
          style: l ? y ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: $(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            s
          ),
          children: [
            h ? /* @__PURE__ */ b("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(K, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: F2,
                  value: g,
                  onChange: (v) => w(v.target.value),
                  onKeyDown: (v) => {
                    v.key === "Enter" && R[0] && (R[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && R.length === 0 ? /* @__PURE__ */ u("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              Oh,
              {
                items: R,
                onPick: (v) => {
                  v.onSelect(), v.keepOpen || m(!1);
                }
              }
            ),
            a ? /* @__PURE__ */ u("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-raised px-3 py-2 text-caption text-muted", children: a }) : null
          ]
        }
      ) : null })
    )
  ] });
}
function Fh() {
  const [e, t] = F(null), [n, i] = F(), r = I(null), s = ut();
  Ge(() => {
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
  const o = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = zh(
    !0,
    /* @__PURE__ */ u(Be, { children: e ? /* @__PURE__ */ u(
      $h,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          Oh,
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
function Oh({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(X, { children: e.map((i, r) => /* @__PURE__ */ b(Gs, { children: [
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
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(K, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(K, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function $h({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const s = $1();
  return /* @__PURE__ */ u(
    J.div,
    {
      id: e,
      ref: t,
      role: s ? "menu" : "presentation",
      "aria-hidden": s ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: ee.tick, ease: I2 },
      style: n,
      className: i,
      children: r
    }
  );
}
function F2(e) {
  e?.focus({ preventScroll: !0 });
}
function zh(e, t) {
  return e && typeof document < "u" ? nd(t, document.body) : t;
}
const je = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Bh = Object.keys(je);
function Fn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = je[e].map((f, h) => f + a * n[h] + l * i[h]), d = Bh.filter((f) => je[f].some((h, p) => h && h === c[p])).join(" ");
    return { direction: c, label: d, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const O2 = [
  Fn("Front", "rotateY(0deg)", je.Right, je.Top),
  Fn("Right", "rotateY(90deg)", je.Back, je.Top),
  Fn("Back", "rotateY(180deg)", je.Left, je.Top),
  Fn("Left", "rotateY(-90deg)", je.Front, je.Top),
  Fn("Top", "rotateX(90deg)", je.Right, je.Back),
  Fn("Bottom", "rotateX(-90deg)", je.Right, je.Front)
];
function $2(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function z2({ onSave: e, onClose: t }) {
  const [n, i] = F(""), [r, s] = F(!1), [o, a] = F(null);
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
            ref: B2,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ u("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ b("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ u(xe, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ u(xe, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const B2 = (e) => e?.focus({ preventScroll: !0 });
function j2({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = F(""), [c, d] = F(!1), f = n.find((h) => h.name === i);
  return /* @__PURE__ */ b(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (h) => h.stopPropagation(),
      onPointerUp: (h) => h.stopPropagation(),
      onPointerMove: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: O2.map(({ name: h, rotation: p, cells: m }) => /* @__PURE__ */ u(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${p} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: m.map(({ label: g, direction: w, center: y }) => /* @__PURE__ */ u(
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
                  l(""), t(w);
                },
                children: y && /* @__PURE__ */ u("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: h })
              },
              g
            ))
          },
          h
        )) }) }),
        /* @__PURE__ */ b("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ u("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ u(
            no,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(K, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64 overflow-y-auto!",
              items: [
                ...n.map((h) => ({ label: h.name, section: "Saved views", checked: h === f, onSelect: () => r?.(h) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => d(!0) }] : [],
                ...f && o ? [{ label: `Remove ${f.name}`, onSelect: () => {
                  o(f.name);
                } }] : [],
                ...Bh.map((h, p) => ({ label: h, separated: p === 0 && (n.length > 0 || !!s), onSelect: () => t(je[h]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ u(z2, { onSave: s, onClose: () => d(!1) }) : null
      ]
    }
  );
}
const jh = (e, t) => Math.min(e / 5, t / 110);
function _2(e, t, n) {
  const i = e.diameter / 2, r = jh(i, n);
  return [-1, 1].map((s) => {
    const o = new L().setComponent(e.axis, s), a = new Se(
      new Up(i - r / 2, i + r / 2, 96),
      new We({
        toneMapped: !1,
        color: 1517367,
        side: Cn,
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
function W2(e, t, n, i) {
  const r = e.filter(({ axis: s, center: o, depth: a, diameter: l }) => {
    const c = t.clone().sub(new L(...o)), d = Math.abs(c.getComponent(s)), f = c.setComponent(s, 0), h = l / 2, p = jh(h, i);
    return Math.abs(f.length() - h) > p ? !1 : Math.abs(n.getComponent(s)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= p && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const U2 = 5088255, Ls = () => Nn() ? 7189503 : 2847945, Vs = 9226495, nu = 1.5, ln = Math.PI / 180, H2 = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function G2({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Vi(t / 2, 24, 16);
  if (e === "cylinder") return new Hp(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, d]) => new wt(c, d));
    return new Gp(l, 40).rotateX(Math.PI / 2);
  }
  return new Zu(t, n, i);
}
function _h(e) {
  let t = [new L()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new L(...i), o)));
  return t;
}
function Is(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new Ee(), r = new Ee(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new We({ color: U2, opacity: n, ...s }), a = new Qt({ color: t ? Vs : Ls(), linewidth: nu, ...s }), l = new Qt({ color: t ? Vs : Ls(), linewidth: nu, ...s, opacity: 0.4 }), { motion: c } = e, d = new Ee();
  if (c?.kind === "hinge") {
    const f = new kr().setFromAxisAngle(new L(...H2[c.axis]), c.angle * ln), h = new L(...c.at);
    d.quaternion.copy(f), d.position.copy(h).sub(h.clone().applyQuaternion(f));
  } else c && d.position.set(...c.travel);
  for (const f of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[f.axis], p = new Qn().makeRotationFromEuler(new Xo(f.rotate[0] * ln, f.rotate[1] * ln, f.rotate[2] * ln, "XYZ")).multiply(new Qn().makeRotationFromEuler(new Xo(h[0] * ln, h[1] * ln, h[2] * ln))).setPosition(...f.at), m = G2(f).applyMatrix4(p), g = new vn().fromEdgesGeometry(new Ks(m, 25));
    for (const w of _h(f)) {
      const y = new Se(m, o), N = new vt(g, a);
      if (y.position.copy(w), N.position.copy(w), y.renderOrder = 3, N.renderOrder = 4, r.add(y, N), c?.moves.includes(f.label)) {
        const k = new vt(g, l);
        k.position.copy(w), k.renderOrder = 4, d.add(k);
      }
    }
  }
  return i.add(r, d), i;
}
function Fs(e) {
  return e.updateWorldMatrix(!0, !0), new zt().setFromObject(e.children[0]);
}
function q2(e) {
  e.traverse((t) => {
    t instanceof vt && t.material.color.getHex() !== Vs && t.material.color.setHex(Ls());
  });
}
function K2(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => _h(o).map((a) => a.add(new L(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new L()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const $o = 1e4, iu = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), ru = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function X2(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(qn.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], d = iu(n.count);
  for (let T = 0; T < n.count; T++) {
    const P = a[T] = Math.round(n.getX(T) * $o), C = l[T] = Math.round(n.getY(T) * $o), S = c[T] = Math.round(n.getZ(T) * $o);
    let R = ru(P, C, S) & d.length - 1;
    for (; d[R] >= 0; R = R + 1 & d.length - 1) {
      const v = d[R];
      if (a[v] === P && l[v] === C && c[v] === S) break;
    }
    d[R] < 0 && (d[R] = T), o[T] = d[R];
  }
  const f = iu(r), h = new Int32Array(r), p = new Int32Array(r), m = new Float64Array(r * 3), g = new Uint8Array(r);
  let w = 0;
  const y = (T, P) => {
    let C = ru(o[T], o[P], 0) & f.length - 1;
    for (; f[C] >= 0; C = C + 1 & f.length - 1) {
      const S = f[C];
      if (o[h[S]] === o[T] && o[p[S]] === o[P]) break;
    }
    return C;
  }, N = [], k = (T, P) => N.push(n.getX(T), n.getY(T), n.getZ(T), n.getX(P), n.getY(P), n.getZ(P)), M = [0, 0, 0];
  for (let T = 0; T + 2 < r; T += 3) {
    for (let V = 0; V < 3; V++) M[V] = i ? i.getX(T + V) : T + V;
    const [P, C, S] = M;
    if (o[P] === o[C] || o[C] === o[S] || o[S] === o[P]) continue;
    const [R, v, z] = [n.getX(S) - n.getX(C), n.getY(S) - n.getY(C), n.getZ(S) - n.getZ(C)], [U, B, re] = [n.getX(P) - n.getX(C), n.getY(P) - n.getY(C), n.getZ(P) - n.getZ(C)];
    let [_, oe, Y] = [v * re - z * B, z * U - R * re, R * B - v * U];
    const H = Math.sqrt(_ * _ + oe * oe + Y * Y);
    H > 0 && ([_, oe, Y] = [_ / H, oe / H, Y / H]);
    for (let V = 0; V < 3; V++) {
      const [Q, se] = [M[V], M[(V + 1) % 3]], pe = f[y(se, Q)];
      if (pe >= 0 && g[pe]) {
        _ * m[pe * 3] + oe * m[pe * 3 + 1] + Y * m[pe * 3 + 2] <= s && k(Q, se), g[pe] = 0;
        continue;
      }
      const nt = y(Q, se);
      f[nt] >= 0 || (f[nt] = w, h[w] = Q, p[w] = se, m.set([_, oe, Y], w * 3), g[w++] = 1);
    }
  }
  for (let T = 0; T < w; T++) g[T] && k(h[T], p[T]);
  return new Float32Array(N);
}
const Ri = 256, Y2 = Ri * 8, ou = /* @__PURE__ */ new WeakMap();
function Q2(e) {
  const t = ou.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (Ri * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + Ri * 3, i.count); o < c; o++) {
      const d = i.getX(o);
      for (let f = 0; f < 3; f++) {
        const h = n.getComponent(d, f);
        h < a[f] && (a[f] = h), h > l[f] && (l[f] = h);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return ou.set(e, r), r;
}
function su(e, t, { origin: n, direction: i }) {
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
function Z2(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < Y2 * 3) return Se.prototype.raycast.call(this, e, t);
  const r = Q2(n), s = new qp().copy(e.ray).applyMatrix4(new Qn().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!su(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && su(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * Ri * 3, count: (l / 6 + 1 - c) * Ri * 3 }, Se.prototype.raycast.call(this, e, t);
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
}, Os = [Oe.part, 15131096, 5212803, 9202334, 5991296, 12159594], Or = () => Nn() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Oe.stage, gridMinor: Oe.gridMinor, gridMajor: Oe.gridMajor, gridBorder: Oe.gridBorder }, J2 = { fail: 0.4, warn: 0.38 }, ek = 0.62, tk = 25, Wh = (e, t) => e === "fail" ? t.fail : t.warn, ir = (e, t) => {
  const n = new An();
  return n.setAttribute("position", new Pn(new Float32Array(e), 3)), new vi(n, t);
};
function nk([e, t], n = 10) {
  const i = e / 2, r = t / 2, s = n > 0 ? n : 10, o = s * 5, a = [], l = [];
  for (let p = s; p < i; p += s)
    (p % o === 0 ? l : a).push(p, -r, 0, p, r, 0, -p, -r, 0, -p, r, 0);
  for (let p = s; p < r; p += s)
    (p % o === 0 ? l : a).push(-i, p, 0, i, p, 0, -i, -p, 0, i, -p, 0);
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
  ], f = Or(), h = new Ee();
  return h.add(
    ir(a, new Yt({ color: f.gridMinor, toneMapped: !1 })),
    ir(l, new Yt({ color: f.gridMajor, toneMapped: !1 })),
    ir(d, new Yt({ color: f.gridBorder, toneMapped: !1 })),
    ir(c, new Yt({ color: Oe.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), h;
}
function ik(e) {
  const t = new Ee(), n = new We({ color: Or().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new Se(new Wr(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
const rr = 1.2;
function rk(e) {
  const t = new Se(
    new Zu(1, rr, rr),
    new We({ color: Oe.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + rr * 2, rr / 2), t;
}
const Uh = (e) => {
  const t = e.getSize(new L());
  return Math.max(t.x, t.y, t.z) || 10;
}, au = [0.8, 0.64];
function io(e, t, n) {
  const i = n.getCenter(new L()), r = Uh(n);
  e.up.set(0, 0, 1), e.position.copy(i).add(new L(0.7, -0.75, 0.6)), e.lookAt(i), e.updateMatrixWorld();
  const s = Math.tan(e.fov * Math.PI / 180 / 2), o = new L().setFromMatrixColumn(e.matrixWorld, 0), a = new L().setFromMatrixColumn(e.matrixWorld, 1), l = new L().setFromMatrixColumn(e.matrixWorld, 2);
  let c = r / 2;
  const d = new L();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(i);
    const h = d.dot(l);
    c = Math.max(
      c,
      h + Math.abs(d.dot(o)) / (s * e.aspect * au[0]),
      h + Math.abs(d.dot(a)) / (s * au[1])
    );
  }
  e.position.copy(i).addScaledVector(l, c), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function ok(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Hh(e, t, n) {
  const i = Uh(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Gh(e, t) {
  return e.updateMatrixWorld(), new Zp().setFromProjectionMatrix(
    new Qn().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const sk = /^color-([0-9a-f]{6})-/, ak = /^piece-\d+-1$/, lk = /^hardware-(brass|steel|rubber|bulb)$/, qa = (e) => lk.test(e), st = (e) => e === "context" || qa(e);
function qh(e) {
  const t = sk.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const ck = /^body-\d+-(\d+)$/, $s = (e) => e.userData.color;
function uk(e) {
  const t = e.filter(({ paint: o }) => !st(o)), n = /* @__PURE__ */ new Map(), i = ({ part: o, index: a }) => o || `#${a}`, r = t.flatMap(({ piece: o }) => o ?? []).sort((o, a) => o.index - a.index);
  for (const o of r) n.has(i(o)) || n.set(i(o), n.size);
  const s = t.some(({ paint: o }) => qh(o) !== null);
  return e.map(({ paint: o, piece: a }) => {
    if (s || o === "text" || st(o)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % Os.length : a.index % 2;
    const l = ck.exec(o);
    return l ? Number(l[1]) % Os.length : null;
  });
}
const dk = 1.15, fk = (e) => new vn().setPositions(X2(e, tk)), Kh = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, Jp).l < 0.2, hk = 0.42;
function zs(e, t = hk) {
  const n = new wn(e);
  return Kh(n) ? n.lerp(new wn(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function pk(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, d, f] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: f === void 0 ? void 0 : { part: d, index: Number(f) } };
  }), s = uk(r), o = new Ee(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: d, piece: f } = r[l], h = c.geometry;
    h.attributes.normal || h.computeVertexNormals();
    const p = new Ju({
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
    h.attributes.color && (p.vertexColors = !0);
    const m = new Se(h, p);
    m.raycast = Z2;
    for (const w of [].concat(c.material)) w.dispose();
    m.name = d, c.updateWorldMatrix(!0, !1), m.applyMatrix4(c.matrixWorld), f && (m.userData.piece = f), typeof c.userData.body == "number" && (m.userData.body = c.userData.body), o.add(m);
    const g = (w) => {
      a.has(h) || a.set(h, fk(h)), m.add(new vt(a.get(h), new Qt({ color: w, linewidth: dk, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (qa(d)) {
      const w = d === "hardware-bulb", y = d === "hardware-brass" ? n.brass : d === "hardware-rubber" ? n.rubber : w ? n.bulb : n.steel;
      p.color.setHex(y), p.roughness = d === "hardware-rubber" ? 0.8 : 0.45, w ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, g(zs(y));
      const N = new Se(
        h,
        new We({ color: y, transparent: !0, opacity: 0.35, depthFunc: Kp, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      N.renderOrder = 2, m.add(N);
    } else if (d === "context")
      p.color.setHex(n.context), p.transparent = !0, p.opacity = mk, p.side = Cn;
    else {
      const w = s[l], y = qh(d) ?? (d === "text" ? n.text : ak.test(d) ? n.pieceAlt : w !== null ? Os[w] : n.part);
      m.userData.color = y, p.color.setHex(y), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || g(zs(y));
    }
  }
  return o;
}
const mk = 0.9, gk = 0.16;
function lu(e, t) {
  for (const n of Hi(e)) {
    const { material: i } = n;
    i.transparent !== t && (i.transparent = t, i.opacity = t ? gk : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Ui = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function xk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Ui(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function yk(e, t) {
  for (const n of Ui(e)) n.visible = !t.includes(n.userData.piece.index);
}
const Xh = (e, t) => Ui(e).filter((n) => n.visible && n.userData.piece.index === t), bk = 0.06, wk = 0.25, or = 1e-3;
function vk(e, t) {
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
const kk = (e, t) => e.lo[0] < t.hi[0] - or && t.lo[0] < e.hi[0] - or && e.lo[1] < t.hi[1] - or && t.lo[1] < e.hi[1] - or, cu = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Yh(e, t, n = [0, 0, 1]) {
  const i = Ui(e), r = new L(...n).normalize(), s = new L().crossVectors(r, Math.abs(r.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), o = [s, new L().crossVectors(r, s), r], a = vk(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((w) => w.lo[g]))), d = [0, 1, 2].map((g) => Math.max(...l.map((w) => w.hi[g]))), f = bk * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([g, w], [y, N]) => w.lo[2] - N.lo[2] || cu(N) - cu(w) || g - y
  ), p = /* @__PURE__ */ new Map();
  for (const [g, w] of h) {
    let y = 0;
    for (const [N, k] of p) {
      const M = a.get(N);
      kk(w, M) && (y = Math.max(y, M.hi[2] + k + f - w.lo[2]));
    }
    p.set(g, y);
  }
  const m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const g of i) {
    const w = g.userData.piece.index, y = a.get(w), N = [0, 1].map((k) => ((y.lo[k] + y.hi[k]) / 2 - m[k]) * wk);
    g.position.copy(o[0]).multiplyScalar(N[0]).addScaledVector(o[1], N[1]).addScaledVector(r, p.get(w)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function uu(e, t, n, i) {
  const s = t.intersectObjects(Hi(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const Nk = 5592405, Mk = 0.75;
function Sk(e, t) {
  for (const n of Ui(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Nk : 0);
    for (const r of n.children) r instanceof vt && r.material.color.copy(zs($s(n), i ? Mk : void 0));
  }
}
const Hi = (e) => e.children.filter((t) => t.isMesh && !st(t.name) && t.name !== "target");
function Tk(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new zt();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new zt();
  for (const a of Hi(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new L()), s = new L(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new kr()) : new kr();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function $r(e, t = !1) {
  const n = new zt(), i = new L();
  for (const r of Hi(e)) {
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
const du = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Yp
};
function Ck(e, t) {
  const n = new We({
    ...du,
    clippingPlanes: [t],
    side: Xp,
    stencilFail: ao,
    stencilZFail: ao,
    stencilZPass: ao
  }), i = new We({
    ...du,
    clippingPlanes: [t],
    side: Qp,
    stencilFail: lo,
    stencilZFail: lo,
    stencilZPass: lo
  });
  return [n, i].map((r) => new Se(e.geometry, r));
}
function Ak(e, t, n, i) {
  const r = new An();
  r.setAttribute("position", new Pn(new Float32Array(e), 3));
  const s = new We({
    color: Wh(t, i),
    transparent: !0,
    opacity: J2[t],
    side: Cn,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new Se(r, s);
}
function Pk(e, t, n) {
  const i = new An();
  i.setAttribute("position", new Pn(new Float32Array(e), 3));
  const r = new vi(
    new Ks(i, 1),
    new Yt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function Ek(e, t, n, i, r) {
  const s = [];
  for (let f = 0; f + 5 < e.length; f += 3) s.push(...e.slice(f, f + 6));
  const o = new An();
  o.setAttribute("position", new Pn(new Float32Array(s), 3));
  const a = new Ee(), l = new vi(o, new Yt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new vi(
    o,
    new Yt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const d = new Se(new Vi(1, 12, 8), new We({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
const zo = { color: Oe.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function Dk(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new Se(new Vi(1, 12, 8), new We({ ...zo, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let d = 0; d < e.length; d += 9) l.push(...e.subarray(d, d + 6));
    const c = new vt(new vn().setPositions(l), new Qt({ ...zo, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new An();
  o.setAttribute("position", new Pn(e.slice(), 3));
  const a = new Se(o, new We({ ...zo, opacity: s, side: Cn, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function Rk(e, t, n) {
  const i = new Ee(), r = (a, l, c, d) => {
    if (!a.length) return;
    const f = new vt(new vn().setPositions(a), new Qt({ color: l, linewidth: c, opacity: d, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    f.renderOrder = 996, i.add(f);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, Nn() ? 10135221 : 4871523, 1.75, 1), r(o, Oe.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Ka(e[a].toArray(), "fail", n, Oe));
  return i;
}
function Lk(e, t, n, i) {
  const r = new Ee();
  if (e.length === 0) return r;
  const s = new Vi(1, 12, 8), o = new We({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new Se(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new An();
    c.setAttribute("position", new Pn(new Float32Array([...a, ...l]), 3));
    const d = new vi(
      c,
      new Yt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function Ka(e, t, n, i) {
  const r = new We({ color: Wh(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new Se(new Vi(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const Vk = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Me(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), Vk(n.material));
  });
}
const Ik = ["x", "y", "z"], Fk = 0.25;
function Qh(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new L());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function Ok(e, t) {
  const n = [], i = new Qu(), r = new L();
  for (const s of e.children) {
    if (!s.isMesh || st(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const d = (h) => a ? a.getX(c + h) : c + h;
      i.setFromAttributeAndIndices(o.position, d(0), d(1), d(2));
      const f = [i.a, i.b, i.c];
      if (!f.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of f) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new An().setAttribute("position", new Pn(new Float32Array(n), 3)) : null;
}
function $k(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Qh(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new L()).toArray(),
      at: l.getCenter(new L()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: Ik[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new Ee().add(
    Is({ shapes: i, motion: null }, !1, Fk),
    Is({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const d = Ok(t, l);
    if (!d) continue;
    const f = new Se(d, new We({ color: 5088255, opacity: 0.45, side: Cn, ...a })), h = new vt(
      new vn().fromEdgesGeometry(new Ks(d)),
      new Qt({ color: 9226495, linewidth: 1.5, ...a })
    );
    f.renderOrder = 3, h.renderOrder = 4;
    for (const p of [f, h]) p.position.setComponent(l.axis, c * l.travel);
    o.add(f, h);
  }
  return o;
}
const fu = 2.25;
class zk {
  constructor() {
    this.mask = new em(1, 1, { samples: 4 }), this.flat = new We({ color: 16777215 }), this.pieces = new Yo(), this.screen = new Yo(), this.eye = new tm(-1, 1, 1, -1, 0, 1), this.ink = new ed({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new wt() }, color: { value: new wn() } },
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
    }), this.screen.add(new Se(new Wr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new wt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(fu * t.getPixelRatio() / s.x, fu * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const o of i) {
      const a = new Se(o.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(o.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const Bk = 0.42, jk = 1.75, _k = new L(0.4, -0.9, 2.9).normalize();
class Wk {
  constructor(t) {
    this.scene = t, this.lamp = new nm(16777215, jk), this.ground = new Se(
      new Wr(1, 1),
      new im({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = Bk, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = rm, t.shadowMap.enabled = !0, t.shadowMap.type = om, t.shadowMap.autoUpdate = !1;
    const n = new sm(t), i = new pm();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new L()), r = n.getSize(new L()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(_k, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(Nn() ? 0 : 2046556), this.ground.material.opacity = Nn() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
const hu = { x: new L(1, 0, 0), y: new L(0, 1, 0), z: new L(0, 0, 1) }, Uk = 0.07, Hk = 0.32, pu = 2e-3;
function Gk(e, t, n) {
  const i = new wn(e), r = Kh(i), s = new Se(
    new Wr(1, 1),
    new ed({
      side: Cn,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new wn(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: am,
      stencilFail: co,
      stencilZFail: co,
      stencilZPass: co
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class qk {
  constructor(t) {
    this.plane = t, this.group = new Ee(), this.on = !1, this.away = new td(), this.caps = [], this.drawn = [], this.frame = new vt(new vn(), new Qt({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set($s(o), [...n.get($s(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const f of Ck(c, this.plane)) this.follow(f, c, r);
        this.follow(new Se(c.geometry, new We({ color: o, opacity: Uk, ...i })), c, 3);
        const d = c.children.find((f) => f instanceof vt);
        d && this.follow(new vt(d.geometry, new Qt({ color: d.material.color, linewidth: 1, opacity: Hk, ...i })), c, 3);
      }
      const l = Gk(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - pu, Math.max(pu, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(hu[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: f, mesh: h } of this.drawn) h.visible = f.visible;
    const l = n.getSize(new L()).length(), c = n.getCenter(new L());
    for (const f of this.caps)
      f.scale.set(l, l, 1), f.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, f.position), f.lookAt(f.position.clone().sub(this.plane.normal));
    const d = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new vn().setPositions(d.flatMap((f, h) => [...f.toArray(), ...d[(h + 1) % 4].toArray()]));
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
      const p = h.clone().project(t);
      return { x: (p.x + 1) / 2 * n, y: (1 - p.y) / 2 * i, z: p.z };
    }, o = this.corners(), a = o.map((h, p) => h.clone().lerp(o[(p + 1) % 4], 0.5)).map((h) => ({ p: h, at: s(h) })).filter(({ at: h }) => h.z <= 1).sort((h, p) => p.at.x - p.at.y / 2 - (h.at.x - h.at.y / 2))[0];
    if (!a) return null;
    const l = s(a.p.clone().addScaledVector(hu[this.axis], r / 100)), [c, d] = [l.x - a.at.x, l.y - a.at.y], f = Math.hypot(c, d);
    return f * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / f, d / f], perPx: 0.01 / f };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function Kk({ ref: e, section: t, onSection: n, spot: i }) {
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
const Zh = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function Xk(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * Zh(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function Jh(e, t, n) {
  const i = new L(...e.at), r = new L(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Zh(n))), target: t.localToWorld(i) };
}
const ep = 1e6, mu = 10, Yk = 42, Qk = 4e3, Zk = Math.PI / 12, gu = 1.8, Jk = 2, xu = 0.9, e5 = 320, Gi = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function ro(e, t) {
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
const yu = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, bu = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function t5(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), s = n.unschedule ?? ((p) => cancelAnimationFrame(p)), o = t ? yu(t) : [], a = e ? yu(e) : [];
  for (const p of o)
    p.material.transparent = !0, p.material.opacity = 0;
  for (const p of a)
    p.material.transparent = !0, p.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let d = 0, f = !0;
  const h = () => {
    if (d = 0, !f) return;
    const p = Math.min(1, (i() - l) / c);
    for (const m of o) m.material.opacity = m.opacity * p;
    for (const m of a) m.material.opacity = m.opacity * (1 - p);
    if (n.render(), p < 1) {
      d = r(h);
      return;
    }
    f = !1, bu(o), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && s(d), bu(o));
  };
}
const n5 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), i5 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Xa(e, t, n) {
  if (!e.controls) return !1;
  const i = new L().fromArray(t.position), r = new L().fromArray(t.target);
  if (!Hh(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new L()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Gh(e.camera, n);
}
function tp(e, t) {
  return !e.controls || !Hh(e.camera.position, e.controls.target, t) ? !1 : Gh(e.camera, t);
}
function cn(e, t) {
  e.plate && (e.scene.remove(e.plate), Me(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? r5(e) : null;
  e.plateSize = n, n && (e.plate = nk(n, e.pitch), e.keptClear && e.plate.add(ik(e.keptClear)), e.scene.add(e.plate));
}
function r5(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new zt().setFromObject(e.part) : Fs(e.sketch)).getSize(new L()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Bo(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Yh(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, oi(e), op(e);
}
function jo(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? $r(e.part, e.previewing) : null;
  a2(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  oi(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = $r(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    hn(e, l), n.onSection?.(l);
  }
  e.render();
}
function vr(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (Me(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = Ya(e, i);
  o.length && e.trail.add(Rk(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], d = (i.marks ?? []).filter((f) => f.kind === l).sort((f, h) => Math.abs(f.at - c) - Math.abs(h.at - c))[0];
    d && e.trail.add(Ka(d.where, a === "catch" ? "warn" : "fail", s * 1.2, Oe));
  }
  e.render(!0);
}
function Ya(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, u2(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function np(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), Ya(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Bs = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function wu(e, t) {
  !e.controls || !e.part || (e.leaving = Bs(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Bs(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function vu(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Bs(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? Jh(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new L(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), Za(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const Qa = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new Ee();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(Dk(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function ip(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (Me(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(Qa(e, i));
      const n = t?.gap;
      n && e.ruler.add(Lk([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Oe));
    }
    e.render(!0);
  }
}
function rp(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (Me(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(Qa(e, n));
    }
    e.render(!0);
  }
}
function fn(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, Me(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(Qa(e, t, !0))), e.render(!0));
}
function ku(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, ip(e, null), rp(e, null), fn(e, null), vr(e, void 0, !1);
}
const o5 = 1.1;
function zr(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new L(), added: 0 };
}
function op(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, zr(e), e.explode) {
    const t = $r(e.part), n = t.getCenter(new L()).sub(e.box.getCenter(new L())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new fm()).radius / Math.sin(r) * o5, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function sp(e) {
  e.controls && (e.keptClear && e.plateSize ? ok(e.camera, e.controls, e.plateSize) : io(e.camera, e.controls, e.box));
}
function Nu(e, t) {
  if (!e.part) return;
  zr(e), e.explode && Yh(e.part, 0), e.box = Tk(e.part, !!e.keptClear), e.size = e.box.getSize(new L()).length(), e.quiet = !0, (e.framed ? tp(e, e.box) : t && Xa(e, t, e.box)) || sp(e), e.quiet = !1, e.framed = !0;
}
function Mu(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, io(e.camera, e.controls, new zt(new L(-50, -50, 0), new L(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function s5(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), oi(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Fs(e.sketch), i = n.getCenter(new L());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Fs(e.sketch), e.size = e.box.getSize(new L()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? tp(e, e.box) : t ? Xa(e, t, e.box) : !1;
  o || io(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && Za(e, r);
}
function _o(e, t, n) {
  e.sketch = t ? Is(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), s5(e, n);
}
function di(e, t) {
  e.change && (e.root.remove(e.change), Me(e.change)), e.change = t && e.part ? $k(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Qh(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), oi(e));
}
function a5(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function l5(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (d) => r[d] + (t[d] - r[d]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, a5(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, sp(e), e.quiet = !1), e.render();
  };
  if (i || Gi()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (ee.settle * 1e3));
    s(ro(l, he.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const Su = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function Za(e, t, n) {
  const i = e.controls;
  if (!i || Gi()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = Su(t.position, t.target), o = Su(r.position, r.target), a = qn.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const d = Math.min(1, (performance.now() - l) / (ee.arrive * 1e3)), f = ro(d, he.out);
    if (i.target.lerpVectors(t.target, r.target, f), d >= 1) e.camera.position.copy(r.position);
    else {
      const h = s.turn + a * f, p = qn.lerp(s.tilt, o.tilt, f), m = new L(Math.cos(h) * Math.cos(p), Math.sin(h) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, qn.lerp(s.away, o.away, f));
    }
    i.update(), d >= 1 && (e.quiet = !1), e.render(!0), d < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function Wo(e, t, n, i) {
  if (i || Gi()) {
    if (!t) return;
    e.root.remove(t), Me(t);
    return;
  }
  const r = t ?? new Ee();
  e.fading = {
    group: r,
    cancel: t5(t, n, {
      seconds: ee.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Me(r), e.render();
      }
    })
  };
}
function sr(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Me(t.group));
}
function c5(e) {
  const t = e.controls;
  if (!t || Gi()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new L(0, 0, 1), s = performance.now(), o = ee.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Zk * ro(l, he.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function js(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Me(e.purge), e.purge = null);
}
function u5(e) {
  if (!e.plate || !e.plateSize || Gi()) return !1;
  const [t, n] = e.plateSize, i = rk(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * ro(a / gu, he.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - gu - Jk;
    if (r.opacity = c <= 0 ? xu : xu * (1 - Math.min(1, c / ee.settle)), e.render(), c < ee.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    js(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function Tu(e, t, n) {
  !t || n.current || (n.current = u5(e));
}
function d5(e, t, n, i) {
  return (e.localToWorld(new L().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function hn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Hi(e.part)));
    const n = $r(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: d5(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(ep);
  e.render();
}
function Uo(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Me(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(..._2(r, e.plane, e.size));
    }
    e.render();
  }
}
function fi(e, t, n, i) {
  for (const o of e.marks.children) Me(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = Ak(o.face, o.severity, e.plane, Oe);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = ek, c.add(Pk(o.face, e.plane, Oe))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = Ka(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Oe
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = Ek(o.line, o.at, s, e.plane, Oe);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function Cu(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Au(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function oi(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) qa(n.name) && (n.visible = t);
}
function Pu(e, t, n) {
  yk(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, oi(e);
}
function f5(e) {
  const t = new zt();
  for (const n of e.children) {
    if (!n.isMesh || st(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const h5 = 10;
function oo(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, d = a + 8 - n;
    if (l <= 0 || c <= 0 || d <= 0) continue;
    const f = Math.min(l, c, d);
    f === l ? t -= l : n += f === c ? -c : d;
  }
  return [t, n];
}
function p5(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((M) => M !== o), l = t.min.toArray(), c = t.max.toArray(), d = (M) => {
    const T = e.localToWorld(new L(M[0], M[1], M[2])).project(i);
    return { x: (T.x + 1) / 2 * r, y: (1 - T.y) / 2 * s, z: T.z, world: e.localToWorld(new L(M[0], M[1], M[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const M of [l, c])
    for (const T of [l, c]) {
      const P = (z) => {
        const U = [0, 0, 0];
        return U[o] = z[o], U[a[0]] = M[a[0]], U[a[1]] = T[a[1]], U;
      }, C = d(P(l)), S = d(P(c)), R = d(P(l.map((z, U) => (z + c[U]) / 2)));
      if (R.z > 1) continue;
      const v = n === "z" ? R.x : T === l ? -R.world.distanceTo(i.position) : -1 / 0;
      (!h || v > h.score) && (h = { a: C, b: S, mid: R, score: v });
    }
  if (!h) return null;
  const p = c[o] - l[o];
  let m = h.b.x - h.a.x, g = h.b.y - h.a.y;
  const w = Math.hypot(m, g);
  if (!p || w < 1) return null;
  m /= w, g /= w, (m < -0.2 || Math.abs(m) <= 0.2 && g > 0) && (m = -m, g = -g);
  let y = h.mid.x - f.x, N = h.mid.y - f.y;
  const k = Math.hypot(y, N) || 1;
  return y /= k, N /= k, {
    edge: [h.mid.x, h.mid.y],
    out: [y, N],
    dir: [m, g],
    pxPerMm: w / p
  };
}
const ar = 14, ap = 800;
function Eu(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new L();
  for (const m of Xh(e.part, t)) {
    const g = m.geometry.getAttribute("position");
    for (let w = 0; w < g.count; w += Math.ceil(g.count / ap))
      m.localToWorld(a.fromBufferAttribute(g, w)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, g, w) => Math.max(g, Math.min(m, w)), d = l.left + l.width - n.offsetWidth, f = r + ar <= d ? r + ar : i - ar - n.offsetWidth >= l.left ? i - ar - n.offsetWidth : d, h = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = oo(e.covers, c(f, l.left, d), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function m5(e) {
  const t = new zt();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function g5(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = oo(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const x5 = 4;
function y5(e, t, n, i) {
  const r = [], s = new L(), o = Math.ceil(t.reduce((f, h) => f + h.geometry.getAttribute("position").count, 0) / ap);
  for (const f of t) {
    const h = f.geometry.getAttribute("position");
    for (let p = 0; p < h.count; p += o)
      f.localToWorld(s.fromBufferAttribute(h, p)).project(e.camera), r.push(new wt((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new dm().setFromPoints(r).getCenter(new wt()), l = new wt(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const d = Math.max(...r.map((f) => f.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, d + i / 2 + x5));
}
function b5(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], d = c && !e.explode && !e.hiding && e.loaded === e.generation ? np(e, c) : [], f = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, h = d[f];
    for (const v of [l.handle, l.tag]) v && (v.style.visibility = h ? "visible" : "hidden");
    if (!h) continue;
    const { left: p, top: m, width: g, height: w } = e.free, y = (v, z, U, B) => oo(e.covers, Math.max(p, Math.min(v, p + g - U)), Math.max(m, Math.min(z, m + w - B)), U, B), N = l.handle.offsetWidth, k = l.handle.firstElementChild?.offsetWidth ?? N, M = y5(e, Ya(e, c).meshes, h, k);
    let [T, P] = y(M.x - N / 2, M.y - N / 2, N, N);
    r && Math.hypot(T + N / 2 - r[0], P + N / 2 - r[1]) < N / 2 + 12 && (T = r[0] - N - 14);
    for (let v = 0; v < 6 && s.some(([z, U]) => Math.hypot(z - T, U - P) < N); v++) T += 12;
    s.push([T, P]);
    const C = d[Math.max(0, f - 1)], S = d[Math.min(d.length - 1, f + 1)], R = Math.atan2(S.y - C.y, S.x - C.x);
    if (l.handle.style.transform = `translate(${T}px, ${P}px) rotate(${Math.abs(R) > Math.PI / 2 ? R + Math.PI : R}rad)`, l.tag) {
      const v = P - l.tag.offsetHeight - 8, z = y(T + N / 2 - l.tag.offsetWidth / 2, v < m ? P + N + 8 : v, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(z[0])}px, ${Math.round(z[1])}px)`;
    }
  }
}
const Du = ({ scenery: e = !0, explode: t }) => e && !t;
function sN(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: d, settleKey: f, purge: h, explode: p, className: m } = e, g = Du(e), [w, y] = F(!1), N = w || !!e.gridfinity, k = I(null), M = I(null), T = I(null), P = I(!1), C = I(null), S = I(null), R = I(null), v = I(e);
  v.current = e;
  const z = I(!1), U = I([]), B = I([]), re = I(null), _ = I(null), oe = I(null), Y = I([]), [H, V] = F(null), Q = I([]), se = Ve(() => K2(e.sketch), [e.sketch?.id]), pe = I(se);
  pe.current = se;
  const nt = e.anchors ?? [], Xe = e.sizes ?? [], $e = [...nt.map((x) => `${x.key}@${x.point.join(",")}`), ...Xe.map((x) => `${x.key}@${x.axis}`)].join("|");
  Ge(() => {
    e.anchors?.length && T.current?.place();
  }, [e.anchors]), j(() => {
    T.current?.render();
  }, [$e]), j(() => {
    const x = M.current;
    if (!x) return;
    const E = new Yo();
    E.background = new wn(Or().stage);
    const D = new lm(45, 1, 0.1, 1e4);
    D.up.set(0, 0, 1);
    const G = new Ee(), ne = new Ee(), [q, te, ae, fe] = [new Ee(), new Ee(), new Ee(), new Ee()];
    G.add(ne, q, te, ae, fe), E.add(G);
    const ye = new td(new L(0, 0, -1), ep), He = new qk(ye);
    E.add(He.group);
    const Ye = new Wk(E), A = {
      renderer: null,
      scene: E,
      camera: D,
      controls: null,
      plane: ye,
      studio: Ye,
      cut: He,
      shade: !0,
      root: G,
      rims: new Ee(),
      marks: ne,
      ruler: q,
      picks: te,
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
      keptClear: e.keptClear,
      plateSize: null,
      pitch: mu,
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
      box: new zt(),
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
    const Dn = document.createElement("canvas");
    Dn.addEventListener("webglcontextrestored", (ge) => {
      A.renderer?.getContext().isContextLost() ? ge.stopImmediatePropagation() : A.render();
    });
    try {
      A.renderer = new cm({ canvas: Dn, antialias: !0, stencil: !0 });
    } catch {
      x.setAttribute("data-nogl", "");
    }
    const Ce = A.renderer?.domElement ?? null;
    let ai;
    if (A.renderer && Ce) {
      A.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), A.renderer.localClippingEnabled = !0, Ce.className = "block h-full w-full";
      const { renderer: ge } = A;
      Ye.furnish(ge), Ce.addEventListener("webglcontextrestored", () => {
        Ye.furnish(ge), A.render();
      }), x.appendChild(Ce), A.controls = new V2(D, Ce), ai = L2(Ce, A.controls, () => {
        C.current = S.current = null;
      });
    }
    const tn = () => {
      if (A.raf = 0, !A.renderer || !A.controls) return;
      const ge = A.controls.update();
      ge || A.controls.stopMotion(), A.shade && (A.shade = !1, Ye.cast(A.renderer, m5(A))), A.renderer.render(E, D);
      const Ae = v.current.piece;
      Ae && A.part && A.loaded === A.generation && (A.outline ??= new zk(), A.outline.draw(A.renderer, D, Xh(A.part, Ae.index), Nn() ? 15593974 : 1185825)), k.current && $2(k.current, D), A.place(), ge && A.render(!0);
    };
    A.place = () => {
      const ge = x.getBoundingClientRect();
      A.covers = (v.current.covers ?? []).flatMap(({ current: Ct }) => {
        const Qe = Ct?.getBoundingClientRect();
        return Qe?.width ? [[Qe.left - ge.left, Qe.top - ge.top, Qe.bottom - ge.top]] : [];
      });
      const Ae = A.part?.children.find((Ct) => Ct.isMesh && !st(Ct.name));
      let Tt = null;
      for (const [Ct, Qe] of (v.current.anchors ?? []).entries()) {
        const ue = U.current[Ct];
        if (!ue) continue;
        const Pe = Qe.asShown ? A.part : Ae, ht = Pe ? Pe.localToWorld(new L(...Qe.point)).project(D) : null;
        if (!ht || ht.z > 1 || !Qe.asShown && (A.explode || A.previewing) || A.loaded !== A.generation) {
          ue.style.visibility = "hidden";
          continue;
        }
        const pt = (ht.x + 1) / 2 * A.lastW, ot = A.free.left + A.free.width, Ze = pt > ot - e5;
        ue.toggleAttribute("data-flip", Ze), ue.style.visibility = "visible";
        const gt = (1 - ht.y) / 2 * A.lastH;
        if (Qe.asShown && (Tt = [pt, gt]), Qe.keepVisible) {
          const nn = pt - (Ze ? ue.offsetWidth : 0), rn = Math.max(A.free.left + 10, Math.min(nn, ot - ue.offsetWidth - 10)), on = A.free.top + A.free.height, In = gt + ue.offsetHeight + 24 < on, so = nn === rn ? 0 : In ? 20 : -ue.offsetHeight - 10, Xi = Math.max(A.free.top + 12, Math.min(gt + so, on - ue.offsetHeight - 10));
          ue.style.setProperty("--pin-x", `${nn - rn}px`), ue.style.setProperty("--pin-y", `${gt - Xi}px`), ue.style.transform = `translate(${rn}px, ${Xi}px)`;
        } else
          ue.style.transform = `translate(${pt}px, ${gt}px)${Ze ? " translateX(-100%)" : ""}`;
      }
      for (const [Ct, Qe] of (v.current.sizes ?? []).entries()) {
        const ue = B.current[Ct];
        if (!ue) continue;
        const Pe = !Ae || !A.localBox || A.explode ? null : p5(Ae, A.changeBox ?? A.localBox, Qe.axis, D, A.lastW, A.lastH);
        if (!Pe || Pe.edge[0] < 0 || Pe.edge[0] > A.lastW || Pe.edge[1] < 0 || Pe.edge[1] > A.lastH) {
          ue.style.visibility = "hidden";
          continue;
        }
        ue.style.visibility = "visible", ue.dataset.dx = String(Pe.dir[0]), ue.dataset.dy = String(Pe.dir[1]), ue.dataset.pxMm = String(Pe.pxPerMm);
        const [ht, pt] = Pe.out, ot = ue.offsetWidth / 2, Ze = ue.offsetHeight / 2, gt = h5 + Math.min(ht ? ot / Math.abs(ht) : 1 / 0, pt ? Ze / Math.abs(pt) : 1 / 0), nn = Pe.edge[0] + ht * gt - ot, rn = Pe.edge[1] + pt * gt - Ze, { left: on, top: In, width: so, height: Xi } = A.free, al = oo(A.covers, Math.max(on + 4, Math.min(nn, on + so - 2 * ot - 4)), Math.max(In + 4, Math.min(rn, In + Xi - 2 * Ze - 4)), 2 * ot, 2 * Ze);
        ue.style.transform = `translate(${al[0]}px, ${al[1]}px)`;
      }
      Eu(A, v.current.piece?.index, _.current), g5(A, oe.current), b5(A, v.current.playback, Y.current, oe.current, Tt);
      const ft = [];
      for (const [Ct, Qe] of pe.current.entries()) {
        const ue = Q.current[Ct];
        if (!ue) continue;
        const Pe = A.sketch?.visible ? A.sketch.localToWorld(Qe.point.clone()).project(D) : null, [ht, pt] = [ue.offsetWidth, ue.offsetHeight], ot = Pe ? (Pe.x + 1) / 2 * A.lastW - ht / 2 : 0, Ze = Pe ? (1 - Pe.y) / 2 * A.lastH - pt / 2 : 0, gt = !!Pe && Pe.z <= 1 && ft.every(([nn, rn, on, In]) => ot > on || ot + ht < nn || Ze > In || Ze + pt < rn);
        ue.style.visibility = gt ? "visible" : "hidden", gt && (ue.style.transform = `translate(${ot}px, ${Ze}px)`, ft.push([ot - 4, Ze - 4, ot + ht + 4, Ze + pt + 4]));
      }
    }, A.render = (ge) => {
      ge || (A.shade = !0), !(!A.renderer || A.raf) && (A.raf = requestAnimationFrame(tn));
    };
    const Rn = (ge, Ae) => {
      const Tt = Math.floor(ge), ft = Math.floor(Ae);
      !Tt || !ft || Tt === A.lastW && ft === A.lastH || (A.lastW = Tt, A.lastH = ft, A.renderer?.setSize(Tt, ft, !1), Ln(!0));
    }, Ln = (ge) => {
      const Ae = v.current.free?.current?.getBoundingClientRect(), Tt = x.getBoundingClientRect(), ft = Ae?.width && Ae.height ? { left: Ae.left - Tt.left, top: Ae.top - Tt.top, width: Ae.width, height: Ae.height } : { left: 0, top: 0, width: A.lastW, height: A.lastH };
      Ae && (x.style.setProperty("--free-left", `${ft.left}px`), x.style.setProperty("--free-bottom", `${A.lastH - ft.top - ft.height}px`)), l5(A, ft, !!v.current.camera || A.touched || !!A.nudgeRaf || !!A.before, ge || !A.free.width);
    }, li = new ResizeObserver((ge) => {
      const Ae = ge[ge.length - 1].contentRect;
      Rn(Ae.width, Ae.height);
    });
    li.observe(x), Rn(x.clientWidth, x.clientHeight);
    const Ne = v.current.free?.current, mt = Ne ? new ResizeObserver(() => {
      x.clientWidth === A.lastW && x.clientHeight === A.lastH && Ln(!1);
    }) : null;
    Ne && mt?.observe(Ne);
    const rt = A.report = () => {
      A.camTimer = null, A.controls && v.current.onCamera?.({
        position: A.camera.position.toArray(),
        target: A.controls.target.toArray()
      });
    }, St = () => {
      A.before && (A.before = null, v.current.onTurned?.());
    }, ze = () => {
      A.render(!0), !(A.quiet || !A.part && !A.sketch) && (A.touched = !0, V(null), St(), A.camTimer && clearTimeout(A.camTimer), A.camTimer = setTimeout(rt, 250));
    };
    A.controls?.addEventListener("change", ze);
    const It = () => {
      A.hand = !0, A.nudgeRaf && (cancelAnimationFrame(A.nudgeRaf), A.nudgeRaf = 0, A.quiet = !1, St());
    }, ci = () => {
      A.hand = !1;
    };
    A.controls?.addEventListener("start", It), A.controls?.addEventListener("end", ci);
    const Vn = new MutationObserver(() => {
      E.background = new wn(Or().stage), A.plateSize && cn(A, A.plateSize), A.sketch && q2(A.sketch), vr(A, A.previewing || v.current.trail ? v.current.playback : void 0, v.current.trail), Ye.tint(), A.render();
    });
    return Vn.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Vn.disconnect(), li.disconnect(), mt?.disconnect(), A.freeRaf && cancelAnimationFrame(A.freeRaf), A.outline?.dispose(), A.raf && cancelAnimationFrame(A.raf), A.nudgeRaf && cancelAnimationFrame(A.nudgeRaf), A.camTimer && (clearTimeout(A.camTimer), rt()), A.generation++, A.targetGeneration++;
      for (const ge of [A.rims, A.ruler, A.picks, A.hover, A.trail]) Me(ge);
      A.controls?.removeEventListener("change", ze), A.controls?.removeEventListener("start", It), A.controls?.removeEventListener("end", ci), ai?.(), A.controls?.dispose(), He.dispose(), Ye.dispose(), js(A);
      for (const ge of ne.children) Me(ge);
      sr(A), A.part && Me(A.part), A.sketch && Me(A.sketch), A.change && Me(A.change), A.ghost && (A.ghost.geometry.dispose(), A.ghost.material.dispose()), A.plate && Me(A.plate), A.renderer?.setAnimationLoop(null), A.renderer?.forceContextLoss(), A.renderer?.dispose(), Ce?.remove(), delete x.__nurbViewer, T.current = null;
    };
  }, []), j(() => {
    const x = T.current;
    if (!x || !x.controls) return;
    const E = ++x.generation;
    sr(x);
    const D = () => {
      x.part && (x.root.remove(x.part), x.ghost && x.part.remove(x.ghost), Me(x.part), x.part = null, x.localBox = null);
    };
    if (!t && !e.comparison) {
      ku(x), D(), di(x, null), Kt(x, null), x.pieces = 0, v.current.onPieces?.([]), cn(x, v.current.bed), Mu(x), x.cut.detach(), fi(x, [], null, null), hn(x, v.current.section);
      return;
    }
    const G = new ll();
    (e.comparison ? G.parseAsync(Uint8Array.from(atob(e.comparison.glb), (q) => q.charCodeAt(0)).buffer, "") : G.loadAsync(t)).then((q) => {
      if (E !== x.generation) {
        Me(q.scene);
        return;
      }
      const te = pk(q.scene, x.plane, Oe);
      if (x.loaded = E, x.loadedUrl = t ?? void 0, !te.children.length) {
        D(), Me(te), x.cut.detach(), fi(x, [], null, null), hn(x, v.current.section);
        return;
      }
      ku(x);
      const ae = x.part;
      ae && x.ghost && ae.remove(x.ghost), x.ghost && te.add(x.ghost), Au(te, Du(v.current)), v.current.comparison && Cu(te, v.current.comparison.layer), x.hardware = v.current.hardware ?? !0, v.current.seeThrough && lu(te, !0), x.root.add(te, x.rims), x.part = te, x.localBox = f5(te), di(x, null), Kt(x, null);
      const fe = xk(te);
      x.pieces = fe.length, Pu(x, te, v.current.hiddenPieces ?? []), Nu(x, v.current.camera), Bo(x, v.current.explode ?? 0, v.current.up), x.posed = "", jo(x, v.current.playback, { ...v.current, section: null }), vr(x, v.current.playback, v.current.trail), v.current.onPieces?.(fe), cn(x, v.current.bed), Tu(x, v.current.purge, z), R.current = v.current.camera ?? null, di(x, v.current.change), x.cut.detach(), hn(x, v.current.section), Uo(x, v.current), fi(x, v.current.findings ?? [], v.current.highlight, v.current.sharpEdges);
      const ye = x.sketch;
      _o(x, v.current.sketch, null);
      const He = ae && ye ? new Ee().add(ae, ye) : ae ?? ye;
      He && (x.root.add(He), Wo(x, He, te, !!v.current.instantSwap)), v.current.follow && (wu(x, !0), vu(x, v.current.follow, v.current.onTurned)), x.render();
    }).catch((q) => {
      if (E !== x.generation) return;
      di(x, v.current.change), v.current.comparison?.failed();
      const te = x.sketch;
      _o(x, v.current.sketch, null), Wo(x, te, x.sketch, !0), x.render(), console.warn(`ViewerIsland: could not load ${t}`, q);
    });
  }, [t, e.comparison?.glb]), j(() => {
    const x = T.current;
    !x || !e.comparison || (Cu(x.part, e.comparison.layer), x.render());
  }, [e.comparison?.layer]), j(() => {
    const x = T.current;
    if (!x) return;
    const { sketch: E } = v.current;
    if (t && x.loaded !== x.generation || !E && !x.sketch) return;
    sr(x);
    const D = x.sketch;
    _o(x, E, v.current.camera), x.part || cn(x, v.current.bed), Wo(x, D, x.sketch, !1), x.render();
  }, [e.sketch?.id]);
  const Ue = JSON.stringify(e.change ?? null);
  j(() => {
    const x = T.current;
    !x || t && x.loaded !== x.generation || !e.change && !x.change || (di(x, e.change), x.render());
  }, [Ue]);
  const Mt = (i ?? [0, 0, 0]).join(",");
  j(() => {
    const x = T.current;
    if (!x || !x.controls) return;
    const E = ++x.targetGeneration;
    if (x.ghost && (x.ghost.parent?.remove(x.ghost), x.ghost.geometry.dispose(), x.ghost.material.dispose(), x.ghost = null), !n) {
      x.render();
      return;
    }
    new ll().loadAsync(n).then((D) => {
      if (E !== x.targetGeneration) {
        Me(D.scene);
        return;
      }
      const G = i5(D.scene);
      if (!G) return;
      G.attributes.normal || G.computeVertexNormals();
      const ne = new Se(
        G,
        new Ju({
          color: Oe.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Cn,
          clippingPlanes: [x.plane]
        })
      );
      ne.name = "target";
      const q = Mt.split(",").map(Number);
      ne.position.set(q[0], q[1], q[2]), x.ghost = ne, x.part?.add(ne), x.render();
    }).catch(() => {
    });
  }, [n, Mt]), Ge(() => {
    const x = T.current;
    x && Uo(x, v.current);
  }, [t, e.holes, e.activeSize]), Ge(() => {
    C.current = S.current = null, M.current && (M.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Te = e.follow?.id;
  Ge(() => {
    const x = T.current;
    x && wu(x, !!Te);
  }, [Te]);
  const Gt = I(e.posedBy);
  Ge(() => {
    const x = T.current;
    if (!x) return;
    const E = x.loadedUrl === t ? e.playback : void 0, D = Gt.current !== e.posedBy;
    D && !Gt.current && (x.recut = x.cut.keep()), D && !e.posedBy && (x.recut?.(), x.recut = null), Gt.current = e.posedBy, jo(x, E, D ? { ...v.current, section: null } : v.current), vr(x, E, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), Ge(() => {
    const x = T.current;
    x && ip(x, e.measurement);
  }, [e.measurement]), Ge(() => {
    const x = T.current;
    x && rp(x, e.selected);
  }, [e.selected]), j(() => {
    const x = T.current;
    x && !e.measuring && fn(x, null);
  }, [e.measuring]), j(() => {
    const x = T.current;
    !x || x.loaded !== x.generation || fi(x, r ?? [], s, o);
  }, [r, s, o]), j(() => {
    const x = T.current;
    x && (Au(x.part, g), x.render());
  }, [g]), j(() => T.current?.render(!0), [e.motionHandles]), j(() => {
    const x = T.current;
    x && (x.hardware = e.hardware ?? !0, oi(x), x.render());
  }, [e.hardware]), j(() => {
    const x = T.current;
    x && (x.floorGrid = e.floorGrid ?? !0, x.keptClear = e.keptClear, x.floorGrid || js(x), cn(x, a), Mu(x), x.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, JSON.stringify(e.keptClear)]);
  const en = !!e.seeThrough;
  j(() => {
    const x = T.current;
    x?.part && (sr(x), lu(x.part, en), x.render());
  }, [en]);
  const Vt = I(f);
  j(() => {
    const x = T.current, E = Vt.current;
    Vt.current = f, !(!x || f === void 0 || f === E || x.before) && c5(x);
  }, [f]), j(() => {
    const x = T.current;
    x && Tu(x, h, z);
  }, [h, a?.[0], a?.[1]]), j(() => {
    let x = null;
    const E = () => {
      y(!0), x && clearTimeout(x), x = setTimeout(() => y(!1), Qk);
    };
    return window.addEventListener("nurb:gridfinity", E), () => {
      window.removeEventListener("nurb:gridfinity", E), x && clearTimeout(x);
    };
  }, []), j(() => {
    const x = T.current;
    x && (x.pitch = N ? Yk : mu, cn(x, v.current.bed), x.render());
  }, [N]);
  const it = (l ?? [0, 0, 1]).join(",");
  j(() => {
    const x = T.current;
    if (!x) return;
    const E = new L(...it.split(",").map(Number)).normalize();
    x.root.quaternion.setFromUnitVectors(E, new L(0, 0, 1)), x.root.updateMatrixWorld(!0), x.part && (Nu(x, v.current.camera), Bo(x, x.explode, v.current.up), cn(x, v.current.bed), hn(x, v.current.section), Uo(x, v.current), fi(x, v.current.findings ?? [], v.current.highlight, v.current.sharpEdges)), x.render();
  }, [it]), j(() => {
    const x = T.current;
    if (x) {
      x.measured.length && x.explode !== (p ?? 0) && v.current.onMeasure?.(null), Bo(x, p ?? 0, v.current.up), !p && x.loadedUrl === t && jo(x, v.current.playback, { ...v.current, section: null });
      for (const E of x.picks.children) E.matrixWorldNeedsUpdate = !0;
    }
  }, [p]), j(() => {
    const x = T.current;
    x && hn(x, c);
  }, [c]);
  const qt = (e.hiddenPieces ?? []).join(",");
  j(() => {
    const x = T.current;
    x?.part && (Pu(x, x.part, v.current.hiddenPieces ?? []), hn(x, v.current.section));
  }, [qt]), j(() => {
    const x = T.current;
    x && vu(x, v.current.follow, v.current.onTurned);
  }, [Te]), Ge(() => {
    const x = T.current;
    x && (Eu(x, e.piece?.index, _.current), x.render());
  }, [e.piece]);
  const O = !!e.onPick || !!e.measuring;
  j(() => {
    const x = T.current;
    x && O && Kt(x, null);
  }, [O]), j(() => {
    const x = T.current;
    if (!x || !(x.part || x.sketch) || !d || n5(d, R.current) || (R.current = d, x.before)) return;
    x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !0;
    const E = Xa(x, d, x.box);
    x.quiet = !1, E && x.render();
  }, [d]);
  function Z(x) {
    const E = T.current;
    if (!(!E?.controls || !(E.part || E.sketch))) {
      if (E.nudgeRaf && cancelAnimationFrame(E.nudgeRaf), E.nudgeRaf = 0, E.quiet = !1, E.controls.stopMotion(), zr(E), x === "home")
        io(E.camera, E.controls, E.box);
      else {
        const D = E.camera.position.distanceTo(E.controls.target);
        E.box.getCenter(E.controls.target), E.camera.position.fromArray(x), x[0] === 0 && x[1] === 0 && (E.camera.position.y = -1e-6), E.camera.position.setLength(D).add(E.controls.target), E.controls.update();
      }
      op(E);
    }
  }
  function le(x) {
    const E = T.current;
    if (!E?.controls || !E.part) return;
    const D = { position: E.camera.position.clone(), target: E.controls.target.clone() };
    E.controls.stopMotion(), zr(E);
    const { position: G, target: ne } = Jh(x, E.part, E.camera);
    E.quiet = !0, E.camera.position.copy(G), E.controls.target.copy(ne), E.controls.update(), E.quiet = !1, E.touched = !0, E.before && (E.before = null, v.current.onTurned?.()), Za(E, D, () => {
      V(x.name), E.report();
    }), E.render(!0);
  }
  function ke() {
    const x = T.current;
    x?.before && (x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !1, x.before = null, v.current.onTurned?.());
  }
  const me = (x, E) => {
    const D = M.current?.getBoundingClientRect();
    if (!D?.width || !D.height) return null;
    const G = new um();
    return G.setFromCamera(
      new wt((x.clientX - D.left) / D.width * 2 - 1, -((x.clientY - D.top) / D.height) * 2 + 1),
      E.camera
    ), G;
  };
  function dt(x, E, D, G = !1, ne = D) {
    const q = (x.part?.children ?? []).filter((A) => A.isMesh && A.visible), te = (A) => !x.cut.on || x.plane.distanceToPoint(A.point) >= 0, ae = E.intersectObjects(q.filter((A) => !st(A.name)), !1).find(te), fe = ne ? E.intersectObjects(q.filter((A) => A.name === "context"), !1).find(te) : void 0, ye = fe && (!ae || fe.distance < ae.distance) ? fe : ae, He = (A) => 2 * Math.tan(qn.degToRad(x.camera.fov / 2)) * A / (x.free.height || x.lastH || 1);
    if (x.part && !x.cut.on) {
      const A = x2(E.ray.clone().applyMatrix4(x.part.matrixWorld.clone().invert()), q.filter((Ce) => !st(Ce.name)));
      if (A && (!ye || ye.distance > A.far && A.found.feature.across < He(A.far) * 40)) return A.found;
    }
    if (!ye?.face || ye.faceIndex == null) return null;
    const Ye = He(x.camera.position.distanceTo(ye.point));
    return Di(ye.object, ye.faceIndex, ye.object.worldToLocal(ye.point.clone()), ye.face.normal, D ? Ye * (G ? 14 : 7) : 0, ye === ae ? "part" : "object");
  }
  function rl(x, E, D) {
    const G = D ?? dt(x, E, !1, !1, !0);
    if (!G) return null;
    const ne = G.feature.on === "object" || ["spot", "curved"].includes(G.feature.kind), q = ne ? g2(G) : G, te = ne ? [q] : y2(q, x.part.children.filter((fe) => fe.isMesh && !st(fe.name))), ae = `${q.mesh.uuid}:${q.shape.slice(0, 9).join()}`;
    return x.chosen = { id: ae, found: te }, { ...q.feature, id: ae, count: te.length };
  }
  function Fp(x, E, D) {
    if (dt(x, E, !1)?.feature.kind === "hole") return null;
    const G = (x.part?.children ?? []).filter((ae) => ae.isMesh && ae.visible && !st(ae.name)), ne = (x.part?.children ?? []).filter((ae) => ae.isMesh && ae.visible && ae.name === "context"), q = E.intersectObjects([...G, ...ne], !1).find((ae) => !x.cut.on || x.plane.distanceToPoint(ae.point) >= 0);
    if (!q?.face || q.faceIndex == null || q.object.name === "context") return null;
    const te = 2 * Math.tan(qn.degToRad(x.camera.fov / 2)) * x.camera.position.distanceTo(q.point) / (x.free.height || x.lastH || 1);
    return P2(G, q.object, q.faceIndex, q.object.worldToLocal(q.point.clone()), q.face.normal, te * (D ? 14 : 7));
  }
  function ol(x, E) {
    const D = (x.part?.children ?? []).filter((q) => q.isMesh && q.visible && !st(q.name)), G = E.intersectObjects(D, !1)[0];
    if (!G?.face) return;
    const ne = G.object.userData.piece?.index;
    return D2(D.filter((q) => q.userData.piece?.index === ne), {
      mesh: G.object,
      point: G.object.worldToLocal(G.point.clone()),
      normal: G.face.normal
    });
  }
  function sl(x, E) {
    const D = v.current.playback;
    if (!D || !E || !x.part || x.loadedUrl !== t || x.loaded !== x.generation) return;
    const G = E.intersectObjects(x.part.children.filter((te) => te.visible && te.isMesh), !1).find((te) => !x.cut.on || x.plane.distanceToPoint(te.point) >= 0), ne = G?.object.userData.piece;
    if (!G || !ne) return;
    const q = D.tracks.findIndex((te) => te.pieces.includes(ne.index));
    if (q >= 0) return { index: q, piece: ne, point: G.point };
  }
  const Kt = (x, E, D) => {
    const G = re.current, ne = M.current?.getBoundingClientRect();
    G && ne && E && D ? (G.textContent = ie(E), G.style.transform = `translate(${D.clientX - ne.left + 14}px, ${D.clientY - ne.top + 14}px)`, G.style.visibility = "visible") : G && (G.style.visibility = "hidden"), M.current && (M.current.style.cursor = E ? "pointer" : ""), !(E === x.lit || !x.part) && (x.lit = E, Sk(x.part, E), x.render(!0));
  };
  return /* @__PURE__ */ b(
    "div",
    {
      ref: M,
      className: $("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", m),
      onMouseDown: (x) => {
        P.current && x.preventDefault();
      },
      onPointerDown: (x) => {
        P.current = !1;
        const E = T.current, D = v.current.playback;
        if (C.current = null, S.current = x.isPrimary === !1 || E?.controls?.enabled === !1 ? null : [x.clientX, x.clientY], !S.current || !D || !E?.part || x.target !== E.renderer?.domElement || x.button !== 0 || x.shiftKey || x.ctrlKey || x.metaKey) return;
        const G = sl(E, me(x, E));
        if (!G) return;
        E.controls?.stopMotion();
        const ne = D.tracks[G.index], { width: q, height: te } = x.currentTarget.getBoundingClientRect();
        C.current = {
          id: x.pointerId,
          origin: new wt(x.clientX, x.clientY),
          index: G.index,
          active: !1,
          start: ne === D.track ? D.frame : ne.positions.indexOf(ne.at),
          path: c2(ne, G.piece.index, G.point, E.part, E.camera, q, te)
        };
      },
      onLostPointerCapture: () => {
        C.current = null;
      },
      onPointerCancel: () => {
        C.current = S.current = null;
      },
      onPointerMove: (x) => {
        const E = T.current, D = C.current, { onPiece: G, onPick: ne, playback: q } = v.current;
        if (D && q && D.id === x.pointerId) {
          const fe = new wt(x.clientX, x.clientY).sub(D.origin);
          if (!D.active) {
            if (fe.length() <= 5) return x.stopPropagation();
            if (S.current = null, E && Kt(E, null), Math.abs(fe.cross(D.path)) > Math.abs(fe.dot(D.path))) {
              C.current = null;
              return;
            }
            D.active = !0, x.currentTarget.style.cursor = "grabbing";
          }
          x.stopPropagation();
          const ye = q.tracks[D.index], He = ye.positions.length - 1, Ye = Math.round(fe.dot(D.path) / D.path.lengthSq() * He);
          ke(), q.seek(ye, Math.max(0, Math.min(He, D.start + Ye)), !0);
          return;
        }
        if (v.current.onSide) {
          if (!E?.part || x.buttons || x.target !== E.renderer?.domElement) return;
          const fe = me(x, E);
          return fn(E, fe && ol(E, fe) || null);
        }
        if (v.current.measuring) {
          if (!E?.part || x.buttons || x.target !== E.renderer?.domElement) return;
          const fe = me(x, E);
          return fn(E, fe && dt(E, fe, !0));
        }
        if (!E?.part || !E.pieces || !G && !q || ne || x.buttons) return;
        const te = me(x, E), ae = sl(E, te);
        ae ? (Kt(E, ae.piece.part || null, x), x.currentTarget.style.cursor = "grab", re.current && ae.piece.part && (re.current.textContent = `${ie(ae.piece.part)} · Drag to move`)) : Kt(E, te && G && uu(E.part, te, E.plane, E.cut.on)?.part || null, x);
      },
      onPointerLeave: () => {
        const x = T.current;
        x && (Kt(x, null), fn(x, null));
      },
      onPointerUp: (x) => {
        C.current && (x.currentTarget.style.cursor = ""), C.current = null;
        const E = S.current;
        S.current = null;
        const D = T.current, { onHighlight: G, onPick: ne, onPiece: q, holes: te, faces: ae, onFeature: fe, measuring: ye, onMeasure: He, onSelect: Ye, onSide: A, onHand: Dn } = v.current;
        if (!E || !D || !G && !ne && !q && !fe && !ye && !Ye && !A || Math.hypot(x.clientX - E[0], x.clientY - E[1]) > 5) return;
        const Ce = me(x, D);
        if (!Ce) return;
        if (A) {
          if (x.button !== 0 || D.loaded !== D.generation) return;
          const Ne = ol(D, Ce);
          return Ne === void 0 ? void 0 : (fn(D, null), A(Ne && { normal: Ne.feature.normal, piece: Ne.feature.piece }));
        }
        if (ye) {
          if (x.button !== 0 || D.loaded !== D.generation) return;
          const Ne = dt(D, Ce, !0, x.pointerType === "touch");
          if (!Ne) return;
          D.measured = D.measured.length === 1 ? [D.measured[0], Ne] : [Ne], fn(D, null), He?.(M2(D.measured[0], D.measured[1], D.explode > 0 || D.previewing));
          return;
        }
        if (ne) {
          if (x.button !== 0 || D.loaded !== D.generation) return;
          const Ne = (D.part?.children ?? []).filter((ze) => ze.isMesh && ze.visible), mt = (ze) => !D.cut.on || D.plane.distanceToPoint(ze.point) >= 0, rt = Ce.intersectObjects(Ne.filter((ze) => !st(ze.name)), !1).find(mt), St = rt ?? Ce.intersectObjects(Ne.filter((ze) => ze.name === "context"), !1).find(mt);
          if (St?.face) {
            const ze = St.object.worldToLocal(St.point.clone()), It = St.face.normal;
            ne({ point: [ze.x, ze.y, ze.z], normal: [It.x, It.y, It.z], on: rt ? "part" : "object" });
          }
          return;
        }
        const ai = D.marks.visible ? Ce.intersectObjects(D.glows, !1).find((Ne) => !D.cut.on || D.plane.distanceToPoint(Ne.point) >= 0) : void 0, tn = x.shiftKey;
        if (ai && !tn) {
          G?.(ai.object.userData.finding);
          return;
        }
        const Rn = q && D.part ? uu(D.part, Ce, D.plane, D.cut.on) : null, Ln = Dn && x.button === 0 && D.loaded === D.generation ? Fp(D, Ce, x.pointerType === "touch") : null;
        Dn?.(!tn && Ln?.spot || null, Rn);
        const li = Ln?.spot.kind === "round" ? Ln.found : void 0;
        if (Rn && q && !tn) {
          Kt(D, null), q(Rn, D.loaded === D.generation ? rl(D, Ce, li) : null);
          return;
        }
        if (q?.(null), Ye && x.button === 0 && D.loaded === D.generation) {
          const Ne = rl(D, Ce, li);
          (Ne || !tn) && Ye(Ne, tn);
        }
        if (fe && (te?.length || ae?.length) && D.part && D.loadedUrl === t && D.loaded === D.generation && !D.explode && x.button === 0) {
          const Ne = D.part.children.filter((rt) => rt.isMesh && rt.visible), mt = Ce.intersectObjects(Ne, !1).find((rt) => !D.cut.on || D.plane.distanceToPoint(rt.point) >= 0);
          if (mt?.face && !st(mt.object.name)) {
            const rt = mt.object.worldToLocal(mt.point.clone()), St = mt.face.normal, ze = W2(te ?? [], rt, St, D.size), It = ae?.filter(({ axis: Vn, center: ge, sign: Ae }) => Ae * St.getComponent(Vn) > 0.999 && Math.abs(rt.getComponent(Vn) - ge[Vn]) < 1e-3), ci = ze ?? (It?.length === 1 ? It[0] : null);
            if (ci) {
              P.current = x.pointerType === "touch", fe(ci);
              return;
            }
          }
        }
        fe?.(null), G?.(null);
      },
      children: [
        nt.map((x, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (D) => {
              U.current[E] = D;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (D) => D.stopPropagation(),
            onPointerUp: (D) => D.stopPropagation(),
            children: x.node
          },
          x.key
        )),
        Xe.map((x, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (D) => {
              B.current[E] = D;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (D) => {
              P.current = !1, D.stopPropagation();
            },
            onPointerUp: (D) => D.stopPropagation(),
            onWheel: (D) => M.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", D.nativeEvent)),
            children: x.node
          },
          x.key
        )),
        e.piece ? /* @__PURE__ */ u(
          "div",
          {
            ref: _,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (x) => x.stopPropagation(),
            onPointerUp: (x) => x.stopPropagation(),
            onPointerMove: (x) => x.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        se.map(({ text: x }, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (D) => {
              Q.current[E] = D;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: x
          },
          x
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((x, E) => /* @__PURE__ */ u(
          h2,
          {
            ref: (D) => {
              Y.current[E] = D;
            },
            track: x,
            frame: x === e.playback.track ? e.playback.frame : x.positions.indexOf(x.at),
            path: () => T.current ? np(T.current, x) : [],
            onSeek: (D) => {
              ke(), v.current.playback?.seek(x, D, !0);
            }
          },
          E
        )),
        c && e.onSection ? /* @__PURE__ */ u(
          Kk,
          {
            ref: oe,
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
            ref: re,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ b(
          "div",
          {
            className: $("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              N && e.floorGrid !== !1 && /* @__PURE__ */ u("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ b("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ u("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ u(
                j2,
                {
                  cube: k,
                  snap: Z,
                  views: e.views,
                  at: H,
                  onView: le,
                  onSave: e.onSaveView && t ? async (x) => {
                    const E = T.current;
                    !E?.controls || !E.part || (await e.onSaveView?.(Xk(x, E.part, E.camera, E.controls.target)), V(x));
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
const w5 = he.out, v5 = { duration: ee.settle, ease: w5 }, k5 = { duration: 0 };
function N5({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = F("idle"), r = I("idle"), s = I(0), o = I(null), a = I(!0), l = I(e);
  l.current = e;
  const c = ve(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), d = ve(() => {
    if (r.current === "pending") return;
    c();
    const f = ++s.current;
    r.current = "pending", i("pending");
    const h = (p) => {
      !a.current || f !== s.current || (r.current = p, i(p), o.current = setTimeout(() => {
        !a.current || f !== s.current || (r.current = "idle", i("idle"));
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
function M5({ still: e }) {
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
      transition: e ? void 0 : { duration: ee.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Ru({ d: e, extra: t }) {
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
function S5({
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
  const c = be(), { status: d, run: f, pending: h } = N5({ action: r, resetAfter: s }), p = c ? k5 : v5, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(M5, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(Ru, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(Ru, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = m.find((w) => w.key === d) ?? m[0];
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(
      xe,
      {
        variant: o,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (kn("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((w) => /* @__PURE__ */ b(
          J.span,
          {
            initial: !1,
            animate: w.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: p,
            style: { color: w.color },
            className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
            children: [
              w.icon,
              w.text
            ]
          },
          w.key
        )) })
      }
    ),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: d === "success" ? n : d === "error" ? i : "" })
  ] });
}
const T5 = 9, Ho = /* @__PURE__ */ new Set();
function lp(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function cp(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: lp(e) };
}
function C5({ name: e, font: t, className: n, children: i }) {
  const r = I(null), [s, o] = F(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return j(() => {
    if (s || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && o(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [s]), /* @__PURE__ */ u("span", { ref: r, className: n, style: s ? cp(e, t) : void 0, children: i });
}
function A5(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || Ho.has(t.name) || (Ho.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(lp(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => Ho.delete(t.name)));
}
function P5({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: s
}) {
  const [o, a] = F(!1), [l, c] = F(null), [d, f] = F(""), h = I(null), p = I(null), m = Ve(() => n.filter((S) => t.includes(S.name) || S.kind === "installed"), [n, t]), g = Ve(() => [...new Set(m.map((S) => S.kind))], [m]), w = m.length >= T5 && g.length > 1, y = d.trim().toLowerCase(), N = m.filter((S) => (!w || !l || S.kind === l) && (!y || S.name.toLowerCase().includes(y))), k = n.find((S) => S.name === i), M = n.length > 0 && !k;
  j(() => A5(m), [m]), j(() => {
    if (!o) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const S = (R) => {
      h.current?.contains(R.target) || a(!1);
    };
    return document.addEventListener("pointerdown", S), () => document.removeEventListener("pointerdown", S);
  }, [o]);
  const T = (S) => r.trim() || S, P = (S) => {
    S.error || (s(S.name), a(!1), h.current?.querySelector("button")?.focus());
  }, C = (S) => {
    const R = [...p.current?.querySelectorAll('[role="option"]') ?? []], v = R.indexOf(document.activeElement);
    if (S.key === "ArrowDown" || S.key === "ArrowUp") {
      S.preventDefault();
      const z = S.key === "ArrowDown" ? Math.min(v + 1, R.length - 1) : Math.max(v - 1, 0);
      R[z]?.focus();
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
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: cp(M ? "Standard" : i, k), children: T(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: M ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(K, { name: o ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    o ? /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: C, children: [
      w ? /* @__PURE__ */ u(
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
      w ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...g].map((S) => /* @__PURE__ */ u(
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
      /* @__PURE__ */ b("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((S, R) => {
          const v = S.name === i, z = S.kind === "installed" && N[R - 1]?.kind !== "installed" && R > 0;
          return /* @__PURE__ */ b("div", { role: "presentation", className: "flex flex-col", children: [
            z ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ b(
              "div",
              {
                role: "option",
                "aria-selected": v,
                "aria-disabled": S.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => P(S),
                onKeyDown: (U) => {
                  (U.key === "Enter" || U.key === " ") && (U.preventDefault(), P(S));
                },
                className: $(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  S.error ? "cursor-default" : "cursor-pointer",
                  v ? "bg-raised" : !S.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ b("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(C5, { name: S.name, font: S, className: $("truncate text-xl leading-8", S.error ? "text-muted" : "text-ink"), children: T(S.name) }),
                    /* @__PURE__ */ u("span", { className: $("text-xs leading-4", v ? "font-medium text-ink-soft" : "text-muted"), children: S.error ? `${S.name} · can't be used: ${S.error}` : S.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: v ? /* @__PURE__ */ u(K, { name: "check" }) : null })
                ]
              }
            )
          ] }, S.name);
        })
      ] })
    ] }) : null
  ] });
}
const up = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", Ja = 12;
function E5(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !up.includes(i)) ? null : qi(n).every((i) => R5(i).every(([r, s]) => n[s][r] === i.name)) ? n : null;
}
const D5 = (e) => e.map((t) => t.join("")).join("/");
function qi(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, s) => {
      const o = t.get(r);
      t.set(r, o ? { c0: Math.min(o.c0, s), r0: Math.min(o.r0, i), c1: Math.max(o.c1, s), r1: Math.max(o.r1, i) } : { c0: s, r0: i, c1: s, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function R5(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function dp(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = qi(e);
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
function L5(e, t) {
  return qi(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function V5(e, t) {
  const n = dp(e, t), i = e[n.r0][n.c0];
  return e.map((r, s) => r.map((o, a) => s >= n.r0 && s <= n.r1 && a >= n.c0 && a <= n.c1 ? i : o));
}
function el(e, t) {
  const n = new Set(e.flat()), i = [...up].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function I5(e, t) {
  const n = qi(e).find((s) => s.name === t);
  if (!n) return e;
  const i = el(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (s, o) => s.map((a, l) => a === t && !(o === n.row && l === n.col) ? i[r++] : a)
  );
}
function F5(e, t) {
  const n = e[0].length;
  if (t < 1 || t > Ja) return null;
  if (t <= n) return e.map((s) => s.slice(0, t));
  const i = el(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((s) => [...s, ...Array.from({ length: t - n }, () => i[r++])]);
}
function O5(e, t) {
  const n = e.length;
  if (t < 1 || t > Ja) return null;
  if (t <= n) return e.slice(0, t);
  const i = el(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const $5 = 256, z5 = 220, At = 4;
function B5({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: s,
  onValue: o
}) {
  const a = Ve(() => E5(t), [t]), [l, c] = F(null), d = I(null), f = I(null);
  if (j(() => c(null), [t]), !a)
    return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: ie(e.name) }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, g] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], w = Math.min($5 / m, z5 / g), y = Math.round(m * w), N = Math.round(g * w), k = (y - At) / h, M = (N - At) / p, T = qi(a), P = l ? dp(a, l) : null, C = P ? L5(a, P) : [], S = C.length > 1, R = C.length === 1 && C[0].cols * C[0].rows > 1 ? C[0] : null, v = (V) => C.some((Q) => Q.name === V), z = (V) => {
    const Q = s?.[V];
    return Q ? `${Math.round(Q[0])} × ${Math.round(Q[1])}` : null;
  }, U = C.length === 1 ? z(C[0].name) : null, B = (V) => {
    if (!V) return;
    c(null);
    const Q = D5(V);
    Q !== t && o(Q);
  }, re = (V) => {
    const Q = f.current.getBoundingClientRect(), se = Math.min(h - 1, Math.max(0, Math.floor((V.clientX - Q.left - At / 2) / k))), pe = Math.min(p - 1, Math.max(0, Math.floor((V.clientY - Q.top - At / 2) / M)));
    return { col: se, row: pe };
  }, _ = (V) => {
    if (V.button !== 0) return;
    const Q = re(V), se = V.shiftKey && l ? { col: l.c0, row: l.r0 } : Q;
    d.current = se, c({ c0: se.col, r0: se.row, c1: Q.col, r1: Q.row }), V.currentTarget.setPointerCapture?.(V.pointerId);
  }, oe = (V) => {
    if (!d.current || !V.buttons) return;
    const Q = re(V);
    c({ c0: d.current.col, r0: d.current.row, c1: Q.col, r1: Q.row });
  }, Y = () => {
    d.current = null;
  }, H = (V, Q, se) => /* @__PURE__ */ b("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${V}`,
        disabled: Q <= 1,
        onClick: () => B(se(Q - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ b("span", { className: "tabular-nums", children: [
      Q,
      " ",
      V
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${V}`,
        disabled: Q >= Ja,
        onClick: () => B(se(Q + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ b("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${ie(e.name)}: ${T.length} compartments`, children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ b("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: $("text-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: ie(e.name) }),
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
          onPointerDown: _,
          onPointerMove: oe,
          onPointerUp: Y,
          onPointerCancel: Y,
          onKeyDown: (V) => {
            V.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: y + 3, height: N + 3 },
          children: T.map((V) => {
            const Q = V.cols * k - At, se = V.rows * M - At, pe = z(V.name), nt = pe && Q >= pe.length * 6 + 8 && se >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": v(V.name),
                "aria-label": pe ? `Compartment ${pe} mm` : `Compartment ${V.cols} by ${V.rows} ${V.cols * V.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (Xe) => {
                  if (Xe.key !== "Enter" && Xe.key !== " ") return;
                  Xe.preventDefault();
                  const $e = { c0: V.col, r0: V.row, c1: V.col + V.cols - 1, r1: V.row + V.rows - 1 };
                  c(Xe.shiftKey && l ? { c0: Math.min(l.c0, $e.c0), r0: Math.min(l.r0, $e.r0), c1: Math.max(l.c1, $e.c1), r1: Math.max(l.r1, $e.r1) } : $e);
                },
                className: $(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  v(V.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: At / 2 + V.col * k + At / 2,
                  top: At / 2 + V.row * M + At / 2,
                  width: Q,
                  height: se
                },
                children: nt ? pe : null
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
          onClick: () => P && B(V5(a, P)),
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
          disabled: !R,
          onClick: () => R && B(I5(a, R.name)),
          className: $(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            R ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ b("div", { className: "flex gap-1.5", children: [
      H("across", h, (V) => F5(a, V)),
      H("deep", p, (V) => O5(a, V))
    ] }),
    U ? /* @__PURE__ */ b("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      U,
      " mm inside"
    ] }) : null,
    P ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const fp = he.out, hp = 2.5, lr = 20, j5 = 10;
function _5({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [s, o] = F("idle"), a = I("idle"), l = I(!1), c = I(0), d = I(0), f = I(0), h = I(null), p = I(e);
  p.current = e;
  const m = ve((k) => {
    a.current = k, o(k);
  }, []), g = ve(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), w = ve(
    (k) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = k ?? null, l.current = !0, m("holding"), kn("press"), f.current)) return;
      d.current = performance.now();
      const M = (T) => {
        const P = Math.max(0, Math.min(64, T - d.current));
        if (d.current = T, c.current += l.current ? P : -P * hp, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(lr), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          f.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(lr, Math.floor(c.current / t * lr));
        r((S) => S === C ? S : C), f.current = requestAnimationFrame(M);
      };
      f.current = requestAnimationFrame(M);
    },
    [n, t, m]
  ), y = ve(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return j(() => {
    const k = () => y(), M = () => {
      document.hidden && y();
    };
    return window.addEventListener("blur", k), document.addEventListener("visibilitychange", M), () => {
      window.removeEventListener("blur", k), document.removeEventListener("visibilitychange", M), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [y]), { bind: {
    onPointerDown: (k) => {
      k.pointerType === "mouse" && k.button !== 0 || (k.currentTarget.setPointerCapture?.(k.pointerId), w({ x: k.clientX, y: k.clientY }));
    },
    onPointerMove: (k) => {
      const M = h.current;
      a.current !== "holding" || !M || Math.hypot(k.clientX - M.x, k.clientY - M.y) > j5 && y();
    },
    onPointerUp: y,
    onPointerCancel: y,
    onPointerLeave: y,
    onKeyDown: (k) => {
      if (k.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (k.preventDefault(), g());
        return;
      }
      k.repeat || (k.key === " " || k.key === "Enter") && (k.preventDefault(), w());
    },
    onKeyUp: (k) => {
      (k.key === " " || k.key === "Enter") && y();
    },
    onBlur: y,
    onClick: (k) => k.preventDefault(),
    onContextMenu: (k) => k.preventDefault()
  }, phase: s, progress: i / lr, reset: g };
}
function W5({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = _5({ onConfirm: i, holdMs: n, disabled: s }), d = be(), f = ut(), h = l === "committed", p = Math.round(n / 100) / 10, m = Qf(0), g = Xy(m, (w) => `inset(0 ${(1 - w) * 100}% 0 0)`);
  return j(() => {
    if (!h) return;
    const w = setTimeout(c, 1600);
    return () => clearTimeout(w);
  }, [h, c]), j(() => {
    if (d) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const N = Eo(m, 1, { duration: ee.tick, ease: "linear" });
      return () => N.stop();
    }
    const w = m.get();
    if (l === "holding") {
      const N = Eo(m, 1, { duration: n * (1 - w) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const y = Eo(m, 0, { duration: n * w / hp / 1e3, ease: fp });
    return () => y.stop();
  }, [l, n, d, m]), /* @__PURE__ */ b(
    xe,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(Lu, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          J.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(Lu, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ b("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function Lu({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: ee.settle, ease: fp };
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
const U5 = he.out;
function H5({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = I(null), a = I(null);
  return j(() => {
    o.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ b(
    J.dialog,
    {
      ref: o,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: ee.settle, ease: U5 },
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
          /* @__PURE__ */ u(xe, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ u(W5, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ u(xe, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function aN({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [s, o] = F(null);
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
      H5,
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
      no,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ b(X, { children: [
          /* @__PURE__ */ u("span", { className: $("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(K, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function G5({ variants: e, onSave: t, onDone: n }) {
  const i = I(null), [r, s] = F(""), [o, a] = F(!1), [l, c] = F(null), d = r.trim(), f = e.some((p) => p.name === d);
  j(() => {
    l && i.current?.scrollIntoView?.({ block: "nearest" });
  }, [l]);
  const h = async (p) => {
    if (p.preventDefault(), !(!d || o)) {
      a(!0), c(null);
      try {
        await t(d), n();
      } catch (m) {
        c(m instanceof Error ? m.message : "That variant did not save."), a(!1);
      }
    }
  };
  return /* @__PURE__ */ b("form", { ref: i, className: "flex flex-col gap-1.5", onSubmit: (p) => {
    h(p);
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
          onChange: (p) => s(p.target.value),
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
function q5(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -pp(e));
  return { lo: Br(Math.floor(n / r) * r, r), hi: Br(Math.ceil(i / r) * r, r), step: r };
}
function K5(e, t) {
  const n = q5(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function X5(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
function pp(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Br(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const Y5 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Li(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : Y5.has(e.kind);
}
const _s = 200;
function Q5(e, t) {
  const n = {};
  for (const i of e) {
    if (!Li(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function lN(e, t, n, i) {
  const r = e.filter(Li), s = n.filter((o) => r.every((a) => (t[a.name] ?? a.default) === (o.values[a.name] ?? a.default)));
  return s.find((o) => o.name === i) ?? s[0] ?? null;
}
const Vu = "More";
function Z5(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(Vu, [...t.get(Vu) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const J5 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, Ki = (e) => e.kind === "int" && !J5.test(e.name);
function e3(e) {
  const t = (i) => i.main || !i.group && (i.kind === "int" ? Ki(i) : i.kind !== "float"), n = e.filter(Li);
  return { choices: n.filter(t), rest: n.filter((i) => !t(i)) };
}
function t3(e) {
  const t = e.every((n) => n.kind === "float" || n.kind === "int" && !Ki(n));
  return `${e.length} ${t ? "size" : "setting"}${e.length === 1 ? "" : "s"}`;
}
function mp(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
function n3(e) {
  const t = [];
  for (const n of e) {
    const i = t[t.length - 1];
    i && !Array.isArray(i) && i.kind === "int" && n.kind === "int" && i.name.endsWith("_x") && n.name === `${i.name.slice(0, -1)}y` ? t[t.length - 1] = [i, n] : t.push(n);
  }
  return t;
}
const i3 = /* @__PURE__ */ new Set(["str", "bool", "int", "float"]);
function Go(e) {
  const t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const s of e) {
    if (Array.isArray(s) || !i3.has(s.kind)) continue;
    const [, o, a] = /^(\D*[^\d_])_?(\d+)$/.exec(xp(s)) ?? [];
    if (!o) continue;
    const l = [o, s.kind, Ki(s), gp(s)].join(), c = t.get(l) ?? { label: ie(o), items: [] };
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
const r3 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, o3 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, s3 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function gp(e) {
  return s3.test(e.name) || e.name.endsWith("_mm") ? "mm" : r3.test(e.name) ? "°" : o3.test(e.name) ? "" : "mm";
}
const xp = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, yp = (e) => ie(xp(e)), a3 = he.out, Iu = 4, l3 = 60;
function c3(e) {
  return e.map((t) => Math.round(t * 10) / 10).join(" × ") + " mm";
}
function cr(e, t, n) {
  return String(t ? Math.round(e) : Br(e, n));
}
function u3(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function d3({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function f3({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const s = be(), o = ut();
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
          /* @__PURE__ */ u("span", { className: $("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(K, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Be, { initial: !1, children: t ? /* @__PURE__ */ u(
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
        transition: { duration: s ? 0 : ee.settle, ease: a3 },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function si({ param: e, onReset: t }) {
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
function bp({ value: e, int: t, step: n, param: i, floor: r = -1 / 0, onValue: s }) {
  const [o, a] = F(() => cr(e, t, n)), l = I(!1);
  if (!l.current) {
    const y = cr(e, t, n);
    y !== o && a(y);
  }
  const c = (y) => Math.min(i?.max ?? 1 / 0, Math.max(i?.min ?? -1 / 0, y)), d = () => {
    l.current = !1;
    const y = X5(o), N = c(t ? Math.round(y) : y);
    if (!Number.isFinite(y) || N === e) {
      a(cr(e, t, n));
      return;
    }
    s(N);
  }, f = (y, N, k) => {
    const M = c(Math.max(Math.min(r, e), t ? Math.round(y + N * k) : Br(y + N * k, k)));
    return M !== e && s(M), M;
  }, h = I(null), p = I(0), m = (y) => {
    y.button === 0 && (h.current = { x: y.clientX, from: e, step: n, scrubbing: !1 });
  }, g = (y) => {
    const N = h.current;
    if (!N) return;
    const k = y.clientX - N.x;
    if (!N.scrubbing) {
      if (Math.abs(k) < Iu) return;
      N.scrubbing = !0, y.currentTarget.setPointerCapture?.(y.pointerId);
    }
    const M = e;
    if (f(N.from, Math.round(k / Iu), N.step) === M) return;
    const P = Date.now();
    P - p.current >= l3 && (p.current = P, kn("tick"));
  }, w = (y) => {
    const N = h.current;
    h.current = null, N?.scrubbing && y.currentTarget.hasPointerCapture?.(y.pointerId) && y.currentTarget.releasePointerCapture(y.pointerId);
  };
  return {
    value: o,
    onChange: (y) => {
      l.current = !0, a(y.target.value);
    },
    onBlur: d,
    onPointerDown: m,
    onPointerMove: g,
    onPointerUp: w,
    onPointerCancel: w,
    onKeyDown: (y) => {
      if (y.key === "Enter" && d(), y.key === "Escape") {
        const N = h.current;
        h.current = null, l.current = !1, N?.scrubbing ? s(N.from) : a(cr(e, t, n));
      }
      (y.key === "ArrowUp" || y.key === "ArrowDown") && (y.preventDefault(), f(e, (y.key === "ArrowUp" ? 1 : -1) * (y.shiftKey ? 10 : 1), n));
    }
  };
}
function wp({ param: e, onValue: t }) {
  return /* @__PURE__ */ b(
    "button",
    {
      type: "button",
      title: `Back to ${e.default}`,
      "aria-label": `Reset ${e.name} to default`,
      onClick: () => t(e.default),
      className: "text-caption shrink-0 rounded-[2px] text-muted decoration-line underline-offset-2 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
      children: [
        "was ",
        e.default
      ]
    }
  );
}
const Ws = "mono-value shrink-0 font-normal text-muted", vp = (e) => $("text-label min-w-0 flex-1 truncate", e ? "font-semibold text-ink" : "font-normal text-ink-soft"), kp = (e, t) => ({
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
function Np({ id: e, param: t, value: n, dirty: i, unit: r = gp(t), invalid: s, holeCount: o, number: a, className: l, onValue: c }) {
  const d = t.kind === "int", f = d ? 1 : Math.min(K5(t, d).step, 10 ** -pp(n)), h = bp({ value: n, int: d, step: f, param: t, floor: t.default > 0 ? 0 : void 0, onValue: c }), p = o ? `${e}-holes` : void 0;
  return /* @__PURE__ */ b("span", { className: $("flex items-center gap-1 rounded-[4px] border px-[7px] focus-within:border-accent", s ? "border-fail" : a && i ? "border-accent/60" : "border-line", l), children: [
    p ? /* @__PURE__ */ b("span", { className: "sr-only", id: p, children: [
      "Sizes ",
      o === 1 ? "one through hole" : `${o} through holes`,
      "."
    ] }) : null,
    a ? /* @__PURE__ */ u("label", { htmlFor: e, className: Ws, children: a }) : null,
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        ...h,
        inputMode: d ? "numeric" : "decimal",
        "aria-label": `${t.name} value`,
        "aria-invalid": s,
        "aria-describedby": $(p, r && `${e}-unit`) || void 0,
        className: $("mono-value min-w-0 flex-1 cursor-ew-resize border-0 bg-transparent p-0 text-right text-ink outline-none", i && "font-bold")
      }
    ),
    r ? /* @__PURE__ */ u("span", { id: `${e}-unit`, "aria-hidden": "true", className: "mono-value font-normal text-muted", children: r }) : null
  ] });
}
function h3(e) {
  const { id: t, param: n, dirty: i, invalid: r, onSizeHighlight: s, onValue: o } = e;
  return /* @__PURE__ */ b("div", { className: "flex h-[30px] items-center gap-2 px-3.5", ...kp(n.name, s), children: [
    /* @__PURE__ */ u("label", { htmlFor: t, title: n.description, className: $(vp(i), r && "text-fail!"), children: yp(n) }),
    i ? /* @__PURE__ */ u(wp, { param: n, onValue: o }) : null,
    /* @__PURE__ */ u(Np, { ...e, className: "h-6 w-[76px] shrink-0" })
  ] });
}
function jr({ id: e, param: t, value: n, narrow: i, onValue: r }) {
  const s = t.min ?? (t.default >= 1 ? 1 : t.default >= 0 ? 0 : -1 / 0), o = t.max ?? 1 / 0, a = bp({ value: n, int: !0, step: 1, param: t, floor: s, onValue: r }), l = (c) => /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-label": `${c < 0 ? "Fewer" : "More"} ${ie(mp(t.name)).toLowerCase()}`,
      title: c < 0 ? "One less" : "One more",
      disabled: c < 0 ? n <= s : n >= o,
      onClick: () => r(n + c),
      className: "flex h-full w-[22px] shrink-0 items-center justify-center rounded-[3px] text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:text-faint disabled:opacity-40 disabled:hover:bg-transparent",
      children: /* @__PURE__ */ u(K, { name: c < 0 ? "minus" : "plus" })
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
function p3({ id: e, param: t, value: n, dirty: i, onValue: r }) {
  return /* @__PURE__ */ b("div", { className: "flex h-8 items-center gap-2 px-3.5", children: [
    /* @__PURE__ */ u("label", { htmlFor: e, title: t.description, className: vp(i), children: ie(mp(t.name)) }),
    i ? /* @__PURE__ */ u(wp, { param: t, onValue: r }) : null,
    /* @__PURE__ */ u(jr, { id: e, param: t, value: n, onValue: r })
  ] });
}
function m3({ label: e, open: t, onOpen: n }) {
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
        /* @__PURE__ */ u(K, { name: t ? "chevron-up" : "chevron-down", className: "text-ink-soft" })
      ]
    }
  );
}
function g3({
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
        children: ie(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(si, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": ie(t.name),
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
function x3({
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
            children: ie(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(si, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > _s * 0.8 ? /* @__PURE__ */ b("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        _s
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      Mp,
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
function Mp({ id: e, value: t, label: n, className: i, onValue: r }) {
  const s = I(t);
  return /* @__PURE__ */ u(
    "input",
    {
      id: e,
      type: "text",
      value: t,
      "aria-label": n,
      maxLength: _s,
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
function y3({ run: e, prefix: t, values: n, dirty: i, holes: r, onSizeHighlight: s, onValue: o, onReset: a }) {
  const { label: l, items: c } = e, d = c.filter(({ param: m }) => m.name in i).map(({ param: m }) => m), [{ param: f }] = c, h = f.kind === "bool", p = f.kind === "str" && c.some(({ param: m }) => String(m.default).length > 8);
  return /* @__PURE__ */ b("div", { role: "group", "aria-label": l, className: $("flex px-3.5 py-1", h ? "flex-wrap items-center justify-between gap-x-3 gap-y-1.5" : "flex-col gap-1.5"), children: [
    /* @__PURE__ */ b("span", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u("span", { className: $("text-label min-w-0 truncate", d.length ? "font-semibold text-ink" : "font-normal text-ink-soft"), children: l }),
      d.length ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          title: `Back to default: ${d.map((m) => yp(m).toLowerCase()).join(", ")}`,
          "aria-label": `Reset ${l.toLowerCase()} to default`,
          onClick: () => a(d),
          className: "size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        }
      ) : null
    ] }),
    /* @__PURE__ */ u("div", { className: h ? "flex flex-wrap gap-1" : $("grid gap-1.5", p ? "grid-cols-1" : "grid-cols-2"), children: c.map(({ number: m, param: g }) => {
      const w = t + g.name, y = n[g.name] ?? g.default, N = g.name in i;
      if (h)
        return /* @__PURE__ */ u(
          "button",
          {
            id: w,
            type: "button",
            role: "switch",
            "aria-checked": y,
            "aria-label": ie(g.name),
            title: `${ie(g.name)}: ${y ? "on" : "off"}${g.description ? `
${g.description}` : ""}`,
            onClick: () => o(g.name, !y),
            className: $(
              "mono-value h-6 min-w-[26px] rounded-[4px] border px-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
              y ? "border-ink bg-ink text-ground" : "border-line font-normal text-muted hover:text-ink"
            ),
            children: m
          },
          w
        );
      if (g.kind === "str")
        return /* @__PURE__ */ b("span", { title: g.description, className: $("flex h-7 min-w-0 items-center gap-1.5 rounded-[4px] border px-[7px] focus-within:border-accent", N ? "border-accent/60" : "border-line"), children: [
          /* @__PURE__ */ u("label", { htmlFor: w, className: Ws, children: m }),
          /* @__PURE__ */ u(Mp, { id: w, label: ie(g.name), value: String(y), onValue: (M) => o(g.name, M), className: "min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none" })
        ] }, w);
      if (Ki(g))
        return /* @__PURE__ */ b("span", { title: g.description, className: "flex min-w-0 items-center justify-between gap-1", children: [
          /* @__PURE__ */ u("label", { htmlFor: w, className: Ws, children: m }),
          /* @__PURE__ */ u(jr, { narrow: !0, id: w, param: g, value: y, onValue: (M) => o(g.name, M) })
        ] }, w);
      const k = r?.filter((M) => M.param === g.name).length;
      return /* @__PURE__ */ u("span", { title: g.description, className: "flex min-w-0", ...kp(g.name, k ? s : void 0), children: /* @__PURE__ */ u(Np, { id: w, param: g, number: m, value: y, dirty: N, holeCount: k, onValue: (M) => o(g.name, M), className: "h-7 min-w-0 flex-1" }) }, w);
    }) })
  ] });
}
function b3({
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
          children: ie(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(si, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(P5, { id: e, options: a, fonts: s ?? [], value: n, sample: o, onValue: r }) : c ? /* @__PURE__ */ u(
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
const Fu = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function w3({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const s = n.toLowerCase(), o = Fu.some((a) => a.hex === s);
  return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ b("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: ie(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(si, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: $("mono-value shrink-0 uppercase", i ? "font-semibold text-ink" : "text-ink"), children: s })
    ] }),
    /* @__PURE__ */ b("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Fu.map((a) => /* @__PURE__ */ u(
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
              "aria-label": `${ie(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function v3({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: s
}) {
  const [o, a] = F(!1), [l, c] = F(null), d = r?.kept ?? [], f = I(s);
  f.current = s;
  const h = I(!0);
  j(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (g) => {
    const w = g.target.files?.[0];
    if (g.target.value = "", !(!w || !r)) {
      a(!0), c(null);
      try {
        const y = await r.onAdd(w);
        h.current && f.current(y);
      } catch (y) {
        h.current && c(`${w.name} was not added: ${y instanceof Error ? y.message : String(y)}`);
      } finally {
        h.current && a(!1);
      }
    }
  }, m = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ b("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: ie(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(si, { param: t, onReset: () => s(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "text-ink"), children: ie(n) })
    ] }),
    /* @__PURE__ */ b("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((g) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": g.name === n,
          "aria-label": ie(g.name),
          title: ie(g.name),
          onClick: () => {
            c(null), s(g.name);
          },
          className: $(
            m,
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
            m,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            o && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ u(K, { name: "plus" }),
            /* @__PURE__ */ u(
              "input",
              {
                id: e,
                type: "file",
                accept: ".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg",
                disabled: o,
                onChange: (g) => {
                  p(g);
                },
                "aria-label": `${ie(t.name)}, add a logo or drawing`,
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
const k3 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function cN({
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
  onApply: p,
  stats: m,
  error: g,
  note: w,
  artwork: y,
  variants: N = [],
  onSaveVariant: k,
  fonts: M
}) {
  const T = I(h);
  T.current = h;
  const P = Ve(() => i.filter(Li), [i]), C = Ve(() => i.filter((O) => !Li(O)), [i]), { choices: S, rest: R } = Ve(() => e3(P), [P]), v = Ve(() => {
    const O = (Z) => Z.kind === "layout" || Z.kind === "artwork" || Z.kind === "str";
    return Go(n3([...S.filter(O), ...S.filter((Z) => !O(Z))]));
  }, [S]), { lead: z, folds: U } = Ve(() => Z5(R), [R]), [B, re] = F({}), _ = (O) => B[O] ?? S.length === 0, oe = P.find((O) => O.kind === "str" && O.name === "text") ?? P.find((O) => O.kind === "str"), Y = oe ? String(d[oe.name] ?? oe.default) : "", H = Ve(() => Q5(i, d), [i, d]), V = Object.keys(H).length, Q = !S.some((O) => O.name in H) && R.every((O) => !(O.name in H) || O.kind === "int" || O.kind === "float"), [se, pe] = F(!1), nt = se ? null : w, Xe = I(null), $e = ve((O) => {
    if (O)
      return () => {
        O.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && Xe.current?.textContent && Xe.current.focus();
        });
      };
  }, []);
  se && V === 0 && pe(!1);
  const Ue = ut(), Mt = I(void 0);
  Ge(() => {
    if (!t || Mt.current === t) return;
    const O = U.find((le) => le.params.some((ke) => ke.name === t.param));
    if (O && !_(O.name)) {
      re((le) => ({ ...le, [O.name]: !0 }));
      return;
    }
    Mt.current = t;
    const Z = document.getElementById(Ue + t.param);
    Z?.focus({ preventScroll: !0 }), Z?.scrollIntoView?.({ block: "nearest" });
  }, [t, U, B, Ue]);
  const Te = (O, Z) => {
    f({ ...d, [O]: Z });
  }, Gt = m?.size_mm ? [m.size_mm[0], m.size_mm[1]] : null, en = (O, Z) => {
    const le = String(d[O.name] ?? O.default);
    return /* @__PURE__ */ u(
      B5,
      {
        param: O,
        value: le,
        dirty: Z,
        footprint: Gt,
        sizes: m?.compartments?.find((ke) => ke.layout === le)?.cells ?? null,
        reset: Z ? /* @__PURE__ */ u(si, { param: O, onReset: () => Te(O.name, O.default) }) : null,
        onValue: (ke) => Te(O.name, ke)
      },
      O.name
    );
  }, Vt = (O) => d[O.name] ?? O.default, it = (O) => {
    const Z = { id: `${Ue}${O.name}`, param: O, dirty: O.name in H }, le = d[O.name] ?? O.default;
    if (O.kind === "bool") return /* @__PURE__ */ u(g3, { ...Z, value: le, onValue: (me) => Te(O.name, me) }, O.name);
    if (Ki(O)) return /* @__PURE__ */ u(p3, { ...Z, value: Vt(O), onValue: (me) => Te(O.name, me) }, O.name);
    if (O.kind === "int" || O.kind === "float") {
      const me = e?.filter((dt) => dt.param === O.name).length;
      return /* @__PURE__ */ u(
        h3,
        {
          ...Z,
          holeCount: me,
          onSizeHighlight: me ? n : void 0,
          value: le,
          onValue: (dt) => Te(O.name, dt)
        },
        O.name
      );
    }
    if (O.kind === "choice")
      return /* @__PURE__ */ u(b3, { ...Z, value: String(le), onValue: (me) => Te(O.name, me), fonts: M, sample: Y }, O.name);
    if (O.kind === "artwork")
      return /* @__PURE__ */ u(v3, { ...Z, value: String(le), source: y, onValue: (me) => Te(O.name, me) }, O.name);
    if (O.kind === "layout") return en(O, Z.dirty);
    const ke = O.kind === "str" ? x3 : w3;
    return /* @__PURE__ */ u(ke, { ...Z, value: String(le), onValue: (me) => Te(O.name, me) }, O.name);
  }, qt = (O) => {
    if ("items" in O)
      return /* @__PURE__ */ u(
        y3,
        {
          run: O,
          prefix: Ue,
          values: d,
          dirty: H,
          holes: e,
          onSizeHighlight: n,
          onValue: Te,
          onReset: (Z) => f({ ...d, ...Object.fromEntries(Z.map((le) => [le.name, le.default])) })
        },
        O.items[0].param.name
      );
    if (Array.isArray(O)) {
      const [Z, le] = O, ke = Z.name in H || le.name in H, me = ie(Z.name.slice(0, -2));
      return /* @__PURE__ */ b("div", { role: "group", "aria-label": me, className: "flex h-8 items-center gap-1.5 px-3.5", children: [
        /* @__PURE__ */ u("span", { title: [Z.description, le.description].filter(Boolean).join(`
`), className: $("text-label min-w-0 truncate", ke ? "font-semibold text-ink" : "font-normal text-ink-soft"), children: me }),
        ke ? /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: `Back to ${Z.default} × ${le.default}`,
            "aria-label": `Reset ${me.toLowerCase()} to default`,
            onClick: () => f({ ...d, [Z.name]: Z.default, [le.name]: le.default }),
            className: "size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ) : null,
        /* @__PURE__ */ u("span", { className: "flex-1" }),
        /* @__PURE__ */ u(jr, { narrow: !0, id: Ue + Z.name, param: Z, value: Vt(Z), onValue: (dt) => Te(Z.name, dt) }),
        /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "text-label font-normal text-muted", children: "×" }),
        /* @__PURE__ */ u(jr, { narrow: !0, id: Ue + le.name, param: le, value: Vt(le), onValue: (dt) => Te(le.name, dt) })
      ] }, Z.name);
    }
    return it(O);
  };
  return P.length === 0 && !a && !c ? null : /* @__PURE__ */ b("div", { className: "flex shrink-0 flex-col", role: "group", "aria-label": "Part sizes", children: [
    /* @__PURE__ */ b(
      "div",
      {
        hidden: r,
        className: r ? void 0 : "flex flex-col",
        onPointerDown: (O) => {
          const Z = O.target;
          if (!h || O.button || !(Z instanceof HTMLInputElement) || Z.type !== "range" && !["numeric", "decimal"].includes(Z.inputMode)) return;
          h(!0);
          const le = ["pointerup", "pointercancel", "blur"], ke = () => {
            for (const me of le) window.removeEventListener(me, ke);
            T.current?.(!1);
          };
          for (const me of le) window.addEventListener(me, ke);
        },
        children: [
          g ? /* @__PURE__ */ b("div", { className: "border-b border-line-soft bg-fail-wash px-3.5 py-2.5", children: [
            /* @__PURE__ */ b("p", { className: "text-label flex items-center gap-2 text-fail", children: [
              /* @__PURE__ */ u(K, { name: "warning" }),
              "Build failed at these values"
            ] }),
            /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: g }),
            /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
          ] }) : null,
          l,
          v.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-2 py-2", children: v.map(qt) }) : null,
          /* @__PURE__ */ b("div", { className: "flex flex-col not-first:border-t not-first:border-line-soft has-[>[data-rest]:empty]:hidden", children: [
            a ? /* @__PURE__ */ u(m3, { label: R.length > 0 ? t3(R) : "More", open: o, onOpen: a }) : null,
            /* @__PURE__ */ b("div", { "data-rest": !0, hidden: !o, className: o ? "flex flex-col empty:hidden" : void 0, children: [
              C.length > 0 ? /* @__PURE__ */ b(X, { children: [
                /* @__PURE__ */ u(d3, { children: "Set by the plan" }),
                /* @__PURE__ */ u("dl", { className: "flex flex-col", children: C.map((O) => /* @__PURE__ */ b("div", { className: "flex items-center gap-[9px] px-3.5 py-1.5", title: O.description, children: [
                  /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(K, { name: "lock" }) }),
                  /* @__PURE__ */ u("dt", { className: "text-caption min-w-0 flex-1 truncate text-muted", children: ie(O.name) }),
                  /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(d[O.name] ?? O.default) })
                ] }, O.name)) })
              ] }) : null,
              z.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col pb-2", children: Go(z).map(qt) }) : null,
              U.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col", children: U.map((O) => /* @__PURE__ */ u(
                f3,
                {
                  fold: O,
                  open: _(O.name),
                  changed: O.params.some((Z) => Z.name in H),
                  onToggle: () => re((Z) => ({ ...Z, [O.name]: !_(O.name) })),
                  children: Go(O.params).map(qt)
                },
                O.name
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
        ref: Xe,
        tabIndex: -1,
        role: "status",
        className: nt ? "mx-3.5 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: nt
      }
    ),
    V > 0 && se && k ? /* @__PURE__ */ u("div", { ref: $e, className: "chrome sticky bottom-0 z-10 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: /* @__PURE__ */ u(
      G5,
      {
        variants: N,
        onSave: k,
        onDone: () => pe(!1)
      }
    ) }) : V > 0 && !(r && s) ? /* @__PURE__ */ b("div", { ref: $e, className: "chrome sticky bottom-0 z-10 flex flex-col gap-1.5 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: [
      /* @__PURE__ */ b("div", { className: "flex h-[22px] items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "text-label min-w-0 flex-1 truncate text-ink-soft", children: s ? "Saved variant" : `${V} unsaved ${Q ? "size" : "change"}${V === 1 ? "" : "s"}` }),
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
          S5,
          {
            label: "Save as default",
            pendingLabel: "Saving",
            successLabel: "Saved",
            errorLabel: "Try again",
            resetAfter: 1400,
            variant: "ink",
            onAction: () => p(H)
          }
        ) }),
        k && !s ? /* @__PURE__ */ u(
          xe,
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
function uN({ stats: e, building: t, now: n, room: i, onChooseJoint: r }) {
  if (!e?.size_mm) return null;
  const s = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ b("div", { className: "chrome flex flex-col gap-0.5 border-b border-line-soft px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ u(Ou, { label: "Finished", size: e.finished_bbox }) : null,
    /* @__PURE__ */ u(Ou, { label: e.finished_bbox ? "With fins" : void 0, size: n ?? e.size_mm, fading: t }),
    i ? /* @__PURE__ */ u("span", { className: "text-xs leading-4", title: i.title, children: i.text }) : null,
    s ? /* @__PURE__ */ b("span", { className: "text-caption", children: [
      "Prints in ",
      s,
      " pieces",
      e.joint ? `, ${k3[e.joint]}` : null
    ] }) : null,
    s && e.joint && r ? /* @__PURE__ */ u(xe, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: r, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ b("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        u3(e.meshes)
      ] })
    ) : null
  ] });
}
function Ou({ label: e, size: t, fading: n }) {
  return /* @__PURE__ */ b("span", { className: $("text-caption transition-opacity", n && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ u("span", { className: "mono-value font-normal", children: c3(t) })
  ] });
}
const Sp = qs(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const [c, d] = F(null), f = ve(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return Ge(f, [f]), j(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : nd(
    /* @__PURE__ */ u(
      "div",
      {
        ref: l,
        style: { position: "fixed", left: c?.left ?? 0, bottom: c?.bottom ?? 0, width: n },
        className: s,
        ...a,
        children: o
      }
    ),
    document.body
  );
}), Tp = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], Cp = "nurb.exportFormat";
function N3() {
  try {
    const e = localStorage.getItem(Cp);
    if (Tp.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function dN({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = F(N3), [c, d] = F(!1), [f, h] = F(null), [p, m] = F(null), g = I(null), w = I(null), y = I(null), N = I(null), k = I(0);
  _p(e, () => ({
    open: () => {
      d(!0), requestAnimationFrame(() => y.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const M = I({ partId: t, revision: r, runId: s });
  j(() => {
    const S = M.current;
    S.partId === t && Object.is(S.revision, r) && Object.is(S.runId, s) || (M.current = { partId: t, revision: r, runId: s }, k.current += 1, h(null), m(null));
  }, [t, r, s]), j(() => {
    if (!c) return;
    const S = (v) => {
      const z = v.target;
      g.current?.contains(z) || N.current?.contains(z) || d(!1);
    }, R = (v) => {
      if (v.key === "Escape") {
        d(!1), w.current?.focus();
        return;
      }
      if (v.key !== "ArrowDown" && v.key !== "ArrowUp") return;
      const z = Array.from(y.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (z.length === 0) return;
      v.preventDefault();
      const U = v.key === "ArrowDown" ? 1 : -1, B = z.indexOf(document.activeElement), re = B === -1 ? U === 1 ? 0 : z.length - 1 : (B + U + z.length) % z.length;
      z[re].focus();
    };
    return document.addEventListener("pointerdown", S), document.addEventListener("keydown", R), () => {
      document.removeEventListener("pointerdown", S), document.removeEventListener("keydown", R);
    };
  }, [c]);
  const T = async (S, R) => {
    const v = ++k.current;
    h(S), m(null);
    try {
      await R(), v === k.current && d(!1);
    } catch (z) {
      if (v !== k.current) return;
      m(z instanceof Error ? z.message : "The download did not finish."), d(!0);
    } finally {
      v === k.current && h(null);
    }
  }, P = (S) => T(S, () => n(S)), C = (S) => {
    l(S);
    try {
      localStorage.setItem(Cp, S);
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
            o ? null : /* @__PURE__ */ u(K, { name: "download" }),
            f ? "Preparing…" : o ? `Open in ${o.name}` : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: w,
          type: "button",
          disabled: i,
          "aria-haspopup": "menu",
          "aria-expanded": c,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => d((S) => !S),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-on-accent/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: /* @__PURE__ */ u(K, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ b(
      Sp,
      {
        ref: N,
        anchor: w,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "text-label text-muted", children: o ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: Ai(r) }) : null
          ] }),
          p ? /* @__PURE__ */ b("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: p })
          ] }) : null,
          /* @__PURE__ */ b(
            "div",
            {
              ref: y,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Tp.map((S) => {
                  const R = f === S.format, v = !o && a === S.format;
                  return /* @__PURE__ */ b(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: f !== null,
                      "aria-current": v || void 0,
                      onClick: () => C(S.format),
                      className: $(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        v && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ b("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "text-label text-ink", children: S.format.toUpperCase() }),
                          v ? /* @__PURE__ */ u(K, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          R ? /* @__PURE__ */ b("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
function fN({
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
  return j(() => {
    const d = (h) => {
      const p = h.target;
      c.current?.contains(p) || a.current?.contains(p) || l();
    }, f = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", d), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", d), document.removeEventListener("keydown", f);
    };
  }, [l, a]), /* @__PURE__ */ b(
    Sp,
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
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ u(K, { name: "check" }) : null }),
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
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(K, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function tl({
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
const Us = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", On = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", ur = "text-caption text-muted";
function hN({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const [a, l] = F("catalog"), [c, d] = F(""), [f, h] = F(null), [p, m] = F(""), [g, w] = F("256"), [y, N] = F("256"), [k, M] = F("256"), [T, P] = F(""), [C, S] = F(""), [R, v] = F(null);
  j(() => {
    const _ = (oe) => {
      oe.key === "Escape" && o();
    };
    return window.addEventListener("keydown", _), () => window.removeEventListener("keydown", _);
  }, [o]);
  const z = Ve(() => {
    const _ = c.trim().toLowerCase(), oe = _ ? e.filter(
      (V) => V.label.toLowerCase().includes(_) || V.brand.toLowerCase().includes(_) || Us(V.bed).toLowerCase().includes(_)
    ) : e, Y = [], H = /* @__PURE__ */ new Map();
    for (const V of oe)
      H.has(V.brand) || (H.set(V.brand, []), Y.push(V.brand)), H.get(V.brand).push(V);
    return Y.map((V) => ({ brand: V, rows: H.get(V) }));
  }, [e, c]), U = (_) => {
    _ && !p.trim() && m(_.trim()), v(null), l("custom");
  }, B = () => {
    if (!s) return;
    const _ = p.trim();
    if (!_) {
      v("Give this printer a name.");
      return;
    }
    const oe = [Number(g), Number(y), Number(k)];
    if (oe.some((Y) => !Number.isFinite(Y) || Y < 10 || Y > 2e3)) {
      v("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    v(null), s({
      label: _,
      bed: [oe[0], oe[1], oe[2]],
      ...T.trim() ? { slicer: T.trim() } : {},
      ...C ? { slicer_app: C } : {}
    });
  }, re = R || i;
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (_) => _.target === _.currentTarget && o(),
      children: /* @__PURE__ */ b(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              tl,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(Wi, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ b("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ b("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                s ? /* @__PURE__ */ u(
                  Es,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (_) => {
                      v(null), l(_);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ b("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(K, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "Search printers or bed size",
                    value: c,
                    onChange: (_) => d(_.target.value),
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
                    onClick: () => U(c),
                    className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : z.map((_) => /* @__PURE__ */ b("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: _.brand }),
                _.rows.map((oe) => {
                  const Y = f === oe.name;
                  return /* @__PURE__ */ b(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": Y,
                      onClick: () => h(oe.name),
                      className: $(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        Y ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: Y ? /* @__PURE__ */ u(K, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: oe.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: Us(oe.bed) })
                      ]
                    },
                    oe.name
                  );
                })
              ] }, _.brand)) }),
              re ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: re }) : null,
              /* @__PURE__ */ b("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                s ? /* @__PURE__ */ b("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ u(
                    "button",
                    {
                      type: "button",
                      onClick: () => U(c),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ u(xe, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                /* @__PURE__ */ u(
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
            ] }) : /* @__PURE__ */ b(
              "form",
              {
                className: "flex min-h-0 flex-1 flex-col",
                onSubmit: (_) => {
                  _.preventDefault(), B();
                },
                children: [
                  /* @__PURE__ */ b("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ur, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: On,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: p,
                          onChange: (_) => m(_.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ b("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ur, children: "Build volume (mm)" }),
                      /* @__PURE__ */ b("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${On} font-mono tabular-nums`,
                              value: g,
                              onChange: (_) => w(_.target.value)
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
                              className: `${On} font-mono tabular-nums`,
                              value: y,
                              onChange: (_) => N(_.target.value)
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
                              className: `${On} font-mono tabular-nums`,
                              value: k,
                              onChange: (_) => M(_.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ur, children: "Preferred slicer" }),
                      /* @__PURE__ */ b(
                        "select",
                        {
                          name: "slicer-app",
                          className: On,
                          value: C,
                          onChange: (_) => S(_.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((_) => /* @__PURE__ */ u("option", { value: _.name, children: _.label }, _.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ur, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: On,
                          placeholder: "e.g. Voron 2.4 300",
                          value: T,
                          onChange: (_) => P(_.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  re ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: re }) : null,
                  /* @__PURE__ */ b("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(xe, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                    /* @__PURE__ */ u(xe, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const un = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", hi = "text-caption text-muted";
function pN({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: s,
  onReset: o,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = F(l), [f, h] = F(e.nozzle), [p, m] = F(String(e.bed[0] ?? 256)), [g, w] = F(String(e.bed[1] ?? 256)), [y, N] = F(String(e.bed[2] ?? 256)), [k, M] = F(e.slicer ?? ""), [T, P] = F(e.slicer_app ?? ""), [C, S] = F(null), [R, v] = F(l);
  j(() => {
    const B = (re) => {
      re.key === "Escape" && a();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [a]);
  const z = () => {
    const B = c.trim();
    if (!B) {
      S("Give this printer a name.");
      return;
    }
    const re = [Number(p), Number(g), Number(y)];
    if (re.some((_) => !Number.isFinite(_) || _ < 10 || _ > 2e3)) {
      S("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    S(null), v(c), s({
      ...e.id ? { name: B, nozzle: f } : { label: B },
      bed: [re[0], re[1], re[2]],
      slicer: k.trim(),
      slicer_app: T
    });
  }, U = C || (R === c ? r : null);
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
              tl,
              {
                label: "Edit printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(Wi, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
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
                        /* @__PURE__ */ u("span", { className: hi, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: un,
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
                        /* @__PURE__ */ u("span", { className: hi, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: un, value: f, onChange: (B) => h(B.target.value), children: e.nozzles.map((B) => /* @__PURE__ */ b("option", { value: B, children: [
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
                        /* @__PURE__ */ u("span", { className: hi, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ b("span", { className: "text-caption text-faint tabular-nums", children: [
                          "Default ",
                          Us(e.default_bed),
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
                              className: `${un} font-mono tabular-nums`,
                              value: p,
                              onChange: (B) => m(B.target.value)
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
                              className: `${un} font-mono tabular-nums`,
                              value: g,
                              onChange: (B) => w(B.target.value)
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
                              className: `${un} font-mono tabular-nums`,
                              value: y,
                              onChange: (B) => N(B.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: hi, children: "Preferred slicer" }),
                      /* @__PURE__ */ b(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: un,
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
                      /* @__PURE__ */ u("span", { className: hi, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: un,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: k,
                          onChange: (B) => M(B.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  U ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: U }) : null,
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
                    /* @__PURE__ */ u(xe, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(xe, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const M3 = "" + new URL("nurb-lockup.svg", import.meta.url).href, S3 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, T3 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, C3 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, A3 = "" + new URL("favicon.svg", import.meta.url).href, P3 = "" + new URL("auth-plane.svg", import.meta.url).href, E3 = "" + new URL("ghost-bracket.svg", import.meta.url).href, D3 = "" + new URL("404-squiggle.svg", import.meta.url).href, nl = { lockup: M3, mark: S3, markOutline: T3, markSmall: C3, favicon: A3, authPlane: P3, ghostBracket: E3, squiggle: D3 }, il = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), pi = 240, dr = 148;
function Xt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Ap({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((v) => v > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((v) => v / s), c = [
    Xt(0, 0, 0),
    Xt(o, 0, 0),
    Xt(o, a, 0),
    Xt(0, a, 0),
    Xt(0, 0, l),
    Xt(o, 0, l),
    Xt(o, a, l),
    Xt(0, a, l)
  ], d = c.map((v) => v[0]), f = c.map((v) => v[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), g = Math.max(...f), w = Math.min((pi - 60) / (p - h), (dr - 40) / (g - m)), y = pi / 2 - (h + p) / 2 * w, N = dr / 2 - (m + g) / 2 * w, k = (v) => `${(c[v][0] * w + y).toFixed(1)},${(c[v][1] * w + N).toFixed(1)}`, M = `${k(4)} ${k(5)} ${k(6)} ${k(7)}`, T = `${k(3)} ${k(2)} ${k(6)} ${k(7)}`, P = `${k(1)} ${k(2)} ${k(6)} ${k(5)}`, C = pi / 2, S = Math.max(...c.map((v) => v[1])) * w + N + 6, R = (p - h) * w / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${pi} ${dr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ b("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: M }),
    /* @__PURE__ */ u("polygon", { points: T }),
    /* @__PURE__ */ u("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ b("svg", { viewBox: `0 0 ${pi} ${dr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: C, cy: S, rx: R, ry: R * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ b("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: M, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: T, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const R3 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', L3 = R3.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function mN({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: L3 }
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
const V3 = he.out, I3 = { duration: 0 }, F3 = typeof window > "u" ? j : Ge;
function O3({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = I(null), [r, s] = F({ status: "loading", instant: !1 }), o = I(t);
  o.current = t;
  const a = I(n);
  return a.current = n, F3(() => {
    const l = i.current, c = (m, g) => s((w) => w.status === m && w.instant === g ? w : { status: m, instant: g });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let d = !0;
    const f = l.complete && l.naturalWidth > 0, h = () => {
      d && (c("ready", f), o.current?.());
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
function $3({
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
  const f = be() === !0, { ref: h, status: p, instant: m } = O3({ src: e, onReady: l, onError: c }), g = p === "ready", w = f || m, y = w ? I3 : { duration: ee.arrive, ease: V3 };
  return /* @__PURE__ */ b(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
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
              w ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${s}px)`, scale: 1.06 }
            ),
            transition: y
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(K, { name: "image" }) }) : null
      ]
    }
  );
}
const $u = 3e4;
function z3(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return j(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + $u - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < $u : !1;
}
function gN({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = db(e.bbox), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = nh(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = z3(c, e.buildingSince), h = Fh(), p = sd(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                $3,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(Ap, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          no,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(B3, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(K, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ u("span", { className: "text-fail", role: "img", "aria-label": "Needs a fix before printing", children: /* @__PURE__ */ u(K, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(K, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "text-caption truncate text-muted normal-case", children: [s ? `${s} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ b("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          d ? /* @__PURE__ */ b("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (d ? "" : Ai(e.revision)) })
        ] })
      ]
    }
  );
}
function B3({ name: e, onDone: t }) {
  const [n, i] = F(e), r = I(!1), s = (o) => {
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
function xN({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Fh(), r = sd(), s = nh(e.builtAt), o = e.pictures.slice(0, 4);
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
          children: o.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(K, { name: "folder" }) }) : (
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
            ) : /* @__PURE__ */ u(Ap, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        no,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(K, { name: "folder" }) }),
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
function yN({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ b("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: il(nl.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "text-caption text-on-stage-muted", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(xe, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(xe, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function bN({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ b("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: il(nl.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function wN({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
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
function j3({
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
function vN({ children: e, className: t }) {
  return /* @__PURE__ */ u(j3, { className: $("items-center justify-center", t), children: e });
}
const zu = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, _3 = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function W3(e, t) {
  return _3.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function kN({ items: e, saved: t, onManage: n, plain: i }) {
  return /* @__PURE__ */ b("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((r) => {
      const s = !!t?.length && !W3(r, t);
      return /* @__PURE__ */ b("li", { className: i ? "flex items-start gap-2 px-4 py-[3px]" : "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        i ? null : /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: r.kind === "oring" ? { border: `2px solid ${zu.oring}` } : { backgroundColor: zu[r.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ b("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ u("span", { className: "text-[13px] leading-[18px] text-ink-soft", children: r.name }),
          r.note ? /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: r.note }) : null,
          s ? /* @__PURE__ */ u("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ b("span", { className: i ? "text-label shrink-0 text-ink" : "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
          "×",
          r.count
        ] })
      ] }, r.name);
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
function NN(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function MN({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function SN() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function U3({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: $("flex h-full items-center px-4", t), children: e });
}
function TN({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(U3, { className: n, children: /* @__PURE__ */ b("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function CN({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: $("flex h-full items-center gap-1 px-3", t), children: e });
}
const H3 = Tn(null);
function AN({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Ie(H3);
  return /* @__PURE__ */ b("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      tl,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ b("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ u(Wi, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function G3({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function q3({ rows: e }) {
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(G3, { children: "Set by the plan" }),
    /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-3.5 pb-3", children: e.map((t) => /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(K, { name: "lock" }) }),
      /* @__PURE__ */ u("span", { className: "text-label truncate font-normal text-muted", children: ie(t.name) }),
      /* @__PURE__ */ u("span", { className: "flex-1" }),
      /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: t.value })
    ] }, t.name)) })
  ] });
}
const K3 = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function PN({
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
  cardRef: p,
  handRef: m,
  folded: g = !1,
  onFold: w
}) {
  const y = !!a && !l, N = g && !t, k = i ? /* @__PURE__ */ b("div", { className: "flex h-10 items-center gap-2 border-b border-line-soft px-3.5", children: [
    /* @__PURE__ */ u("span", { className: "text-label flex-1 font-normal text-ink-soft", children: "Variant" }),
    i
  ] }) : null, M = /* @__PURE__ */ b(X, { children: [
    r?.length ? /* @__PURE__ */ u(q3, { rows: r }) : null,
    s
  ] });
  return /* @__PURE__ */ b(
    "aside",
    {
      "aria-label": "Part settings and printing",
      className: `pointer-events-none z-10 flex w-[244px] shrink-0 flex-col items-end gap-4 *:pointer-events-auto ${g || e ? "absolute inset-y-0 right-0" : ""}`,
      children: [
        a ? /* @__PURE__ */ u("section", { ref: m, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: a }) : null,
        /* @__PURE__ */ b(
          "section",
          {
            ref: p,
            "aria-label": "Part settings",
            hidden: e || y,
            className: e || y ? void 0 : $("panel flex min-h-0 flex-col overflow-hidden", N ? "max-w-full shrink-0" : "w-full"),
            children: [
              /* @__PURE__ */ b(
                "button",
                {
                  type: "button",
                  "aria-expanded": !g,
                  title: g ? "Show what can be changed on this part" : "Fold the settings away",
                  onClick: () => w?.(!g),
                  className: "chrome flex h-10 w-full shrink-0 items-center gap-2.5 px-3.5 text-left transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u("span", { className: $("text-label shrink-0 font-semibold", g ? "text-ink-soft" : "text-ink"), children: "Part settings" }),
                    g && n ? /* @__PURE__ */ u("span", { className: "text-label min-w-0 truncate font-normal text-muted", children: n }) : null,
                    /* @__PURE__ */ u(K, { name: g ? "chevron-down" : "chevron-up", className: "ml-auto text-ink-soft" })
                  ]
                }
              ),
              /* @__PURE__ */ u("div", { className: N ? void 0 : "flex min-h-0 scroll-pb-20 flex-col overflow-y-auto border-t border-line-soft", style: N ? void 0 : K3, children: o({ top: k, details: M }) })
            ]
          }
        ),
        /* @__PURE__ */ b("section", { ref: h, "aria-label": "Print", className: "panel mt-auto flex max-h-[70%] w-full shrink-0 flex-col overflow-hidden", children: [
          /* @__PURE__ */ b("div", { className: "min-h-0 overflow-y-auto", children: [
            g && c ? /* @__PURE__ */ b("div", { className: "flex h-[38px] items-center gap-2 border-b border-line-soft px-3.5", children: [
              /* @__PURE__ */ u(K, { name: "warning", className: "text-fail" }),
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
          /* @__PURE__ */ u("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: f })
        ] })
      ]
    }
  );
}
const X3 = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, Y3 = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function EN({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: s }) {
  const o = X3[n];
  return /* @__PURE__ */ b("div", { className: "flex flex-col border-t border-line-soft first:border-t-0", children: [
    /* @__PURE__ */ b(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-[34px] w-full items-center gap-2 px-3.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          o ? /* @__PURE__ */ u("span", { className: $("shrink-0", Y3[n]), children: /* @__PURE__ */ u(K, { name: o }) }) : null,
          /* @__PURE__ */ u("span", { className: "text-label font-normal text-ink-soft", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "text-label min-w-0 truncate font-normal text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: $("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(K, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: s })
  ] });
}
function DN({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const s = e - t;
  return s <= 0 ? null : /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: $(
        "flex w-full items-start gap-2 border-t border-line-soft px-3.5 py-[9px] text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: /* @__PURE__ */ b("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
        /* @__PURE__ */ b("span", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ b("span", { className: "text-label font-normal text-ink-soft", children: [
            s,
            " sharp ",
            s === 1 ? "edge" : "edges"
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
          s === 1 ? "This one had" : `These ${s} had`,
          " no room for it, so",
          " ",
          s === 1 ? "it prints" : "they print",
          " sharp.",
          n < s ? ` ${s - n} of them moved with the part afterwards, so the view can't mark ${s - n === 1 ? "it" : "them"}.` : null
        ] }) : null
      ] })
    }
  );
}
const Pp = he.out, qo = 3;
function Bu(e) {
  return typeof e == "boolean" ? e ? "on" : "off" : typeof e == "number" ? String(+e.toFixed(3)) : e;
}
function Q3({ from: e, to: t }) {
  const [n, i] = [Bu(e), Bu(t)];
  return n.length + i.length > 24 ? "Changed" : `${n} → ${i}`;
}
function RN({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i,
  changes: r = [],
  onUndo: s,
  onAsk: o
}) {
  const a = be();
  return /* @__PURE__ */ u(Be, { children: e ? /* @__PURE__ */ b(
    J.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: a ? 0 : ee.settle, ease: Pp },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(K, { name: "warning" }) }),
        /* @__PURE__ */ b("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: r.length ? "These values don’t build" : `${Ai(t)} did not build` }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null && n !== t ? /* @__PURE__ */ b("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            Ai(n).toLowerCase(),
            ", the last one that built."
          ] }) : null,
          r.length ? /* @__PURE__ */ b("dl", { className: "flex flex-col gap-0.5 py-1", children: [
            r.slice(0, qo).map((l) => /* @__PURE__ */ b("div", { className: "text-caption flex justify-between gap-2", children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-ink-soft", children: ie(l.name) }),
              /* @__PURE__ */ u("dd", { className: "shrink-0 text-ink", children: Q3(l) })
            ] }, l.name)),
            r.length > qo ? /* @__PURE__ */ b("div", { className: "text-caption text-ink-soft", children: [
              "and ",
              r.length - qo,
              " more"
            ] }) : null
          ] }) : null,
          r.length && s || o ? /* @__PURE__ */ b("div", { className: "flex flex-wrap gap-1.5 pt-1 pb-0.5", children: [
            r.length && s ? /* @__PURE__ */ u(xe, { variant: "ink", onClick: s, children: "Undo" }) : null,
            o ? /* @__PURE__ */ u(xe, { title: "Writes the request in the chat for you to send", onClick: o, children: "Ask for a fix" }) : null
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function LN({
  problems: e,
  highlight: t,
  onHighlight: n,
  onAsk: i
}) {
  const r = be(), s = t != null ? e[t]?.message : void 0;
  return /* @__PURE__ */ u(Be, { children: e.length > 0 ? /* @__PURE__ */ b(
    J.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : ee.settle, ease: Pp },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(K, { name: "warning" }) }),
        /* @__PURE__ */ b("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: "Fix before printing" }),
          /* @__PURE__ */ u("ul", { className: "-mx-1.5 flex flex-col", children: e.map((o, a) => (
            // Two regions can fail in the same words. One line says it, and both keep their marker.
            e.findIndex((l) => l.message === o.message) !== a ? null : /* @__PURE__ */ u("li", { children: /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": o.message === s,
                disabled: !n,
                onClick: () => n?.(o.message === s ? null : a),
                className: $(
                  "w-full rounded-sm px-1.5 py-[3px] text-left text-chat text-ink enabled:hover:bg-fail/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                  o.message === s && "bg-fail/8"
                ),
                children: o.message.charAt(0).toUpperCase() + o.message.slice(1)
              }
            ) }, `${o.rule}:${o.message}`)
          )) }),
          i ? /* @__PURE__ */ u("div", { className: "flex pt-1 pb-0.5", children: /* @__PURE__ */ u(xe, { title: "Writes the request in the chat for you to send", onClick: i, children: "Ask for a fix" }) }) : null
        ] })
      ]
    }
  ) : null });
}
function VN({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "text-label text-ink", children: e })
  ] });
}
const ju = he.out;
function IN({ open: e, expected: t, label: n = "Rebuilding" }) {
  return /* @__PURE__ */ u(Be, { children: e ? /* @__PURE__ */ u(Z3, { expected: t ?? null, label: n }, "building") : null });
}
function FN({ children: e, hint: t }) {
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
function Z3({ expected: e, label: t }) {
  const n = be(), [i] = F(() => performance.now()), [r, s] = F(0), [o, a] = F(!1);
  return j(() => {
    const l = setInterval(() => s((performance.now() - i) / 1e3), 100), c = requestAnimationFrame(() => a(!0));
    return () => {
      clearInterval(l), cancelAnimationFrame(c);
    };
  }, [i]), /* @__PURE__ */ b(
    J.div,
    {
      role: "status",
      initial: { opacity: 0, y: n ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: ee.settle, ease: ju, delay: 0.15 } },
      exit: { opacity: 0, y: n ? 0 : -6 },
      transition: { duration: ee.settle, ease: ju },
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
        /* @__PURE__ */ u("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: ii(r) }),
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
const J3 = 12;
function ON({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s] = F(() => performance.now()), [o, a] = F(0);
  j(() => {
    const c = setInterval(() => a((performance.now() - s) / 1e3), 100);
    return () => clearInterval(c);
  }, [s]);
  const l = !!n && !!i && n <= i;
  return /* @__PURE__ */ b("div", { className: "relative flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: il(nl.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ b("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ b("div", { className: "flex h-5 w-full items-center gap-3", children: [
        l ? /* @__PURE__ */ u("span", { role: "progressbar", "aria-label": e, "aria-valuemin": 0, "aria-valuemax": i, "aria-valuenow": n, className: "h-1 flex-1 overflow-hidden rounded-[2px] bg-panel-edge", children: /* @__PURE__ */ u("span", { className: "block h-full origin-left bg-accent transition-transform duration-200 motion-reduce:transition-none", style: { transform: `scaleX(${n / i})` } }) }) : /* @__PURE__ */ u("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
        /* @__PURE__ */ u("span", { className: `text-label font-normal text-muted tabular-nums ${l ? "min-w-11 text-right" : "flex-1 text-left"}`, children: l ? `${n} of ${i}` : ii(o) })
      ] }),
      /* @__PURE__ */ u("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: o >= J3 ? r : null })
    ] })
  ] });
}
const Ep = he.out, e4 = 3e3;
function $N({ on: e }) {
  const t = be();
  return /* @__PURE__ */ u(Be, { children: e ? /* @__PURE__ */ u(
    J.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : ee.settle, ease: Ep },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function zN({ who: e, doing: t, finished: n = !1, onStop: i }) {
  const r = be(), s = I(e), [o, a] = F(!1), [l, c] = F(!1);
  j(() => {
    const h = s.current;
    if (s.current = e, c(!1), e || !h || !n) return a(!1);
    a(!0);
    const p = setTimeout(() => a(!1), e4);
    return () => clearTimeout(p);
  }, [e]);
  const d = e ? "working" : o ? "finished" : null, f = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: r ? 0 : ee.settle, ease: Ep }
  };
  return /* @__PURE__ */ u("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ u(Be, { mode: "popLayout", initial: !1, children: d ? /* @__PURE__ */ u(
    J.div,
    {
      ...f,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: d === "working" ? /* @__PURE__ */ b(X, { children: [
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
        t ? /* @__PURE__ */ u("span", { className: "truncate text-muted max-sm:hidden", children: t }) : null,
        i ? /* @__PURE__ */ b(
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
      ] }) : /* @__PURE__ */ b(X, { children: [
        /* @__PURE__ */ u("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ u("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ u("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    d
  ) : null }) });
}
const t4 = he.out;
function BN({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = be() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ b(
    J.div,
    {
      ...o,
      transition: { duration: s ? 0 : ee.settle, ease: t4 },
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
          t || !n ? null : /* @__PURE__ */ u(xe, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(xe, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const _u = he.out;
function n4(e, t = 900) {
  const [n, i] = F({ direction: null, from: e, changeId: 0, flashing: !1 }), r = I(e), s = I(null);
  return j(() => {
    const o = r.current;
    Object.is(o, e) || (r.current = e, e - o !== 0 && (i((a) => ({
      direction: e > o ? "up" : "down",
      from: o,
      changeId: a.changeId + 1,
      flashing: !0
    })), s.current && clearTimeout(s.current), s.current = setTimeout(() => {
      s.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), j(() => () => s.current ? clearTimeout(s.current) : void 0, []), n;
}
function jN({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = n4(e, i), l = be(), c = t ? t(e) : String(e), [d, f] = F(c);
  j(() => {
    const m = setTimeout(() => f(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : ee.settle, ease: _u }, p = { duration: l ? 0 : ee.tick * 2, ease: _u };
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(Be, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          J.span,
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(Be, { initial: !1, children: o && s ? /* @__PURE__ */ u(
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
const i4 = he.out, Wu = [100, 93, 97, 88, 95, 91];
function r4(e, t) {
  return t > 1 && e === t - 1 ? 62 : Wu[(e * 7 + 3) % Wu.length];
}
function o4({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = F(!1), s = I(0);
  return j(() => {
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
function _N({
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
  const { showSkeleton: c } = o4({ loading: e, delay: s, minVisible: o }), d = be(), f = I(null), h = I(null), [p, m] = F(!1), g = r ?? n * i, w = { duration: d ? 0 : ee.settle, ease: i4 };
  return j(() => {
    const y = f.current;
    if (!y || typeof ResizeObserver > "u") return;
    const N = () => m(y.scrollHeight - y.clientHeight > 1);
    N();
    const k = new ResizeObserver(N);
    return k.observe(y), h.current && k.observe(h.current), () => k.disconnect();
  }, []), /* @__PURE__ */ b(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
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
            transition: w,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ u(Be, { initial: !1, children: c ? /* @__PURE__ */ u(
          J.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: w,
            children: Array.from({ length: n }, (y, N) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${r4(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Uu = he.out, Hu = 0.35, s4 = 2200;
function WN({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = be(), l = ut(), [c, d] = F(0), f = e === null;
  j(() => {
    if (!f || a) return;
    const k = performance.now();
    let M = requestAnimationFrame(function T() {
      const P = Hu * (1 - Math.exp(-(performance.now() - k) / s4));
      d((C) => Math.max(C, P)), Hu - P > 2e-3 && (M = requestAnimationFrame(T));
    });
    return () => cancelAnimationFrame(M);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? c : 0, h), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), w = !f && m >= 1, y = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, N = { duration: a ? 0 : ee.settle, ease: Uu };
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
            transition: N,
            children: r
          }
        ),
        /* @__PURE__ */ b(
          J.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: N,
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
        ...y,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (k, M) => /* @__PURE__ */ u(
          J.span,
          {
            "data-lit": M < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: M < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : ee.tick, ease: Uu }
          },
          M
        )) }) : /* @__PURE__ */ u(
          J.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: N
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: w ? s : f ? r : "" })
  ] });
}
const Ko = he.out, Gu = { duration: 0 }, qu = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function a4({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = F(t), o = e ?? r, a = I(n);
  a.current = n;
  const l = I(i);
  l.current = i;
  const c = ve((m) => {
    s(m), a.current?.(m);
  }, []), d = ve(() => c("folded"), [c]), f = ve(() => c("open"), [c]), h = ve(() => c(o === "open" ? "folded" : "open"), [c, o]), p = ve(() => {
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
    dismiss: p
  };
}
function UN({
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
  const h = be() === !0, p = ut(), m = `${p}-body`, g = `${p}-title`, { state: w, open: y, dismissed: N, toggle: k, fold: M, dismiss: T } = a4({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), C = { duration: h ? 0 : ee.settle, ease: Ko };
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(
      J.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: N ? 0 : "auto", opacity: N ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ b(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: $("rounded-[12px] border", qu[r].surface, f),
            children: [
              /* @__PURE__ */ b("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex shrink-0", qu[r].mark), children: /* @__PURE__ */ u(K, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ b(
                  "button",
                  {
                    type: "button",
                    onClick: k,
                    onKeyDown: (S) => {
                      S.key !== "Escape" || !y || (S.stopPropagation(), M());
                    },
                    "aria-expanded": y,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        J.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: y ? 180 : 0 },
                          transition: h ? Gu : { duration: ee.tick, ease: Ko },
                          children: /* @__PURE__ */ u(K, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ u(Wi, { icon: "xmark", label: d, onClick: T }) : null
              ] }),
              P ? /* @__PURE__ */ u(
                J.div,
                {
                  id: m,
                  inert: !y,
                  initial: !1,
                  animate: { height: y ? "auto" : 0, opacity: y ? 1 : 0 },
                  transition: h ? Gu : { height: C, opacity: { duration: ee.tick, ease: Ko, delay: y ? 0.05 : 0 } },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: w === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const l4 = he.out, Dp = { duration: 0 }, c4 = { duration: ee.coast, ease: "linear", repeat: 1 / 0 };
function HN({ linger: e = 2e3 } = {}) {
  const [t, n] = F(null), i = I(0), r = I(null), s = ve(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = ve(
    (f) => {
      s(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [s]
  ), a = ve((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = ve(() => {
    s(), n(null);
  }, [s]), c = ve(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), d = ve(
    (f) => {
      s(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [s]
  );
  return j(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: d, dismiss: l };
}
function GN({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = be() === !0, s = u4(e, r ? 0 : ee.settle * 1e3), o = !e && s !== null, [a, l] = F(""), c = I(/* @__PURE__ */ new Set()), d = s?.tone ?? "working";
  return j(() => {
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
        transition: r ? Dp : { duration: ee.settle, ease: l4 },
        style: { transformOrigin: "50% 0%" },
        className: $(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          d === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(d4, { tone: d, reduced: r }),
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
          t && d !== "working" ? /* @__PURE__ */ u(Wi, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function u4(e, t) {
  const [n, i] = F(e);
  return e && e !== n && i(e), j(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function d4({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(K, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(K, { name: "warning" }) }) : /* @__PURE__ */ u(
    J.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Dp : c4,
      children: /* @__PURE__ */ u(K, { name: "loader" })
    }
  );
}
const f4 = he.out, Ku = { duration: 0 }, h4 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function qN({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = h4,
  className: r
}) {
  const s = be() === !0, [o, a] = F(0);
  j(() => {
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
        /* @__PURE__ */ u(Be, { initial: !1, children: e > 0 ? /* @__PURE__ */ b(
          J.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: Ku } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? Ku : { duration: ee.settle, ease: f4 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(K, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const Rp = he.out, jn = { duration: 0 };
function p4({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function m4({ reduced: e }) {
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
      transition: { duration: e ? 0 : ee.settle, ease: Rp }
    }
  ) });
}
function g4() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function x4({ reduced: e }) {
  return /* @__PURE__ */ b(
    J.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? jn : { duration: ee.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const y4 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function KN({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = p4({ steps: e, current: t, failed: n }), l = be() === !0, [c, d] = F("");
  j(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : ee.settle, ease: Rp };
  return /* @__PURE__ */ b("div", { className: $("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((h) => /* @__PURE__ */ b(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(Be, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: jn },
              transition: f,
              children: /* @__PURE__ */ u(m4, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: jn },
              transition: f,
              children: /* @__PURE__ */ u(g4, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: jn },
              transition: f,
              children: /* @__PURE__ */ u(x4, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: jn },
              transition: jn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: $("text-caption min-w-0 flex-1 truncate transition-colors", y4[h.status]), children: h.label }),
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
const b4 = he.out, Lp = /-?\d*\.?\d+/g, w4 = "12", v4 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function k4(e) {
  const t = e.match(Lp);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function N4(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(Lp, w4);
    return { key: s, d: l, visible: !k4(l) };
  });
}
function XN({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = v4[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Ve(() => N4(o, a), [o, a]), d = be() ? { duration: 0 } : { duration: ee.settle, ease: b4 };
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
const Vp = he.out;
function M4({ value: e }) {
  const t = be() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(Be, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    J.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : ee.tick, ease: Vp },
      children: e
    },
    e
  ) }) });
}
function YN({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = F(0), s = I(!1), o = e.length;
  j(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, kn("scan"));
  }, [o]);
  const a = za(!0), l = e[0];
  if (!l) return null;
  const c = i + o, d = Math.min(i + 1, c), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ b("div", { className: $("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ b("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ b("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(M4, { value: d }),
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
    /* @__PURE__ */ u(J.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(Be, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ b(
      J.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: ee.settle, ease: Vp },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(xe, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const S4 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function T4(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Xu(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(S4);
  if (!n) return t;
  for (const i of T4(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function C4(e, t) {
  const n = Xu(e), i = Xu(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function A4(e, t) {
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
function P4(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Yu = 12;
function QN({ input: e, className: t }) {
  const [n, i] = F(null), [r, s] = F(!1), o = za(n !== null), a = P4(e), l = a?.before !== void 0 ? C4(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = A4(a.before ?? "", a.after), f = r ? d : d.slice(0, Yu);
  return /* @__PURE__ */ b("div", { className: $("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((p) => p === h ? null : h),
        className: $(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(J.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: o.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, p) => /* @__PURE__ */ b(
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
        p
      )),
      !r && d.length > Yu ? /* @__PURE__ */ u(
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
const Ip = he.out;
function ZN({ active: e, label: t = "Drop the photo here" }) {
  const n = be() === !0;
  return /* @__PURE__ */ u(Be, { initial: !1, children: e ? /* @__PURE__ */ u(
    J.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : ee.tick, ease: Ip },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function JN({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = F(0), o = be() === !0;
  return j(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: $("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(Be, { initial: !1, children: /* @__PURE__ */ u(
    J.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : ee.settle, ease: Ip },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function eM(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Yv as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  hN as AddPrinterDialog,
  YN as ApprovalCard,
  Z4 as AssistantMarkdown,
  $3 as BlurUpImage,
  Q4 as BuildCard,
  RN as BuildFailedBanner,
  xe as Button,
  AN as ChatPanel,
  UN as CollapsibleBanner,
  H5 as ConfirmDialog,
  JN as CyclingPlaceholder,
  nN as DesignsCard,
  ZN as DropHint,
  QN as EditChips,
  pN as EditPrinterDialog,
  bN as EmptyProject,
  yN as EmptyShelf,
  dN as ExportMenu,
  Sp as Floating,
  MN as FloatingHeader,
  H3 as FoldChatContext,
  kN as HardwareList,
  U3 as HeaderCell,
  SN as HeaderDivider,
  CN as HeaderIcons,
  TN as HeaderStack,
  W5 as HoldToConfirm,
  K as Icon,
  Wi as IconButton,
  XN as IconMorph,
  Ap as IsoBox,
  GN as LiveActivity,
  S5 as LoadingButton,
  mN as Lockup,
  eN as MeasurementCard,
  no as Menu,
  qN as NewItemsPill,
  tl as PanelStrip,
  PN as ParamRail,
  cN as ParamsPanel,
  gN as PartCard,
  uN as PartSize,
  fN as PrinterMenu,
  LN as ProblemsBanner,
  WN as ProgressBar,
  xN as ProjectCard,
  EN as RailDisclosure,
  Es as SegmentedControl,
  DN as SharpEdges,
  rN as SizeCard,
  h3 as SizeRow,
  _N as SkeletonSwap,
  J4 as SpecCard,
  wN as Stage,
  IN as StageBuilding,
  j3 as StageColumn,
  vN as StageEmpty,
  VN as StageNotice,
  FN as StageSize,
  ON as StageWaiting,
  zN as StageWorking,
  KN as TaskSteps,
  oh as ToolStepCard,
  bb as ToolStepGroup,
  BN as UpdateCard,
  jN as ValueFlash,
  aN as VariantPicker,
  sN as ViewerIsland,
  $N as WorkingFrame,
  Li as adjustable,
  iN as askedSizes,
  Us as bedLine,
  nl as brand,
  A4 as changedLines,
  t2 as changedSize,
  th as clock,
  mp as countName,
  kn as cue,
  lN as currentVariant,
  pp as decimals,
  C4 as diffDefaults,
  e2 as dimensionSource,
  Q5 as dirtyValues,
  ee as duration,
  he as ease,
  ii as elapsedLabel,
  db as formatBbox,
  Y4 as initials,
  Nn as isDark,
  Xu as keywordDefaults,
  l2 as motionUnit,
  yp as paramWords,
  eM as photoDescription,
  oN as plug,
  K5 as rangeFor,
  _4 as readSoundPrefs,
  Em as readThemeChoice,
  nh as relativeTime,
  Ai as rev,
  W4 as setSoundEnabled,
  U4 as setSoundVolume,
  H4 as setThemeChoice,
  tN as settledDesigns,
  q5 as sliderRange,
  P4 as sourceEdit,
  e3 as splitParams,
  X4 as stackLabel,
  G4 as startTheme,
  Br as tidy,
  NN as totalHardware,
  X5 as typedNumber,
  N5 as useAsyncAction,
  za as useAutoHeight,
  O3 as useBlurUpImage,
  a4 as useCollapsibleBanner,
  Fh as useContextMenu,
  q4 as useCopyToClipboard,
  _5 as useHoldToConfirm,
  sd as useIsDark,
  HN as useLiveActivity,
  o4 as useSkeletonSwap,
  p4 as useTaskSteps,
  n4 as useValueFlash,
  ie as words
};
