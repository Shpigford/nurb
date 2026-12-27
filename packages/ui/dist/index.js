import * as Xr from "react";
import { useSyncExternalStore as mm, useState as F, useRef as I, useEffect as O, useCallback as xe, createContext as bn, useLayoutEffect as qe, useId as at, useContext as Me, useInsertionEffect as Gs, useMemo as pt, Children as gm, isValidElement as ym, Fragment as qs, createElement as xm, forwardRef as Ks, Component as bm, useImperativeHandle as kd } from "react";
import { jsx as h, jsxs as k, Fragment as K } from "react/jsx-runtime";
import q from "clsx";
import wm from "react-markdown";
import { MathUtils as un, Mesh as he, Ray as vm, Matrix4 as pn, Vector3 as R, Group as me, MeshStandardMaterial as Md, MeshBasicMaterial as Le, GreaterDepth as km, DoubleSide as wn, IncrementWrapStencilOp as ho, BackSide as Mm, AlwaysStencilFunc as Tm, DecrementWrapStencilOp as po, FrontSide as Sm, Color as wt, LineBasicMaterial as Nt, BufferAttribute as Rt, PlaneGeometry as Oi, SphereGeometry as Bi, BufferGeometry as vn, LineSegments as ki, EdgesGeometry as Ys, Box3 as st, Quaternion as Pr, Frustum as Am, SRGBColorSpace as Td, BoxGeometry as Sd, Vector2 as dt, Triangle as Ad, Euler as Qo, RingGeometry as Cm, CylinderGeometry as Nm, LatheGeometry as Pm, CanvasTexture as Em, WebGLRenderTarget as Dm, Scene as Zo, OrthographicCamera as Lm, ShaderMaterial as Cd, DirectionalLight as Rm, ShadowMaterial as Vm, NeutralToneMapping as Im, PCFShadowMap as Fm, PMREMGenerator as Om, WebGLRenderer as Bm, Plane as Nd, ReplaceStencilOp as mo, NotEqualStencilFunc as zm, PerspectiveCamera as $m, Raycaster as jm, Box2 as Wm, Sphere as _m } from "three";
import { LineMaterial as Ht } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as ft } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as mn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as Um } from "three/addons/controls/OrbitControls.js";
import { createPortal as Pd } from "react-dom";
import { GLTFLoader as Sl } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as Hm } from "three/addons/environments/RoomEnvironment.js";
const Ed = {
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
function Gm(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Ed, e);
}
const Xs = 0.05, qm = 0.05, Km = 1e-3, Ym = 4;
function Xm(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Xs);
}
function Qm(e, t, n, i) {
  const r = n.attack + n.decay + Xs, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let d = 0; d < s; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function Zm(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function Jm(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Xs));
}
function eg(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Km) / Math.log(e.feedback)));
}
let go = null;
function tg(e) {
  if (go)
    return go;
  const t = e.createGain();
  t.gain.value = Ym;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), go = t, t;
}
function Al(e, t, n) {
  const i = e.currentTime, r = tg(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? Zm(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Xm(e, s, l, c) : Qm(e, s, l, c);
  }
  const a = (Jm(t) + eg(t.shimmer) + qm) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let er = null, Jo = !0, es = 1;
function Dd(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function ng(e) {
  typeof e == "boolean" && (Jo = e);
}
function ig(e) {
  es = Dd(e, es);
}
function rg() {
  if (er)
    return er;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    er = new e();
  } catch {
    return null;
  }
  return er;
}
function og(e = "chime", t) {
  if (!Jo || !Gm(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = es * Dd(t?.volume, 1);
  if (n === 0)
    return;
  const i = rg();
  if (!i)
    return;
  const r = Ed[e];
  if (i.state === "running")
    Al(i, r, n);
  else
    try {
      i.resume().then(() => {
        Jo && i.state === "running" && Al(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Wn = "nurb-sound-enabled", Qs = "nurb-sound-volume", Cl = "nurb-completion-sound", Zs = 0.6;
function an(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Er(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Js(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Zs;
}
function l6() {
  const e = an(Cl);
  e !== null && (e === "off" && an(Wn) === null && Er(Wn, "off"), Er(Cl, null));
  const t = an(Wn) !== "off", n = an(Qs), i = n === null ? Zs : Js(Number(n));
  return ea(t, i), { enabled: t, volume: i };
}
function c6(e) {
  Er(Wn, e ? null : "off"), ea(e, sg());
}
function u6(e) {
  const t = Js(e);
  Er(Qs, String(t)), ea(an(Wn) !== "off", t);
}
function sg() {
  const e = an(Qs);
  return e === null ? Zs : Js(Number(e));
}
function ea(e, t) {
  try {
    ng(e), ig(t);
  } catch {
  }
}
function Gn(e, t) {
  if (!(typeof window > "u") && an(Wn) !== "off")
    try {
      og(e, t);
    } catch {
    }
}
const ts = "nurb-theme", Ld = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function ag() {
  let e = null;
  try {
    e = localStorage.getItem(ts);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function ns() {
  const e = ag(), t = e === "dark" || e === "system" && !!Ld?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function d6(e) {
  try {
    e === "system" ? localStorage.removeItem(ts) : localStorage.setItem(ts, e);
  } catch {
  }
  ns();
}
function f6() {
  ns(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), Ld?.addEventListener("change", ns);
}
const gn = () => document.documentElement.dataset.theme === "dark", lg = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Rd = () => mm(lg, gn, () => !1), Z = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, se = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function h6({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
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
        else if (!cg(l)) throw new Error("clipboard unavailable");
        Gn("success"), t?.(l), o("copied");
      } catch (c) {
        Gn("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function cg(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const ug = {
  section: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ h("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ h("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no circle with a line in it at 12px, so this is its circle with one.
  "not-checked": /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "5.25" }),
    /* @__PURE__ */ h("line", { x1: "3.75", y1: "6", x2: "8.25", y2: "6" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ h("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ h("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ h("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ h("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ h("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ h("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  "chevron-right": /* @__PURE__ */ h("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ h("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ h("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ h("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ h("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ h("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ h("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ h("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ h("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ h("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ h("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ h("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ h("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ h("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ h("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ h("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ h("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ h("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ h("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ h("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ h("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ h("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ h("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ h("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ h("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ h("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ k(K, { children: [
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
  loader: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ h("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ h("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ h("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ h("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ h("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ h("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ h("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ h("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ h("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ h("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ h("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ h("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ k(K, { children: [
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
  user: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ h("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ h("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ h("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ h("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ h("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ h("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ h("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ h("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ h("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function J({ name: e, className: t, ...n }) {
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
      children: ug[e]
    }
  );
}
const ta = bn({});
function zi(e) {
  const t = I(null);
  return t.current === null && (t.current = e()), t.current;
}
const dg = typeof window < "u", Mi = dg ? qe : O, $i = /* @__PURE__ */ bn(null);
function na(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function yn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const mt = (e, t, n) => n > t ? t : n < e ? e : n;
function is(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let kn = () => {
}, nt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (kn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(is(t, n));
}, nt = (e, t, n) => {
  if (!e)
    throw new Error(is(t, n));
});
const Pt = {}, ia = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), ra = (e) => typeof e == "object" && e !== null, oa = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Vd(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const ht = /* @__NO_SIDE_EFFECTS__ */ (e) => e, ji = (...e) => e.reduce((t, n) => (i) => n(t(i))), qn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Dr {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return na(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    yn(this.subscriptions, t);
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
const Xe = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, et = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Id = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Nl = /* @__PURE__ */ new Set();
function Qr(e, t, n) {
  e || Nl.has(t) || (console.warn(is(t, n)), Nl.add(t));
}
const fg = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Fd = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, hg = 1e-7, pg = 12;
function mg(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = Fd(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > hg && ++a < pg);
  return o;
}
// @__NO_SIDE_EFFECTS__
function Wi(e, t, n, i) {
  if (e === t && n === i)
    return ht;
  const r = (s) => mg(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : Fd(r(s), t, i);
}
const Od = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, sa = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Bd = /* @__PURE__ */ Wi(0.33, 1.53, 0.69, 0.99), aa = /* @__PURE__ */ sa(Bd), zd = /* @__PURE__ */ Od(aa), $d = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * aa(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), la = (e) => 1 - Math.sin(Math.acos(e)), jd = /* @__PURE__ */ sa(la), Wd = /* @__PURE__ */ Od(la), gg = /* @__PURE__ */ Wi(0.42, 0, 1, 1), yg = /* @__PURE__ */ Wi(0, 0, 0.58, 1), _d = /* @__PURE__ */ Wi(0.42, 0, 0.58, 1), Ud = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Hd(e, t) {
  return /* @__PURE__ */ Ud(e) ? e[fg(0, e.length, t)] : e;
}
const Gd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Pl = {
  linear: ht,
  easeIn: gg,
  easeInOut: _d,
  easeOut: yg,
  circIn: la,
  circInOut: Wd,
  circOut: jd,
  backIn: aa,
  backInOut: zd,
  backOut: Bd,
  anticipate: $d
}, xg = (e) => typeof e == "string", El = (e) => {
  if (/* @__PURE__ */ Gd(e)) {
    nt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Wi(t, n, i, r);
  } else if (xg(e))
    return nt(Pl[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Pl[e];
  return e;
}, tr = [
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
function bg(e) {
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
const wg = 40;
function qd(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = tr.reduce((w, M) => (w[M] = bg(s), w), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: f, render: m, postRender: p } = o, g = () => {
    const w = Pt.useManualTiming, M = w ? r.timestamp : performance.now();
    n = !1, w || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(M - r.timestamp, wg), 1)), r.timestamp = M, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), f.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, x = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: tr.reduce((w, M) => {
    const A = o[M];
    return w[M] = (D, N = !1, P = !1) => (n || x(), A.schedule(D, N, P)), w;
  }, {}), cancel: (w) => {
    for (let M = 0; M < tr.length; M++)
      o[tr[M]].cancel(w);
  }, state: r, steps: o };
}
const { schedule: ie, cancel: Et, state: ve, steps: yo } = /* @__PURE__ */ qd(typeof requestAnimationFrame < "u" ? requestAnimationFrame : ht, !0);
let gr;
function vg() {
  gr = void 0;
}
const $e = {
  now: () => (gr === void 0 && $e.set(ve.isProcessing || Pt.useManualTiming ? ve.timestamp : performance.now()), gr),
  set: (e) => {
    gr = e, queueMicrotask(vg);
  }
}, _n = (e) => Math.round(e * 1e5) / 1e5, Kd = (e) => (t) => typeof t == "string" && t.startsWith(e), Yd = /* @__PURE__ */ Kd("--"), kg = /* @__PURE__ */ Kd("var(--"), ca = (e) => kg(e) ? Mg.test(e.split("/*")[0].trim()) : !1, Mg = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Dl(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Xn = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Ti = {
  ...Xn,
  transform: (e) => mt(0, 1, e)
}, nr = {
  ...Xn,
  default: 1
}, ua = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Tg(e) {
  return e == null;
}
const Sg = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, da = (e, t) => (n) => !!(typeof n == "string" && Sg.test(n) && n.startsWith(e) || t && !Tg(n) && Object.prototype.hasOwnProperty.call(n, t)), Xd = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(ua);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Ag = (e) => mt(0, 255, e), xo = {
  ...Xn,
  transform: (e) => Math.round(Ag(e))
}, ln = {
  test: /* @__PURE__ */ da("rgb", "red"),
  parse: /* @__PURE__ */ Xd("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + xo.transform(e) + ", " + xo.transform(t) + ", " + xo.transform(n) + ", " + _n(Ti.transform(i)) + ")"
};
function Cg(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const rs = {
  test: /* @__PURE__ */ da("#"),
  parse: Cg,
  transform: ln.transform
}, _i = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), St = /* @__PURE__ */ _i("deg"), xt = /* @__PURE__ */ _i("%"), z = /* @__PURE__ */ _i("px"), Ng = /* @__PURE__ */ _i("vh"), Pg = /* @__PURE__ */ _i("vw"), Ll = {
  ...xt,
  parse: (e) => xt.parse(e) / 100,
  transform: (e) => xt.transform(e * 100)
}, On = {
  test: /* @__PURE__ */ da("hsl", "hue"),
  parse: /* @__PURE__ */ Xd("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + xt.transform(_n(t)) + ", " + xt.transform(_n(n)) + ", " + _n(Ti.transform(i)) + ")"
}, ke = {
  test: (e) => ln.test(e) || rs.test(e) || On.test(e),
  parse: (e) => ln.test(e) ? ln.parse(e) : On.test(e) ? On.parse(e) : rs.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? ln.transform(e) : On.transform(e),
  getAnimatableNone: (e) => {
    const t = ke.parse(e);
    return t.alpha = 0, ke.transform(t);
  }
}, Eg = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Qd = /* @__PURE__ */ new RegExp(ua.source), Zd = /* @__PURE__ */ new RegExp(Eg.source, "i");
function Dg(e) {
  return isNaN(e) && typeof e == "string" && (Qd.test(e) || Zd.test(e));
}
const Jd = "number", ef = "color", Lg = "var", Rg = "var(", Rl = "${}", Vg = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Ig(e) {
  const t = e.toString();
  return Qd.test(t) || Zd.test(t);
}
function Si(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(Vg, (l) => (ke.test(l) ? (i.color.push(s), r.push(ef), n.push(ke.parse(l))) : l.startsWith(Rg) ? (i.var.push(s), r.push(Lg), n.push(l)) : (i.number.push(s), r.push(Jd), n.push(parseFloat(l))), ++s, Rl)).split(Rl);
  return { values: n, split: a, indexes: i, types: r };
}
function Fg(e) {
  return Si(e).values;
}
function tf({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === Jd ? r += _n(i[s]) : o === ef ? r += ke.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function Og(e) {
  return tf(Si(e));
}
const Bg = (e) => typeof e == "number" ? 0 : ke.test(e) ? ke.getAnimatableNone(e) : e, zg = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Bg(e);
function $g(e) {
  const t = Si(e);
  return tf(t)(t.values.map((i, r) => zg(i, t.split[r])));
}
const tt = {
  test: Dg,
  parse: Fg,
  createTransformer: Og,
  getAnimatableNone: $g
};
function bo(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function jg({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = bo(l, a, e + 1 / 3), s = bo(l, a, e), o = bo(l, a, e - 1 / 3);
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
const re = (e, t, n) => e + (t - e) * n, wo = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Wg = [rs, ln, On], _g = (e) => Wg.find((t) => t.test(e));
function Vl(e) {
  const t = _g(e);
  if (!t)
    return kn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === On && (n = jg(n)), n;
}
const Il = (e, t) => {
  const n = Vl(e), i = Vl(t);
  if (!n || !i)
    return Lr(e, t);
  const r = { ...n };
  return (s) => (r.red = wo(n.red, i.red, s), r.green = wo(n.green, i.green, s), r.blue = wo(n.blue, i.blue, s), r.alpha = re(n.alpha, i.alpha, s), ln.transform(r));
}, os = /* @__PURE__ */ new Set(["none", "hidden"]);
function Ug(e, t) {
  return os.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Hg(e, t) {
  return (n) => re(e, t, n);
}
function fa(e) {
  return typeof e == "number" ? Hg : typeof e == "string" ? ca(e) ? Lr : ke.test(e) ? Il : Kg : Array.isArray(e) ? nf : typeof e == "object" ? ke.test(e) ? Il : Gg : Lr;
}
function nf(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => fa(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function Gg(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = fa(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function qg(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const Kg = (e, t) => {
  const n = tt.createTransformer(t), i = Si(e), r = Si(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? os.has(e) && !r.values.length || os.has(t) && !i.values.length ? Ug(e, t) : ji(nf(qg(i, r), r.values), n) : (kn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Lr(e, t));
}, Fl = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Yg(e, t) {
  const n = Fl.exec(e);
  if (!n)
    return;
  const i = Fl.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => _n(re(s, o, a)) + r;
}
function ha(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return re(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Yg(e, t);
    if (r)
      return r;
  }
  return fa(e)(e, t);
}
const Xg = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ie.update(t, n),
    stop: () => Et(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ve.isProcessing ? ve.timestamp : $e.now()
  };
}, rf = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, pa = 2e4;
function ma(e, t = 50, n = pa, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function of(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(ma(i), pa);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ et(r)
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
function ss(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Qg = 12;
function Zg(e, t, n) {
  let i = n;
  for (let r = 1; r < Qg; r++)
    i = i - e(i) / t(i);
  return i;
}
const vo = 1e-3;
function Jg({ duration: e = fe.duration, bounce: t = fe.bounce, velocity: n = fe.velocity, mass: i = fe.mass }) {
  let r, s;
  kn(e <= /* @__PURE__ */ Xe(fe.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = mt(fe.minDamping, fe.maxDamping, o), e = mt(fe.minDuration, fe.maxDuration, /* @__PURE__ */ et(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, f = u - n, m = ss(c, o), p = Math.exp(-d);
    return vo - f / m * p;
  }, s = (c) => {
    const d = c * o * e, f = d * n + n, m = o * o * c * c * e, p = Math.exp(-d), g = ss(c * c, o);
    return (-r(c) + vo > 0 ? -1 : 1) * ((f - m) * p) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -vo + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = Zg(r, s, a);
  if (e = /* @__PURE__ */ Xe(e), isNaN(l))
    return {
      stiffness: fe.stiffness,
      damping: fe.damping,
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
const sf = ["duration", "bounce"], af = ["stiffness", "damping", "mass"];
function Rr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function e0(e) {
  let t = {
    velocity: fe.velocity,
    stiffness: fe.stiffness,
    damping: fe.damping,
    mass: fe.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Rr(e, af) && Rr(e, sf))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * mt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: fe.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = Jg({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: fe.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Ai(e = fe.visualDuration, t = fe.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = e0({
    ...n,
    velocity: -/* @__PURE__ */ et(n.velocity || 0)
  }), f = a / (2 * Math.sqrt(o * l)), m = /* @__PURE__ */ et(Math.sqrt(o / l)), p = f * m, g = {
    target: r,
    delta: r - i,
    velocity: u || 0,
    restSpeed: 0,
    restDelta: 0
  }, x = () => {
    const N = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (N ? fe.restSpeed.granular : fe.restSpeed.default), g.restDelta = n.restDelta || (N ? fe.restDelta.granular : fe.restDelta.default);
  };
  x();
  let b, v, w;
  if (f < 1) {
    const N = ss(m, f), P = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    w = () => {
      P.A = (g.velocity + p * g.delta) / N, P.sinC = p * P.A + g.delta * N, P.cosC = p * g.delta - P.A * N;
    };
    const S = (T) => {
      T !== P.t && (P.t = T, P.env = Math.exp(-p * T), P.sin = Math.sin(N * T), P.cos = Math.cos(N * T));
    };
    b = (T) => (S(T), g.target - P.env * (P.A * P.sin + g.delta * P.cos)), v = (T) => (S(T), P.env * (P.sinC * P.sin + P.cosC * P.cos));
  } else if (f === 1) {
    b = (P) => g.target - Math.exp(-m * P) * (g.delta + (g.velocity + m * g.delta) * P);
    const N = { C: 0 };
    w = () => {
      N.C = g.velocity + m * g.delta;
    }, v = (P) => Math.exp(-m * P) * (m * N.C * P - g.velocity);
  } else {
    const N = m * Math.sqrt(f * f - 1);
    b = (S) => {
      const T = Math.exp(-p * S), V = Math.min(N * S, 300);
      return g.target - T * ((g.velocity + p * g.delta) * Math.sinh(V) + N * g.delta * Math.cosh(V)) / N;
    };
    const P = { P: 0, sinh: 0, cosh: 0 };
    w = () => {
      P.P = (g.velocity + p * g.delta) / N, P.sinh = p * P.P - g.delta * N, P.cosh = p * g.delta - P.P * N;
    }, v = (S) => {
      const T = Math.exp(-p * S), V = Math.min(N * S, 300);
      return T * (P.sinh * Math.sinh(V) + P.cosh * Math.cosh(V));
    };
  }
  w();
  const M = !Rr(n, af) && Rr(n, sf), A = d && c || null, D = {
    calculatedDuration: A,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (N, P) => {
      g.target = N[N.length - 1], g.delta = g.target - N[0], g.velocity = M ? 0 : -/* @__PURE__ */ et(P), n.restSpeed && n.restDelta || x(), D.calculatedDuration = A, s.done = !1, w();
    },
    velocity: (N) => /* @__PURE__ */ Xe(v(N)),
    next: (N) => {
      const P = b(N);
      if (d)
        s.done = N >= c;
      else {
        const S = /* @__PURE__ */ Xe(v(N));
        s.done = Math.abs(S) <= g.restSpeed && Math.abs(g.target - P) <= g.restDelta;
      }
      return s.value = s.done ? g.target : P, s;
    },
    toString: () => {
      const N = Math.min(ma(D), pa), P = rf((S) => D.next(N * S).value, N, 30);
      return N + "ms " + P;
    },
    toTransition: () => {
    }
  };
  return D;
}
Ai.applyToOptions = (e) => {
  const t = of(e, 100, Ai);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Xe(t.duration), e.type = "keyframes", e;
};
function as({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
  const d = e[0], f = {
    done: !1,
    value: d
  }, m = (N) => N < a || N > l, p = (N) => a === void 0 ? l : l === void 0 || Math.abs(a - N) < Math.abs(l - N) ? a : l;
  let g = n * t;
  const x = d + g, b = o === void 0 ? x : o(x);
  b !== x && (g = b - d);
  const v = (N) => -g * Math.exp(-N / i), w = (N) => {
    const P = v(N);
    f.done = Math.abs(P) <= c, f.value = f.done ? b : b + P;
  };
  let M, A;
  const D = (N) => {
    m(f.value) && (M = N, A = Ai({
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
  return D(0), {
    calculatedDuration: null,
    next: (N) => {
      let P = !1;
      return !A && M === void 0 && (P = !0, w(N), D(N)), M !== void 0 && N >= M ? A.next(N - M) : (!P && w(N), f);
    }
  };
}
function t0(e, t, n) {
  const i = [], r = n || Pt.mix || ha, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || ht : t;
      a = ji(l, a);
    }
    i.push(a);
  }
  return i;
}
function lf(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (nt(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = t0(t, i, r), l = a.length, c = (u) => {
    if (o && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const f = /* @__PURE__ */ qn(e[d], e[d + 1], u);
    return a[d](f);
  };
  return n ? (u) => c(mt(e[0], e[s - 1], u)) : c;
}
function cf(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ qn(0, t, i);
    e.push(re(n, 1, r));
  }
}
function uf(e) {
  const t = [0];
  return cf(t, e.length - 1), t;
}
function n0(e, t) {
  return e.map((n) => n * t);
}
function i0(e, t) {
  return e.map(() => t || _d).splice(0, e.length - 1);
}
function Bn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Ud(i) ? i.map(El) : El(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (Pt.mix || ha)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? mt(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = n0(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : uf(t),
    e
  ), a = lf(o, t, {
    ease: Array.isArray(r) ? r : i0(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const r0 = 5;
function o0(e, t, n) {
  const i = Math.max(t - r0, 0);
  return /* @__PURE__ */ Id(n - e(i), t - i);
}
function s0(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : o0((i) => e.next(i).value, t, e.next(t).value);
}
const a0 = (e) => e !== null;
function Zr(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(a0), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const l0 = {
  decay: as,
  inertia: as,
  tween: Bn,
  keyframes: Bn,
  spring: Ai
};
function df(e) {
  typeof e.type == "string" && (e.type = l0[e.type]);
}
function ff(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: $e.now(),
    frameTimestamp: ve.timestamp,
    frameIsProcessing: ve.isProcessing
  };
}
function hf(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...ff("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function c0(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...ff("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class ga {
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
const u0 = (e) => e / 100;
class Vr extends ga {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== $e.now() && this.tick($e.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), hf(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    df(t);
    const { type: n = Bn, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Bn;
    process.env.NODE_ENV !== "production" && l !== Bn && nt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Bn && typeof a[0] != "number" && (this.mixKeyframes = ji(u0, ha(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = ma(c));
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
    const { delay: c = 0, keyframes: u, repeat: d, repeatType: f, repeatDelay: m, type: p, onUpdate: g, finalKeyframe: x } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), v = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let w = this.currentTime, M = i;
    if (d) {
      const P = Math.min(this.currentTime, r) / a;
      let S = Math.floor(P), T = P % 1;
      !T && P >= 1 && (T = 1), T === 1 && S--, S = Math.min(S, d + 1), S % 2 && (f === "reverse" ? (T = 1 - T, m && (T -= m / a)) : f === "mirror" && (M = o)), w = mt(0, 1, T) * a;
    }
    let A;
    v ? (this.delayState.value = u[0], A = this.delayState) : A = M.next(w), s && !v && (A.value = s(A.value));
    let { done: D } = A;
    !v && l !== null && (D = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const N = this.holdTime === null && (this.state === "finished" || this.state === "running" && D);
    return N && p !== as && (A.value = Zr(u, this.options, x, this.speed)), g && g(A.value), N && this.finish(), A;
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
    return /* @__PURE__ */ et(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ et(t);
  }
  get time() {
    return /* @__PURE__ */ et(this.currentTime);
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
    return s0(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime($e.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ et(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = Xg, startTime: n } = this.options;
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
const d0 = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function f0(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(ua) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = d0.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const h0 = /\b([a-z-]*)\(.*?\)/gu, ls = {
  ...tt,
  getAnimatableNone: (e) => {
    const t = e.match(h0);
    return t ? t.map(f0).join(" ") : e;
  }
}, cs = {
  ...tt,
  getAnimatableNone: (e) => {
    const t = tt.parse(e);
    return tt.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Ol = {
  ...Xn,
  transform: Math.round
}, us = {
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
  scale: nr,
  scaleX: nr,
  scaleY: nr,
  scaleZ: nr,
  skew: St,
  skewX: St,
  skewY: St,
  distance: z,
  translateX: z,
  translateY: z,
  translateZ: z,
  x: z,
  y: z,
  z,
  perspective: z,
  transformPerspective: z,
  opacity: Ti,
  originX: Ll,
  originY: Ll,
  originZ: z
}, bt = {
  // Border props
  borderWidth: z,
  borderTopWidth: z,
  borderRightWidth: z,
  borderBottomWidth: z,
  borderLeftWidth: z,
  borderRadius: z,
  borderTopLeftRadius: z,
  borderTopRightRadius: z,
  borderBottomRightRadius: z,
  borderBottomLeftRadius: z,
  // Positioning props
  width: z,
  maxWidth: z,
  height: z,
  maxHeight: z,
  top: z,
  right: z,
  bottom: z,
  left: z,
  inset: z,
  insetBlock: z,
  insetBlockStart: z,
  insetBlockEnd: z,
  insetInline: z,
  insetInlineStart: z,
  insetInlineEnd: z,
  // Spacing props
  padding: z,
  paddingTop: z,
  paddingRight: z,
  paddingBottom: z,
  paddingLeft: z,
  paddingBlock: z,
  paddingBlockStart: z,
  paddingBlockEnd: z,
  paddingInline: z,
  paddingInlineStart: z,
  paddingInlineEnd: z,
  margin: z,
  marginTop: z,
  marginRight: z,
  marginBottom: z,
  marginLeft: z,
  marginBlock: z,
  marginBlockStart: z,
  marginBlockEnd: z,
  marginInline: z,
  marginInlineStart: z,
  marginInlineEnd: z,
  // Typography
  fontSize: z,
  // Misc
  backgroundPositionX: z,
  backgroundPositionY: z,
  ...us,
  zIndex: Ol,
  // SVG
  fillOpacity: Ti,
  strokeOpacity: Ti,
  numOctaves: Ol
}, p0 = {
  ...bt,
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
  filter: ls,
  WebkitFilter: ls,
  mask: cs,
  WebkitMask: cs
}, pf = (e) => p0[e], m0 = /* @__PURE__ */ new Set([ls, cs]);
function ya(e, t) {
  let n = pf(e);
  return m0.has(n) || (n = tt), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function g0(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const cn = (e) => e * 180 / Math.PI, ds = (e) => {
  const t = cn(Math.atan2(e[1], e[0]));
  return fs(t);
}, y0 = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: ds,
  rotateZ: ds,
  skewX: (e) => cn(Math.atan(e[1])),
  skewY: (e) => cn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, fs = (e) => (e = e % 360, e < 0 && (e += 360), e), Bl = ds, zl = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), $l = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), x0 = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: zl,
  scaleY: $l,
  scale: (e) => (zl(e) + $l(e)) / 2,
  rotateX: (e) => fs(cn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => fs(cn(Math.atan2(-e[2], e[0]))),
  rotateZ: Bl,
  rotate: Bl,
  skewX: (e) => cn(Math.atan(e[4])),
  skewY: (e) => cn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function hs(e) {
  return e.includes("scale") ? 1 : 0;
}
function ps(e, t) {
  if (!e || e === "none")
    return hs(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = x0, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = y0, r = a;
  }
  if (!r)
    return hs(t);
  const s = i[t], o = r[1].split(",").map(b0);
  return typeof s == "function" ? s(o) : o[s];
}
const mf = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ps(n, t);
};
function b0(e) {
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
], Vt = /* @__PURE__ */ new Set([...Gt, "pathRotation"]), jl = (e) => e === Xn || e === z, w0 = /* @__PURE__ */ new Set(["x", "y", "z"]), v0 = Gt.filter((e) => !w0.has(e));
function k0(e) {
  const t = [];
  return v0.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const M0 = /* @__PURE__ */ new Set(["bottom", "right"]);
function Wl(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const dn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Wl(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Wl(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => ps(e, "x"),
  y: ({ transform: e }) => ps(e, "y")
};
dn.translateX = dn.x;
dn.translateY = dn.y;
const fn = /* @__PURE__ */ new Set();
let ms = !1, gs = !1, ys = !1;
function gf() {
  if (gs) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    fn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), M0.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = k0(r);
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
  gs = !1, ms = !1, fn.forEach((e) => e.complete(ys)), fn.clear();
}
function yf() {
  fn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (gs = !0);
  });
}
function T0() {
  ys = !0, yf(), gf(), ys = !1;
}
function S0(e, t, n) {
  if (typeof e == "string") {
    if (ia(e) || oa(e))
      return parseFloat(e);
    if (!tt.test(e) && tt.test(n))
      return ya(t, n);
  }
  return e ?? void 0;
}
class xa {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (fn.add(this), ms || (ms = !0, ie.read(yf), ie.resolveKeyframes(gf))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = S0(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    g0(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), fn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (fn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const ba = (e) => e.startsWith("--");
function xf(e, t, n) {
  ba(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const A0 = {};
function bf(e, t) {
  const n = /* @__PURE__ */ Vd(e);
  return () => A0[t] ?? n();
}
const C0 = /* @__PURE__ */ bf(() => window.ScrollTimeline !== void 0, "scrollTimeline"), wf = /* @__PURE__ */ bf(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), pi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, _l = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ pi([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ pi([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ pi([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ pi([0.33, 1.53, 0.69, 0.99])
};
function vf(e, t) {
  if (e)
    return typeof e == "function" ? wf() ? rf(e, t) : "ease-out" : /* @__PURE__ */ Gd(e) ? pi(e) : Array.isArray(e) ? e.map((n) => vf(n, t) || _l.easeOut) : _l[e];
}
function N0(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = vf(a, r);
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
function wa(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function P0({ type: e, ...t }) {
  return wa(e) && wf() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class kf extends ga {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, nt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = P0(t);
    this.animation = N0(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = Zr(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), xf(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, hf(this, t, c);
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
    return /* @__PURE__ */ et(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ et(t);
  }
  get time() {
    return /* @__PURE__ */ et(Number(this.animation.currentTime) || 0);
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && C0() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), ht) : r(this);
  }
}
const Mf = {
  anticipate: $d,
  backInOut: zd,
  circInOut: Wd
};
function E0(e) {
  return e in Mf;
}
function D0(e) {
  typeof e.ease == "string" && E0(e.ease) && (e.ease = Mf[e.ease]);
}
const ko = 10;
class L0 extends kf {
  constructor(t) {
    D0(t), df(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Vr({
      ...o,
      autoplay: !1
    }), l = Math.max(ko, $e.now() - this.startTime), c = mt(0, ko, l - ko), u = a.sample(l).value, { name: d } = this.options;
    s && d && xf(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const Ul = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(tt.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function R0(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function V0(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = Ul(r, t), a = Ul(s, t);
  return !o || !a ? (o !== a && kn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : R0(e) || (n === "spring" || wa(n)) && i;
}
function xs(e) {
  e.duration = 0, e.type = "keyframes";
}
const bs = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), I0 = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function F0(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && I0.test(e[t]))
      return !0;
  return !1;
}
const Hl = /* @__PURE__ */ new Set([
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
]), O0 = /* @__PURE__ */ Vd(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function B0(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(bs.has(n) || Hl.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return O0() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (bs.has(n) || Hl.has(n) && F0(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const z0 = 40;
class $0 extends ga {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = $e.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || xa;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, o, !u), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = $e.now();
    let d = !0;
    V0(t, s, o, a) || (d = !1, (Pt.instantAnimations || !l) && u?.(Zr(t, i, n)), t[0] = t[t.length - 1], xs(i), i.repeat = 0);
    const f = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > z0 ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = f), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = d && !c && B0(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new L0(i);
      } catch {
        g = new Vr(i);
      }
    } else
      g = new Vr(i);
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
    return this._animation || (this.keyframeResolver?.resume(), T0()), this._animation;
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
class j0 {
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
    return Gl(this.animations, "duration");
  }
  get iterationDuration() {
    return Gl(this.animations, "iterationDuration");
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
function Gl(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class W0 extends j0 {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Tf(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const ql = 30, _0 = (e) => !isNaN(parseFloat(e)), gi = {
  current: void 0
};
class yi {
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
    this.current = t, this.updatedAt = $e.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = _0(this.current));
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
    return process.env.NODE_ENV !== "production" && Qr(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Dr())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Dr(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    const t = $e.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > ql)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, ql);
    return /* @__PURE__ */ Id(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Dt(e, t) {
  return new yi(e, t);
}
function Sf(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function va(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Sf(n, e) : n;
}
const U0 = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, H0 = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), G0 = {
  type: "keyframes",
  duration: 0.8
}, q0 = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, K0 = (e, { keyframes: t }) => t.length > 2 ? G0 : Vt.has(e) ? e.startsWith("scale") ? H0(t[1]) : U0 : q0, Y0 = /* @__PURE__ */ new Set([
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
function X0(e) {
  for (const t in e)
    if (!Y0.has(t))
      return !0;
  return !1;
}
const Jr = (e, t, n, i = {}, r, s) => (o) => {
  const a = va(i, e) || {}, l = a.delay || i.delay || 0;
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
  X0(a) || Object.assign(u, K0(e, u)), u.duration && (u.duration = /* @__PURE__ */ Xe(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ Xe(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (xs(u), u.delay === 0 && (d = !0)), (Pt.instantAnimations || Pt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, xs(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const f = Zr(u.keyframes, a);
    if (f !== void 0) {
      ie.update(() => {
        u.onUpdate(f), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Vr(u) : new $0(u);
}, Q0 = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Z0(e) {
  const t = Q0.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const J0 = 4;
function Af(e, t, n = 1) {
  nt(n <= J0, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Z0(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return ia(o) ? parseFloat(o) : o;
  }
  return ca(r) ? Af(r, t, n + 1) : r;
}
function Kl(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function ka(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = Kl(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = Kl(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function hn(e, t, n) {
  const i = e.getProps();
  return ka(i, t, n !== void 0 ? n : i.custom, e);
}
const Ma = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Gt
]), ws = (e) => Array.isArray(e);
function e1(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Dt(n));
}
function t1(e) {
  return ws(e) ? e[e.length - 1] || 0 : e;
}
function n1(e, t) {
  const n = hn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = t1(s[o]);
    e1(e, o, a);
  }
}
const Te = (e) => !!(e && e.getVelocity);
function i1(e) {
  return !!(Te(e) && e.add);
}
function vs(e, t) {
  const n = e.getValue("willChange");
  if (i1(n))
    return n.add(t);
  if (!n && Pt.WillChange) {
    const i = new Pt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Ui(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const r1 = "framerAppearId", Cf = "data-" + Ui(r1);
function Nf(e) {
  return e.props[Cf];
}
const o1 = typeof window < "u";
function s1({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Pf(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Sf(s, l) : l;
  const c = s?.reduceMotion, u = s?.skipAnimations;
  i && (s = i);
  const d = [], f = r && e.animationState && e.animationState.getState()[r], m = s?.path;
  m && m.animateVisualElement(e, a, s, n, d);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), x = a[p];
    if (x === void 0 || f && s1(f, p))
      continue;
    const b = {
      delay: n,
      ...va(s || {}, p)
    };
    u && (b.skipAnimations = !0);
    const v = g.get();
    if (v !== void 0 && !g.isAnimating() && !Array.isArray(x) && x === v && !b.velocity) {
      ie.update(() => g.set(x));
      continue;
    }
    let w = !1;
    if (o1 && window.MotionHandoffAnimation) {
      const D = Nf(e);
      if (D) {
        const N = window.MotionHandoffAnimation(D, p, ie);
        N !== null && (b.startTime = N, w = !0);
      }
    }
    vs(e, p);
    const M = c ?? e.shouldReduceMotion;
    g.start(Jr(p, g, x, M && Ma.has(p) ? { type: !1 } : b, e, w));
    const A = g.animation;
    A && d.push(A);
  }
  if (o) {
    const p = () => ie.update(() => {
      o && n1(e, o);
    });
    d.length ? Promise.all(d).then(p) : p();
  }
  return d;
}
function ks(e, t, n = {}) {
  const i = hn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(Pf(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return a1(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function a1(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(ks(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + Tf(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function l1(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => ks(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = ks(e, t, n);
  else {
    const r = typeof t == "function" ? hn(e, t, n.custom) : t;
    i = Promise.all(Pf(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const c1 = {
  test: (e) => e === "auto",
  parse: (e) => e
}, u1 = (e) => (t) => t.test(e), d1 = [Xn, z, xt, St, Pg, Ng, c1], Yl = (e) => d1.find(u1(e));
function f1(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || oa(e) : !0;
}
const h1 = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function p1(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !h1.has(s) && Ig(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = ya(n, r));
}
class Ef extends xa {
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
      if (typeof d == "string" && (d = d.trim(), ca(d))) {
        const f = Af(d, n.current);
        f !== void 0 && (t[u] = f), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !Ma.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = Yl(r), a = Yl(s), l = Dl(r), c = Dl(s);
    if (l !== c && dn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (jl(o) && jl(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else dn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || f1(t[r])) && i.push(r);
    i.length && p1(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return dn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Ta = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Sa = [];
function m1(e) {
  nt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Df(e), Sa.unshift(e);
}
function Df(e) {
  yn(Sa, e);
}
function g1(e) {
  return Sa.find((t) => t.test(e));
}
function Lf(e, t, n = {}, i) {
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
    u.start(Jr(l, u, c, o && Ma.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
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
function Rf(e, t, n, i, r) {
  return Lf((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = y1(l) ?? e.read(t, s, l), nt(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Dt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function y1(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Un(e) {
  return ra(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Qn(e) {
  return ra(e) && "ownerSVGElement" in e;
}
const Lt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Aa(e, t, n) {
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
class x1 {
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
function Ca(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new x1(t);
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
const b1 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Xl = {};
function w1(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Xl[o] || (Xl[o] = (b1[o] || o) + "(")) + Lt(a, us[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Lt(r, us.pathRotation) + ")"), t || "none";
}
const v1 = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Mo = (e, t) => Lt(e.get(t)?.get(), bt[t]), Na = (e, t, n, i) => {
  let r, s;
  if (Vt.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => Gt.indexOf(a) - Gt.indexOf(l)));
    }
    t.get("transform") || (!Un(e) && !t.get("transformBox") && Na(e, t, "transformBox", new yi("fill-box")), t.set("transform", new yi("none"), () => {
      e.style.transform = w1(t);
    })), s = t.get("transform");
  } else v1.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new yi(""), () => {
    const o = Mo(t, "originX") ?? "50%", a = Mo(t, "originY") ?? "50%", l = Mo(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : ba(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Lt(i.get(), bt[n]);
  };
  return t.set(n, i, r, s);
}, k1 = (e) => Un(e) || Qn(e), Vf = (e, t) => {
  if (Vt.has(t))
    return mf(e, t);
  const n = getComputedStyle(e), i = ba(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, M1 = /* @__PURE__ */ Ca(Na, {
  test: k1,
  read: Vf
}), T1 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, S1 = Gt.length;
function A1(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < S1; o++) {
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
      const u = Lt(l, bt[a]);
      if (!c) {
        r = !1;
        const d = T1[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Lt(s, bt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Pa(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Vt.has(l)) {
      o = !0;
      continue;
    } else if (Yd(l)) {
      r[l] = c;
      continue;
    } else {
      const u = Lt(c, bt[l]);
      l.startsWith("origin") ? (a = !0, s[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (o || n ? i.transform = A1(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = s;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const C1 = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, N1 = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function P1(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? C1 : N1;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const Ea = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function If(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if (Pa(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: f } = e;
  for (const m of Ea)
    d[m] !== void 0 && (f[m] = d[m], delete d[m]);
  (f.transform || d.transformOrigin) && (f.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), f.transform && (f.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && P1(d, r, s, o, !1);
}
function E1(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Ql = (e, t, n, i, r = n) => {
  const s = E1(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = Ui(r));
  const o = bt[n] || bt[r], a = s ? () => {
    e[r] = Lt(i.get(), bt[n]);
  } : () => {
    const l = Lt(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function D1(e, t, n, i) {
  return ie.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new yi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const L1 = (e, t, n, i) => n.startsWith("path") ? D1(e, t, n, i) : n.startsWith("attr") ? Ql(e, t, n, i, Ff(n)) : (n in e.style ? Na : Ql)(e, t, n, i), R1 = (e, t) => Vt.has(t) ? bt[t]?.default || 0 : Ea.includes(t) ? Vf(e, t) : (t = Ff(t), e.getAttribute(Ui(t)) ?? e.getAttribute(t) ?? void 0), V1 = /* @__PURE__ */ Ca(L1, {
  test: Qn,
  read: R1
});
function Ff(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Of({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function I1({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function F1(e, t) {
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
function To(e) {
  return e === void 0 || e === 1;
}
function Ms({ scale: e, scaleX: t, scaleY: n }) {
  return !To(e) || !To(t) || !To(n);
}
function rn(e) {
  return Ms(e) || Bf(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Bf(e) {
  return Zl(e.x) || Zl(e.y);
}
function Zl(e) {
  return e && e !== "0%";
}
function Ir(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Jl(e, t, n, i, r) {
  return r !== void 0 && (e = Ir(e, r, i)), Ir(e, n, i) + t;
}
function Ts(e, t = 0, n = 1, i, r) {
  e.min = Jl(e.min, t, n, i, r), e.max = Jl(e.max, t, n, i, r);
}
function zf(e, { x: t, y: n }) {
  Ts(e.x, t.translate, t.scale, t.originPoint), Ts(e.y, n.translate, n.scale, n.originPoint);
}
const ec = 0.999999999999, tc = 1.0000000000001;
function O1(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (yt(e.x, -s.scroll.offset.x), yt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, zf(e, o)), i && rn(s.latestValues) && yr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < tc && t.x > ec && (t.x = 1), t.y < tc && t.y > ec && (t.y = 1);
}
function yt(e, t) {
  e.min += t, e.max += t;
}
function nc(e, t, n, i, r = 0.5) {
  const s = re(e.min, e.max, r);
  Ts(e, t, n, s, i);
}
function ic(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function yr(e, t, n) {
  const i = n ?? e;
  nc(e.x, ic(t.x, i.x), t.scaleX, t.scale, t.originX), nc(e.y, ic(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Da(e, t) {
  return Of(F1(e.getBoundingClientRect(), t));
}
function B1(e, t, n) {
  const i = Da(e, n), { scroll: r } = t;
  return r && (yt(i.x, r.offset.x), yt(i.y, r.offset.y)), i;
}
const z1 = {}, $1 = (e) => Qn(e) ? V1 : M1;
class j1 {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Ef;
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
    return Da(this.current);
  }
  getProps() {
    return z1;
  }
}
function W1(e, t, n, i) {
  if (i)
    return Lf((s) => i.getValue(s, null), t, n, i);
  const r = $1(e);
  return Rf(r, e, t, n, new j1(r, e));
}
const _1 = /* @__PURE__ */ Ca((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => ra(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: La } = /* @__PURE__ */ qd(queueMicrotask, !1), ct = {
  x: !1,
  y: !1
};
function $f() {
  return ct.x || ct.y;
}
function U1(e) {
  return e === "x" || e === "y" ? ct[e] ? null : (ct[e] = !0, () => {
    ct[e] = !1;
  }) : ct.x || ct.y ? null : (ct.x = ct.y = !0, () => {
    ct.x = ct.y = !1;
  });
}
function jf(e, t) {
  const n = Aa(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function H1(e) {
  return !(e.pointerType === "touch" || $f());
}
function G1(e, t, n = {}) {
  const [i, r, s] = jf(e, n);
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
    }, g = (x) => {
      if (!H1(x))
        return;
      l = !1;
      const b = t(o, x);
      typeof b == "function" && (c = b, o.addEventListener("pointerleave", p, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", m, r);
  }), s;
}
const Wf = (e, t) => t ? e === t ? !0 : Wf(e, t.parentElement) : !1, Ra = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, q1 = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function K1(e) {
  return q1.has(e.tagName) || e.isContentEditable === !0;
}
const Y1 = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function X1(e) {
  return Y1.has(e.tagName) || e.isContentEditable === !0;
}
const xr = /* @__PURE__ */ new WeakSet();
function rc(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function So(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Q1 = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = rc(() => {
    if (xr.has(n))
      return;
    So(n, "down");
    const r = rc(() => {
      So(n, "up");
    }), s = () => So(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function oc(e) {
  return Ra(e) && !$f();
}
const sc = /* @__PURE__ */ new WeakSet();
function Z1(e, t, n = {}) {
  const [i, r, s] = jf(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!oc(a) || sc.has(a))
      return;
    xr.add(l), n.stopPropagation && sc.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (p, g) => {
      window.removeEventListener("pointerup", f, u), window.removeEventListener("pointercancel", m, u), xr.has(l) && xr.delete(l), oc(p) && typeof c == "function" && c(p, { success: g });
    }, f = (p) => {
      d(p, l === window || l === document || n.useGlobalTarget || Wf(l, p.target));
    }, m = (p) => {
      d(p, !1);
    };
    window.addEventListener("pointerup", f, u), window.addEventListener("pointercancel", m, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), Un(a) && (a.addEventListener("focus", (c) => Q1(c, r)), !K1(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const br = /* @__PURE__ */ new WeakMap();
let wr;
const _f = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Qn(i) && "getBBox" in i ? i.getBBox()[t] : i[n], J1 = /* @__PURE__ */ _f("inline", "width", "offsetWidth"), ey = /* @__PURE__ */ _f("block", "height", "offsetHeight");
function ty({ target: e, borderBoxSize: t }) {
  br.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return J1(e, t);
      },
      get height() {
        return ey(e, t);
      }
    });
  });
}
function ny(e) {
  e.forEach(ty);
}
function iy() {
  typeof ResizeObserver > "u" || (wr = new ResizeObserver(ny));
}
function ry(e, t) {
  wr || iy();
  const n = Aa(e);
  return n.forEach((i) => {
    let r = br.get(i);
    r || (r = /* @__PURE__ */ new Set(), br.set(i, r)), r.add(t), wr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = br.get(i);
      r?.delete(t), r?.size || wr?.unobserve(i);
    });
  };
}
const vr = /* @__PURE__ */ new Set();
let zn;
function oy() {
  zn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    vr.forEach((t) => t(e));
  }, window.addEventListener("resize", zn);
}
function sy(e) {
  return vr.add(e), zn || oy(), () => {
    vr.delete(e), !vr.size && typeof zn == "function" && (window.removeEventListener("resize", zn), zn = void 0);
  };
}
function ac(e, t) {
  return typeof e == "function" ? sy(e) : ry(e, t);
}
function ay(e) {
  return Qn(e) && e.tagName === "svg";
}
function ly(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = lf(r, s, o);
  return t ? a(i) : a;
}
const lc = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), $n = () => ({
  x: lc(),
  y: lc()
}), cc = () => ({ min: 0, max: 0 }), we = () => ({
  x: cc(),
  y: cc()
}), Uf = /* @__PURE__ */ new WeakMap();
function eo(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Ci(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Va = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Fr = ["initial", ...Va];
function to(e) {
  if (eo(e.animate))
    return !0;
  for (let t = 0; t < Fr.length; t++)
    if (Ci(e[Fr[t]]))
      return !0;
  return !1;
}
function Hf(e) {
  return !!(to(e) || e.variants);
}
function cy(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Te(r))
      e.addValue(i, r);
    else if (Te(s))
      e.addValue(i, Dt(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, Dt(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Or = { current: null }, Ia = { current: !1 }, uy = typeof window < "u";
function Gf() {
  if (Ia.current = !0, !!uy)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Or.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Or.current = !1;
}
const uc = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Br = {};
function qf(e) {
  Br = e;
}
function dy() {
  return Br;
}
class fy {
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
      const m = $e.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, ie.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = to(n), this.isVariantNode = Hf(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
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
    this.current = t, Uf.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Ia.current || Gf(), this.shouldReduceMotion = Or.current), process.env.NODE_ENV !== "production" && Qr(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Et(this.notifyUpdate), Et(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && bs.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new kf({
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
    const i = Vt.has(t);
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
    for (t in Br) {
      const n = Br[t];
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
    for (let i = 0; i < uc.length; i++) {
      const r = uc[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = cy(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Dt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (ia(i) || oa(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !tt.test(i) && tt.test(n) && (i = ya(t, n))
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
      const s = ka(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Te(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Dr()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    La.render(this.render);
  }
}
class Kf extends fy {
  constructor() {
    super(...arguments), this.KeyframeResolver = Ef;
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
class qt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Yf(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function dc(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const ui = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (z.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = dc(e, t.target.x), i = dc(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, hy = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = tt.parse(e);
    if (r.length > 5)
      return i;
    const s = tt.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = re(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, Ss = {
  borderRadius: {
    ...ui,
    applyTo: [...Ta]
  },
  borderTopLeftRadius: ui,
  borderTopRightRadius: ui,
  borderBottomLeftRadius: ui,
  borderBottomRightRadius: ui,
  boxShadow: hy
};
function Xf(e, { layout: t, layoutId: n }) {
  return Vt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Ss[e] || e === "opacity");
}
function Fa(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Te(i[o]) || r && Te(r[o]) || Xf(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function py(e) {
  return window.getComputedStyle(e);
}
class my extends Kf {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Yf;
  }
  mount(t) {
    nt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Vt.has(n))
      return this.projection?.isProjecting ? hs(n) : mf(t, n);
    {
      const i = py(t), r = (Yd(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Da(t, n);
  }
  build(t, n, i) {
    Pa(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Fa(t, n, i);
  }
}
const Qf = /* @__PURE__ */ new Set([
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
]), Zf = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function gy(e, t, n, i) {
  Yf(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Qf.has(r) ? r : Ui(r), t.attrs[r]);
}
function Jf(e, t, n) {
  const i = Fa(e, t, n);
  for (const r in e)
    if (Te(e[r]) || Te(t[r])) {
      const s = Gt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class yy extends Kf {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = we;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Vt.has(n)) {
      const i = pf(n);
      return i && i.default || 0;
    }
    if (Ea.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Qf.has(n) ? n : Ui(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Jf(t, n, i);
  }
  build(t, n, i) {
    If(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    gy(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Zf(t.tagName), super.mount(t);
  }
}
const xy = Fr.length;
function eh(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? eh(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < xy; n++) {
    const i = Fr[n], r = e.props[i];
    (Ci(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function th(e, t) {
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
const by = [...Va].reverse(), wy = Va.length;
function vy(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => l1(e, n, i)));
}
function ky(e) {
  let t = vy(e), n = fc(), i = !0, r = !1;
  const s = (c) => (u, d) => {
    const f = hn(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
    if (f) {
      const { transition: m, transitionEnd: p, ...g } = f;
      u = { ...u, ...g, ...p };
    }
    return u;
  };
  function o(c) {
    t = c(e);
  }
  function a(c) {
    const { props: u } = e, d = eh(e.parent) || {}, f = [], m = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let b = 0; b < wy; b++) {
      const v = by[b], w = n[v], M = u[v] !== void 0 ? u[v] : d[v], A = Ci(M), D = v === c ? w.isActive : null;
      D === !1 && (g = b);
      let N = M === d[v] && M !== u[v] && A;
      if (N && (i || r) && e.manuallyAnimateOnMount && (N = !1), w.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !w.isActive && D === null || // If we didn't and don't have any defined prop for this animation type
      !M && !w.prevProp || // Or if the prop doesn't define an animation
      eo(M) || typeof M == "boolean")
        continue;
      if (v === "exit" && w.isActive && D !== !0) {
        w.prevResolvedValues && (p = {
          ...p,
          ...w.prevResolvedValues
        });
        continue;
      }
      const P = My(w.prevProp, M);
      let S = P || // If we're making this variant active, we want to always make it active
      v === c && w.isActive && !N && A || // If we removed a higher-priority variant (i is in reverse order)
      b > g && A, T = !1;
      const V = Array.isArray(M) ? M : [M];
      let W = V.reduce(s(v), {});
      D === !1 && (W = {});
      const { prevResolvedValues: U = {} } = w, ae = {
        ...U,
        ...W
      }, $ = (_) => {
        S = !0, m.has(_) && (T = !0, m.delete(_)), w.needsAnimating[_] = !0;
        const H = e.getValue(_);
        H && (H.liveStyle = !1);
      };
      for (const _ in ae) {
        const H = W[_], Ce = U[_];
        if (p.hasOwnProperty(_))
          continue;
        let Re = !1;
        ws(H) && ws(Ce) ? Re = !th(H, Ce) || P : Re = H !== Ce, Re ? H != null ? $(_) : m.add(_) : H !== void 0 && m.has(_) ? $(_) : w.protectedKeys[_] = !0;
      }
      w.prevProp = M, w.prevResolvedValues = W, w.isActive && (p = { ...p, ...W }), (i || r) && e.blockInitialAnimation && (S = !1);
      const ee = N && P;
      S && (!ee || T) && f.push(...V.map((_) => {
        const H = { type: v };
        if (typeof _ == "string" && (i || r) && !ee && e.manuallyAnimateOnMount && e.parent) {
          const { parent: Ce } = e, Re = hn(Ce, _);
          if (Ce.enteringChildren && Re) {
            const { delayChildren: Ne } = Re.transition || {};
            H.delay = Tf(Ce.enteringChildren, e, Ne);
          }
        }
        return {
          animation: _,
          options: H
        };
      }));
    }
    if (m.size) {
      const b = {};
      if (typeof u.initial != "boolean") {
        const v = hn(e, Array.isArray(u.initial) ? u.initial[0] : u.initial);
        v && v.transition && (b.transition = v.transition);
      }
      m.forEach((v) => {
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
      n = fc(), r = !0;
    }
  };
}
function My(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !th(t, e) : !1;
}
function Jt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function fc() {
  return {
    animate: Jt(!0),
    whileInView: Jt(),
    whileHover: Jt(),
    whileTap: Jt(),
    whileDrag: Jt(),
    whileFocus: Jt(),
    exit: Jt()
  };
}
function As(e, t) {
  e.min = t.min, e.max = t.max;
}
function lt(e, t) {
  As(e.x, t.x), As(e.y, t.y);
}
function hc(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const nh = 1e-4, Ty = 1 - nh, Sy = 1 + nh, ih = 0.01, Ay = 0 - ih, Cy = 0 + ih;
function We(e) {
  return e.max - e.min;
}
function Ny(e, t, n) {
  return Math.abs(e - t) <= n;
}
function pc(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = re(t.min, t.max, e.origin), e.scale = We(n) / We(t), e.translate = re(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Ty && e.scale <= Sy || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Ay && e.translate <= Cy || isNaN(e.translate)) && (e.translate = 0);
}
function xi(e, t, n, i) {
  pc(e.x, t.x, n.x, i ? i.originX : void 0), pc(e.y, t.y, n.y, i ? i.originY : void 0);
}
function mc(e, t, n, i = 0) {
  const r = i ? re(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + We(t);
}
function Py(e, t, n, i) {
  mc(e.x, t.x, n.x, i?.x), mc(e.y, t.y, n.y, i?.y);
}
function gc(e, t, n, i = 0) {
  const r = i ? re(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + We(t);
}
function zr(e, t, n, i) {
  gc(e.x, t.x, n.x, i?.x), gc(e.y, t.y, n.y, i?.y);
}
function yc(e, t, n, i, r) {
  return e -= t, e = Ir(e, 1 / n, i), r !== void 0 && (e = Ir(e, 1 / r, i)), e;
}
function Ey(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (xt.test(t) && (t = parseFloat(t), t = re(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = re(s.min, s.max, i);
  e === s && (a -= t), e.min = yc(e.min, t, n, a, r), e.max = yc(e.max, t, n, a, r);
}
function xc(e, t, [n, i, r], s, o) {
  Ey(e, t[n], t[i], t[r], t.scale, s, o);
}
const Dy = ["x", "scaleX", "originX"], Ly = ["y", "scaleY", "originY"];
function bc(e, t, n, i) {
  xc(e.x, t, Dy, n ? n.x : void 0, i ? i.x : void 0), xc(e.y, t, Ly, n ? n.y : void 0, i ? i.y : void 0);
}
function wc(e) {
  return e.translate === 0 && e.scale === 1;
}
function rh(e) {
  return wc(e.x) && wc(e.y);
}
function vc(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Ry(e, t) {
  return vc(e.x, t.x) && vc(e.y, t.y);
}
function kc(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function oh(e, t) {
  return kc(e.x, t.x) && kc(e.y, t.y);
}
function Mc(e) {
  return We(e.x) / We(e.y);
}
function Tc(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function gt(e) {
  return [e("x"), e("y")];
}
function Vy(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: f, rotateY: m, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), f && (i += `rotateX(${f}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Iy = Ta.length, Sc = (e) => typeof e == "string" ? parseFloat(e) : e, Ac = (e) => typeof e == "number" || z.test(e);
function Fy(e, t, n, i, r, s) {
  r ? (e.opacity = re(0, n.opacity ?? 1, Oy(i)), e.opacityExit = re(t.opacity ?? 1, 0, By(i))) : s && (e.opacity = re(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < Iy; o++) {
    const a = Ta[o];
    let l = Cc(t, a), c = Cc(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Ac(l) === Ac(c) ? (e[a] = Math.max(re(Sc(l), Sc(c), i), 0), (xt.test(c) || xt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = re(t.rotate || 0, n.rotate || 0, i));
}
function Cc(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Oy = /* @__PURE__ */ sh(0, 0.5, jd), By = /* @__PURE__ */ sh(0.5, 0.95, ht);
function sh(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ qn(e, t, i));
}
function ah(e, t, n) {
  const i = Te(e) ? e : Dt(e);
  return i.start(Jr("", i, t, n)), i.animation;
}
function Ni(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const zy = (e, t) => e.depth - t.depth;
class $y {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    na(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    yn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(zy), this.isDirty = !1, this.children.forEach(t);
  }
}
function jy(e, t) {
  const n = $e.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (Et(i), e(s - t));
  };
  return ie.setup(i, !0), () => Et(i);
}
function kr(e) {
  return Te(e) ? e.get() : e;
}
class Wy {
  constructor() {
    this.members = [];
  }
  add(t) {
    na(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (yn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (yn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const Mr = {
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
}, Ao = ["", "X", "Y", "Z"], _y = 1e3;
let Uy = 0;
function Co(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function lh(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Nf(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ie, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && lh(i);
}
function ch({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = Uy++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(qy), this.nodes.forEach(Jy), this.nodes.forEach(ex), this.nodes.forEach(Ky);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new $y());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new Dr()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = Qn(o) && !ay(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        ie.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const m = window.innerWidth;
          m !== d && (d = m, this.root.updateBlockedByResize = !0, u && u(), u = jy(f, 250), Mr.hasAnimatedSinceResize && (Mr.hasAnimatedSinceResize = !1, this.nodes.forEach(Ec)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: f, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || ox, { onLayoutAnimationStart: g, onLayoutAnimationComplete: x } = c.getProps(), b = !this.targetLayout || !oh(this.targetLayout, m), v = !d && f;
        if (this.options.layoutRoot || this.resumeFrom || v || d && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const w = {
            ...va(p, "layout"),
            onPlay: g,
            onComplete: x
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (w.delay = 0, w.type = !1), this.startAnimation(w), this.setAnimationOrigin(u, v, w.path);
        } else
          d || Ec(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Et(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(tx), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && lh(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Xy), this.nodes.forEach(Nc);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Pc);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Qy), this.nodes.forEach(Zy), this.nodes.forEach(Hy), this.nodes.forEach(Gy)) : this.nodes.forEach(Pc), this.clearAllSnapshots();
      const a = $e.now();
      ve.delta = mt(0, 1e3 / 60, a - ve.timestamp), ve.timestamp = a, ve.isProcessing = !0, yo.update.process(ve), yo.preRender.process(ve), yo.render.process(ve), ve.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, La.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Yy), this.sharedNodes.forEach(nx);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !rh(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || rn(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), sx(l), {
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
      if (!(this.scroll?.wasRoot || this.path.some(ax))) {
        const { scroll: c } = this.root;
        c && (yt(a.x, c.offset.x), yt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = we();
      if (lt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && lt(a, o), yt(a.x, u.offset.x), yt(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || we();
      lt(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (yt(c.x, -d.scroll.offset.x), yt(c.y, -d.scroll.offset.y)), rn(d.latestValues) && yr(c, d.latestValues, d.layout?.layoutBox);
      }
      return rn(this.latestValues) && yr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = we();
      lt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!rn(c.latestValues))
          continue;
        let u;
        c.instance && (Ms(c.latestValues) && c.updateSnapshot(), u = we(), lt(u, c.measurePageBox())), bc(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return rn(this.latestValues) && bc(a, this.latestValues), a;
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
      f && this.linkedParentVersion !== f.layoutVersion && !f.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && f && f.layout ? this.createRelativeTarget(f, this.layout.layoutBox, f.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = we(), this.targetWithTransforms = we()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Py(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : lt(this.target, this.layout.layoutBox), zf(this.target, this.targetDelta)) : lt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && f && !!f.resumingFrom == !!this.resumingFrom && !f.options.layoutScroll && f.target && this.animationProgress !== 1 ? this.createRelativeTarget(f, this.target, f.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Ms(this.parent.latestValues) || Bf(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = we(), this.relativeTargetOrigin = we(), zr(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), lt(this.relativeTarget, this.relativeTargetOrigin);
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
      O1(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = we());
      const { target: m } = o;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (hc(this.prevProjectionDelta.x, this.projectionDelta.x), hc(this.prevProjectionDelta.y, this.projectionDelta.y)), xi(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== f || !Tc(this.projectionDelta.x, this.prevProjectionDelta.x) || !Tc(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      const m = we(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, x = p !== g, b = this.getStack(), v = !b || b.members.length <= 1, w = !!(x && !v && this.options.crossfade === !0 && !this.path.some(rx));
      this.animationProgress = 0;
      let M;
      const A = l?.interpolateProjection(o);
      this.mixTargetDelta = (D) => {
        const N = D / 1e3, P = A?.(N);
        P ? (f.x.translate = P.x, f.x.scale = re(o.x.scale, 1, N), f.x.origin = o.x.origin, f.x.originPoint = o.x.originPoint, f.y.translate = P.y, f.y.scale = re(o.y.scale, 1, N), f.y.origin = o.y.origin, f.y.originPoint = o.y.originPoint) : (Dc(f.x, o.x, N), Dc(f.y, o.y, N)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (zr(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), ix(this.relativeTarget, this.relativeTargetOrigin, m, N), M && Ry(this.relativeTarget, M) && (this.isProjectionDirty = !1), M || (M = we()), lt(M, this.relativeTarget)), x && (this.animationValues = d, Fy(d, u, this.latestValues, N, w, v)), P && P.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = P.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = N;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Et(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ie.update(() => {
        Mr.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Dt(0)), this.motionValue.jump(0, !1), this.currentAnimation = ah(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), c0(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(_y), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: u } = o;
      if (!(!a || !u || !l)) {
        if (this !== o && this.layout && l && uh(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || we();
          const d = We(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const f = We(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + f;
        }
        lt(a, u), yr(a, c), xi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new Wy()), this.sharedNodes.get(o).add(a);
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
      l.z && Co("z", o, c, this.animationValues);
      for (let u = 0; u < Ao.length; u++)
        Co(`rotate${Ao[u]}`, o, c, this.animationValues), Co(`skew${Ao[u]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = kr(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = kr(a?.pointerEvents) || ""), this.hasProjected && !rn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = Vy(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: f, y: m } = this.projectionDelta;
      o.transformOrigin = `${f.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const p in Ss) {
        if (u[p] === void 0)
          continue;
        const { correct: g, applyTo: x, isCSSVariable: b } = Ss[p], v = d === "none" ? u[p] : g(u[p], c);
        if (x) {
          const w = x.length;
          for (let M = 0; M < w; M++)
            o[x[M]] = v;
        } else
          b ? this.options.visualElement.renderState.vars[p] = v : o[p] = v;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? kr(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(Nc), this.root.sharedNodes.clear();
    }
  };
}
function Hy(e) {
  e.updateLayout();
}
function Gy(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      gt((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], f = We(d);
        d.min = n[u].min, d.max = d.min + f;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      As(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else uh(r, t.layoutBox, n) && gt((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], f = We(n[u]);
      d.max = d.min + f, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + f);
    });
    const o = $n();
    xi(o, n, t.layoutBox);
    const a = $n();
    s ? xi(a, e.applyTransform(i, !0), t.measuredBox) : xi(a, n, t.layoutBox);
    const l = !rh(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: f } = u;
        if (d && f) {
          const m = e.options.layoutAnchor || void 0, p = we();
          zr(p, t.layoutBox, d.layoutBox, m);
          const g = we();
          zr(g, n, f.layoutBox, m), oh(p, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = u);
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
function qy(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Ky(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Yy(e) {
  e.clearSnapshot();
}
function Nc(e) {
  e.clearMeasurements();
}
function Xy(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Pc(e) {
  e.isLayoutDirty = !1;
}
function Qy(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Zy(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Ec(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Jy(e) {
  e.resolveTargetDelta();
}
function ex(e) {
  e.calcProjection();
}
function tx(e) {
  e.resetSkewAndRotation();
}
function nx(e) {
  e.removeLeadSnapshot();
}
function Dc(e, t, n) {
  e.translate = re(t.translate, 0, n), e.scale = re(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Lc(e, t, n, i) {
  e.min = re(t.min, n.min, i), e.max = re(t.max, n.max, i);
}
function ix(e, t, n, i) {
  Lc(e.x, t.x, n.x, i), Lc(e.y, t.y, n.y, i);
}
function rx(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const ox = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Rc = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Vc = Rc("applewebkit/") && !Rc("chrome/") ? Math.round : ht;
function Ic(e) {
  e.min = Vc(e.min), e.max = Vc(e.max);
}
function sx(e) {
  Ic(e.x), Ic(e.y);
}
function uh(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Ny(Mc(t), Mc(n), 0.2);
}
function ax(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const lx = ch({
  attachResizeListener: (e, t) => Ni(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), No = {
  current: void 0
}, dh = ch({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!No.current) {
      const e = new lx({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), No.current = e;
    }
    return No.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), no = bn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Fc(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function cx(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = Fc(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : Fc(e[r], null);
        }
      };
  };
}
function ux(...e) {
  return Xr.useCallback(cx(...e), e);
}
class dx extends Xr.Component {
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
function fx({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = at(), a = I(null), l = I({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Me(no), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = ux(a, u);
  return Gs(() => {
    const { width: f, height: m, top: p, left: g, right: x, bottom: b, direction: v } = l.current;
    if (t || s === !1 || !a.current || !f || !m)
      return;
    const w = v === "rtl", M = n === "left" ? w ? `right: ${x}` : `left: ${g}` : w ? `left: ${g}` : `right: ${x}`, A = i === "bottom" ? `bottom: ${b}` : `top: ${p}`;
    a.current.dataset.motionPopId = o;
    const D = document.createElement("style");
    c && (D.nonce = c);
    const N = r ?? document.head;
    return N.appendChild(D), D.sheet && D.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${f}px !important;
            height: ${m}px !important;
            ${M}px !important;
            ${A}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), N.contains(D) && N.removeChild(D);
    };
  }, [t]), h(dx, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : Xr.cloneElement(e, { ref: d }) });
}
const hx = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = zi(px), d = at(), f = I(n), m = I(i);
  Mi(() => {
    f.current = n, m.current = i;
  });
  let p = !0, g = pt(() => (p = !1, {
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
  return s && p && (g = { ...g }), pt(() => {
    u.forEach((x, b) => u.set(b, !1));
  }, [n]), Xr.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = h(fx, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), h($i.Provider, { value: g, children: e });
};
function px() {
  return /* @__PURE__ */ new Map();
}
function Oa(e = !0) {
  const t = Me($i);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = at();
  O(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = xe(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function mx() {
  return gx(Me($i));
}
function gx(e) {
  return e === null ? !0 : e.isPresent;
}
const ir = (e) => e.key || "";
function Oc(e) {
  const t = [];
  return gm.forEach(e, (n) => {
    ym(n) && t.push(n);
  }), t;
}
const _e = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = Oa(o), f = pt(() => Oc(e), [e]), m = o && !u ? [] : f.map(ir), p = I(!0), g = I(f), x = zi(() => /* @__PURE__ */ new Map()), b = I(/* @__PURE__ */ new Set()), [v, w] = F(f), [M, A] = F(f);
  Mi(() => {
    o && !u && !M.length && d?.();
  }, [u, o, M.length, d]), Mi(() => {
    p.current = !1, g.current = f;
    for (let P = 0; P < M.length; P++) {
      const S = ir(M[P]);
      m.includes(S) ? (x.delete(S), b.current.delete(S)) : x.get(S) !== !0 && x.set(S, !1);
    }
  }, [M, m.length, m.join("-")]);
  const D = [];
  if (f !== v) {
    let P = [...f], S = 0;
    for (const T of M) {
      const V = m.indexOf(ir(T));
      V === -1 ? (P.splice(S++, 0, T), D.push(T)) : S = V + D.length + 1;
    }
    return s === "wait" && D.length && (P = D), A(Oc(P)), w(f), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && M.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: N } = Me(ta);
  return h(K, { children: M.map((P) => {
    const S = ir(P), T = o && !u ? !1 : f === M || m.includes(S), V = () => {
      if (b.current.has(S))
        return;
      if (x.has(S))
        b.current.add(S), x.set(S, !0);
      else
        return;
      let W = !0;
      x.forEach((U) => {
        U || (W = !1);
      }), W && (N?.(), A(g.current), o && d?.(), i && i());
    };
    return h(hx, { isPresent: T, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: T ? void 0 : V, anchorX: a, anchorY: l, children: P }, S);
  }) });
}, fh = bn({ strict: !1 }), Bc = {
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
let zc = !1;
function yx() {
  if (zc)
    return;
  const e = {};
  for (const t in Bc)
    e[t] = {
      isEnabled: (n) => Bc[t].some((i) => !!n[i])
    };
  qf(e), zc = !0;
}
function hh() {
  return yx(), dy();
}
function xx(e) {
  const t = hh();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  qf(t);
}
const io = /* @__PURE__ */ bn({});
function bx(e, t) {
  if (to(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Ci(n) ? n : void 0,
      animate: Ci(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function wx(e) {
  const { initial: t, animate: n } = bx(e, Me(io));
  return pt(() => ({ initial: t, animate: n }), [$c(t), $c(n)]);
}
function $c(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Ba = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function ph(e, t, n) {
  for (const i in t)
    !Te(t[i]) && !Xf(i, n) && (e[i] = t[i]);
}
function vx({ transformTemplate: e }, t) {
  return pt(() => {
    const n = Ba();
    return Pa(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function kx(e, t) {
  const n = e.style || {}, i = {};
  return ph(i, n, e), Object.assign(i, vx(e, t)), i;
}
function Mx(e, t) {
  const n = {}, i = kx(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const mh = () => ({
  ...Ba(),
  attrs: {}
});
function Tx(e, t, n, i) {
  const r = pt(() => {
    const s = mh();
    return If(s, t, Zf(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    ph(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const Sx = /* @__PURE__ */ new Set([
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
function $r(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Sx.has(e);
}
function Ax(e, t) {
  return e.startsWith("on") ? !$r(e) : t?.(e) ?? !$r(e);
}
function Cx(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Te(e[s]) || (Ax(s, i) || n === !0 && $r(s) || !t && !$r(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const Nx = [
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
function za(e) {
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
      !!(Nx.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Px(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? za(e) ? Tx : Mx)(t, i, r, e), u = Cx(t, typeof e == "string", s, a), d = e !== qs ? { ...u, ...c, ref: n } : {}, { children: f } = t, m = pt(() => Te(f) ? f.get() : f, [f]);
  return xm(e, {
    ...d,
    children: m
  });
}
function Ex({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Dx(n, i, r, e),
    renderState: t()
  };
}
function Dx(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const f in s)
    r[f] = kr(s[f]);
  let { initial: o, animate: a } = e;
  const l = to(e), c = Hf(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !eo(d)) {
    const f = Array.isArray(d) ? d : [d];
    for (let m = 0; m < f.length; m++) {
      const p = ka(e, f[m]);
      if (p) {
        const { transitionEnd: g, transition: x, ...b } = p;
        for (const v in b) {
          let w = b[v];
          if (Array.isArray(w)) {
            const M = u ? w.length - 1 : 0;
            w = w[M];
          }
          w !== null && (r[v] = w);
        }
        for (const v in g)
          r[v] = g[v];
      }
    }
  }
  return r;
}
const gh = (e) => (t, n) => {
  const i = Me(io), r = Me($i), s = () => Ex(e, t, i, r);
  return n ? s() : zi(s);
}, Lx = /* @__PURE__ */ gh({
  scrapeMotionValuesFromProps: Fa,
  createRenderState: Ba
}), Rx = /* @__PURE__ */ gh({
  scrapeMotionValuesFromProps: Jf,
  createRenderState: mh
}), Vx = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Ix(e, t, n) {
  const i = I(n);
  Gs(() => {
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
const yh = bn({});
function Ln(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function Fx(e, t, n, i, r, s) {
  const { visualElement: o } = Me(io), a = Me(fh), l = Me($i), c = Me(no), u = c.reducedMotion, d = c.skipAnimations, f = I(null), m = I(!1);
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
  const p = f.current, g = Me(yh);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && Ox(f.current, n, r, g);
  const x = I(!1);
  Gs(() => {
    p && x.current && p.update(n, l);
  });
  const b = n[Cf], v = I(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return Mi(() => {
    m.current = !0, p && (x.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), v.current && p.animationState && p.animationState.animateChanges());
  }), O(() => {
    p && (!v.current && p.animationState && p.animationState.animateChanges(), v.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), v.current = !1), p.enteringChildren = void 0);
  }), p;
}
function Ox(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : xh(e.parent)), e.projection.setOptions({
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
function xh(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : xh(e.parent);
}
function Po(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && xx(i);
  const s = n ? n === "svg" : za(e), o = s ? Rx : Lx;
  function a(c, u) {
    let d;
    const f = {
      ...Me(no),
      ...c,
      layoutId: Bx(c)
    }, { isStatic: m, isValidProp: p } = f, g = wx(c), x = o(c, m);
    if (!m && typeof window < "u") {
      zx(f, i);
      const b = $x(f);
      d = b.MeasureLayout, g.visualElement = Fx(e, x, f, r, b.ProjectionNode, s);
    }
    return k(io.Provider, { value: g, children: [d && g.visualElement ? h(d, { visualElement: g.visualElement, ...f }) : null, Px(e, c, Ix(x, g.visualElement, u), x, m, t, s, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Ks(a);
  return l[Vx] = e, l;
}
function Bx({ layoutId: e }) {
  const t = Me(ta).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function zx(e, t) {
  const n = Me(fh).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? kn(!1, i, "lazy-strict-mode") : nt(!1, i, "lazy-strict-mode");
  }
}
function $x(e) {
  const t = hh(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function jx(e, t) {
  if (typeof Proxy > "u")
    return Po;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => Po(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && Qr(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, Po(o, void 0, e, t)), n.get(o))
  });
}
const Wx = (e, t) => t.isSVG ?? za(e) ? new yy(t) : new my(t, {
  allowProjection: e !== qs
});
class _x extends qt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = ky(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    eo(t) && (this.unmountControls = t.subscribe(this.node));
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
let Ux = 0;
class Hx extends qt {
  constructor() {
    super(...arguments), this.id = Ux++, this.isExitComplete = !1;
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
          const a = hn(this.node, s, o);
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
const Gx = {
  animation: {
    Feature: _x
  },
  exit: {
    Feature: Hx
  }
};
function Hi(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const qx = (e) => (t) => Ra(t) && e(t, Hi(t));
function bi(e, t, n, i) {
  return Ni(e, t, qx(n), i);
}
const bh = ({ current: e }) => e ? e.ownerDocument.defaultView : null, jc = (e, t) => Math.abs(e - t);
function Kx(e, t) {
  const n = jc(e.x, t.x), i = jc(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Wc = /* @__PURE__ */ new Set(["auto", "scroll"]);
class wh {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = rr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = Eo(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, x = Kx(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !x)
        return;
      const { point: b } = p, { timestamp: v } = ve;
      this.history.push({ ...b, timestamp: v });
      const { onStart: w, onMove: M } = this.handlers;
      g || (w && w(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), M && M(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = rr(g, this.transformPagePoint), ie.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: x, onSessionEnd: b, resumeAnimation: v } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && v && v(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const w = Eo(p.type === "pointercancel" ? this.lastMoveEventInfo : rr(g, this.transformPagePoint), this.history);
      this.startEvent && x && x(p, w), b && b(p, w);
    }, !Ra(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = Hi(t), c = rr(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = ve;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: f } = n;
    f && f(t, Eo(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = ji(bi(this.contextWindow, "pointermove", this.handlePointerMove, m), bi(this.contextWindow, "pointerup", this.handlePointerUp, m), bi(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Wc.has(i.overflowX) || Wc.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Et(this.updatePoint);
  }
}
function rr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function _c(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Eo({ point: e }, t) {
  return {
    point: e,
    delta: _c(e, vh(t)),
    offset: _c(e, Yx(t)),
    velocity: Xx(t, 0.1)
  };
}
function Yx(e) {
  return e[0];
}
function vh(e) {
  return e[e.length - 1];
}
function Xx(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = vh(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Xe(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Xe(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ et(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function Qx(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? re(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? re(n, e, i.max) : Math.min(e, n)), e;
}
function Uc(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Zx(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Uc(e.x, n, r),
    y: Uc(e.y, t, i)
  };
}
function Hc(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Jx(e, t) {
  return {
    x: Hc(e.x, t.x),
    y: Hc(e.y, t.y)
  };
}
function eb(e, t) {
  let n = 0.5;
  const i = We(e), r = We(t);
  return r > i ? n = /* @__PURE__ */ qn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ qn(e.min, e.max - r, t.min)), mt(0, 1, n);
}
function tb(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Cs = 0.35;
function nb(e = Cs) {
  return e === !1 ? e = 0 : e === !0 && (e = Cs), {
    x: Gc(e, "left", "right"),
    y: Gc(e, "top", "bottom")
  };
}
function Gc(e, t, n) {
  return {
    min: qc(e, t),
    max: qc(e, n)
  };
}
function qc(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const ib = /* @__PURE__ */ new WeakMap();
class rb {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = we(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (d) => {
      n && this.snapToCursor(Hi(d).point), this.stopAnimation();
    }, o = (d, f) => {
      const { drag: m, dragPropagation: p, onDragStart: g } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = U1(m), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = f, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), gt((b) => {
        let v = this.getAxisMotionValue(b).get() || 0;
        if (xt.test(v)) {
          const { projection: w } = this.visualElement;
          if (w && w.layout) {
            const M = w.layout.layoutBox[b];
            M && (v = We(M) * (parseFloat(v) / 100));
          }
        }
        this.originPoint[b] = v;
      }), g && ie.update(() => g(d, f), !1, !0), vs(this.visualElement, "transform");
      const { animationState: x } = this.visualElement;
      x && x.setActive("whileDrag", !0);
    }, a = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: g, onDrag: x } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: b } = f;
      if (p && this.currentDirection === null) {
        this.currentDirection = sb(b), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", f.point, b), this.updateAxis("y", f.point, b), this.visualElement.render(), x && ie.update(() => x(d, f), !1, !0);
    }, l = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f, this.stop(d, f), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new wh(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: bh(this.visualElement),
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
    if (!i || !or(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = Qx(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Ln(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Zx(i.layoutBox, t) : this.constraints = !1, this.elastic = nb(n), r !== this.constraints && !Ln(t) && i && this.constraints && !this.hasMutatedConstraints && gt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = tb(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Ln(t))
      return !1;
    const i = t.current;
    nt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = B1(i, r.root, this.visualElement.getTransformPagePoint());
    let o = Jx(r.layout.layoutBox, s);
    if (n) {
      const a = n(I1(o));
      this.hasMutatedConstraints = !!a, a && (o = Of(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = gt((u) => {
      if (!or(u, n, this.currentDirection))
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
    return vs(this.visualElement, t), i.start(Jr(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    gt((t) => this.getAxisMotionValue(t).stop());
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
    gt((n) => {
      const { drag: i } = this.getProps();
      if (!or(n, i, this.currentDirection))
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
    gt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = eb({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), gt((o) => {
      if (!or(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(re(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    ib.set(this.visualElement, this);
    const t = this.visualElement.current, n = bi(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), f = c.target, m = f !== t && X1(f);
      u && d && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Ln(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = ob(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ie.read(r);
    const a = Ni(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (gt((d) => {
        const f = this.getAxisMotionValue(d);
        f && (this.originPoint[d] += c[d].translate, f.set(f.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = Cs, dragMomentum: a = !0 } = t;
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
function Kc(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function ob(e, t, n) {
  const i = ac(e, Kc(n)), r = ac(t, Kc(n));
  return () => {
    i(), r();
  };
}
function or(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function sb(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class ab extends qt {
  constructor(t) {
    super(t), this.removeGroupControls = ht, this.removeListeners = ht, this.controls = new rb(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || ht;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Do = (e) => (t, n) => {
  e && ie.update(() => e(t, n), !1, !0);
};
class lb extends qt {
  constructor() {
    super(...arguments), this.removePointerDownListener = ht;
  }
  onPointerDown(t) {
    this.session = new wh(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: bh(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Do(t),
      onStart: Do(n),
      onMove: Do(i),
      onEnd: (s, o) => {
        delete this.session, r && ie.postRender(() => r(s, o));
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
let Lo = !1;
class cb extends bm {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), Lo && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Mr.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), Lo = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || ie.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), La.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Lo = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function kh(e) {
  const [t, n] = Oa(), i = Me(ta);
  return h(cb, { ...e, layoutGroup: i, switchLayoutGroup: Me(yh), isPresent: t, safeToRemove: n });
}
const ub = {
  pan: {
    Feature: lb
  },
  drag: {
    Feature: ab,
    ProjectionNode: dh,
    MeasureLayout: kh
  }
};
function Yc(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ie.postRender(() => s(t, Hi(t)));
}
class db extends qt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = G1(t, (n, i) => (Yc(this.node, i, "Start"), (r) => Yc(this.node, r, "End"))));
  }
  unmount() {
  }
}
class fb extends qt {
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
    this.unmount = ji(Ni(this.node.current, "focus", () => this.onFocus()), Ni(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Xc(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && ie.postRender(() => s(t, Hi(t)));
}
class hb extends qt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Z1(t, (r, s) => (Xc(this.node, s, "Start"), (o, { success: a }) => Xc(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Ns = /* @__PURE__ */ new WeakMap(), Ro = /* @__PURE__ */ new WeakMap(), pb = (e) => {
  const t = Ns.get(e.target);
  t && t(e);
}, mb = (e) => {
  e.forEach(pb);
};
function gb({ root: e, ...t }) {
  const n = e || document;
  Ro.has(n) || Ro.set(n, {});
  const i = Ro.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(mb, { root: e, ...t })), i[r];
}
function yb(e, t, n) {
  const i = gb(t);
  return Ns.set(e, n), i.observe(e), () => {
    Ns.delete(e), i.unobserve(e);
  };
}
const xb = {
  some: 0,
  all: 1
};
class bb extends qt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : xb[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), f = c ? u : d;
      f && f(l);
    };
    this.stopObserver = yb(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(wb(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function wb({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const vb = {
  inView: {
    Feature: bb
  },
  tap: {
    Feature: hb
  },
  focus: {
    Feature: fb
  },
  hover: {
    Feature: db
  }
}, kb = {
  layout: {
    ProjectionNode: dh,
    MeasureLayout: kh
  }
}, Mb = {
  ...Gx,
  ...vb,
  ...ub,
  ...kb
}, Tb = /* @__PURE__ */ jx(Mb, Wx);
function jr(e) {
  const t = zi(() => Dt(e)), { isStatic: n } = Me(no);
  if (n) {
    const [, i] = F(e);
    O(() => t.on("change", i), []);
  }
  return t;
}
function Mh(e, t) {
  const n = jr(t()), i = () => n.set(t());
  return i(), Mi(() => {
    const r = () => ie.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), Et(i);
    };
  }), n;
}
function Sb(e) {
  gi.current = [], e();
  const t = Mh(gi.current, e);
  return gi.current = void 0, t;
}
function Tr(e, t, n, i) {
  if (typeof e == "function")
    return Sb(e);
  const s = typeof t == "function" ? t : ly(t, n, i), o = Array.isArray(e) ? Qc(e, s) : Qc([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function Qc(e, t) {
  const n = zi(() => []);
  return Mh(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function ge() {
  !Ia.current && Gf();
  const [e] = F(Or.current);
  return process.env.NODE_ENV !== "production" && Qr(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function $a(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Th(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && $a(t) ? Aa(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function Ab(e, t, n) {
  return e * (t + 1) + n * t;
}
function Zc(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function Cb(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (yn(e, r), i--);
  }
}
function Nb(e, t, n, i, r, s) {
  Cb(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: re(r, s, i[o]),
      easing: /* @__PURE__ */ Hd(n, o)
    });
}
function Pb(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Eb(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Db = "easeInOut", Vo = 20;
function Lb(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, f = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, d);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, Zc(d, p.at, u, c));
      continue;
    }
    let [g, x, b = {}] = p;
    b.at !== void 0 && (d = Zc(d, b.at, u, c));
    let v = 0;
    const w = (M, A, D, N = 0, P = 0) => {
      const S = Rb(M), { delay: T = 0, times: V = uf(S), type: W = t.type || "keyframes", repeat: U, repeatType: ae, repeatDelay: $ = 0, ...ee } = A;
      let { ease: Y = t.ease || "easeOut", duration: _ } = A;
      const H = typeof T == "function" ? T(N, P) : T, Ce = S.length, Re = wa(W) ? W : r?.[W || "keyframes"];
      if (Ce <= 2 && Re) {
        let kt = 100;
        if (Ce === 2 && Fb(S)) {
          const Kt = S[1] - S[0];
          kt = Math.abs(Kt);
        }
        const Mt = {
          ...t,
          ...ee
        };
        _ !== void 0 && (Mt.duration = /* @__PURE__ */ Xe(_));
        const Tt = of(Mt, kt, Re);
        Y = Tt.ease, _ = Tt.duration;
      }
      _ ?? (_ = s);
      const Ne = d + H;
      V.length === 1 && V[0] === 0 && (V[1] = 1);
      const Ft = V.length - S.length;
      if (Ft > 0 && cf(V, Ft), S.length === 1 && S.unshift(null), U && kn(U < Vo, `Sequence segments can't repeat ${U} times — ignoring repeat option. Use a value below ${Vo} or apply repeat at the sequence level instead.`), U && U < Vo) {
        const kt = _ > 0 ? $ / _ : 0;
        _ = Ab(_, U, $);
        const Mt = [...S], Tt = [...V];
        Y = Array.isArray(Y) ? [...Y] : [Y];
        const Kt = [...Y], Yi = ae === "reverse" || ae === "mirror";
        let ni = Mt, Tn = Kt;
        Yi && (ni = [...Mt].reverse(), ae === "reverse" && (Tn = [...Kt].reverse().map((it) => typeof it == "function" ? /* @__PURE__ */ sa(it) : it)));
        for (let it = 0; it < U; it++) {
          const ii = Yi && it % 2 === 0, ri = ii ? ni : Mt, Xi = ii ? Tn : Kt, Sn = (it + 1) * (1 + kt);
          kt > 0 && (S.push(S[S.length - 1]), V.push(Sn), Y.push("linear")), S.push(...ri);
          for (let Ze = 0; Ze < ri.length; Ze++)
            V.push(Tt[Ze] + Sn), Y.push(Ze === 0 ? "linear" : /* @__PURE__ */ Hd(Xi, Ze - 1));
        }
        Pb(V, U, kt);
      }
      const Mn = Ne + _;
      Nb(D, S, Y, V, Ne, Mn), v = Math.max(H + _, v), f = Math.max(Mn, f);
    };
    if (Te(g)) {
      const M = Jc(g, a);
      w(x, b, eu("default", M));
    } else {
      const M = Th(g, x, i, l), A = M.length;
      for (let D = 0; D < A; D++) {
        x = x, b = b;
        const N = M[D], P = Jc(N, a);
        for (const S in x)
          w(x[S], Vb(b, S), eu(S, P), D, A);
      }
    }
    u = d, d += v;
  }
  return a.forEach((m, p) => {
    for (const g in m) {
      const x = m[g];
      x.sort(Eb);
      const b = [], v = [], w = [];
      for (let N = 0; N < x.length; N++) {
        const { at: P, value: S, easing: T } = x[N];
        b.push(S), v.push(/* @__PURE__ */ qn(0, f, P)), w.push(T || "easeOut");
      }
      v[0] !== 0 && (v.unshift(0), b.unshift(b[0]), w.unshift(Db)), v[v.length - 1] !== 1 && (v.push(1), b.push(null)), o.has(p) || o.set(p, {
        keyframes: {},
        transition: {}
      });
      const M = o.get(p);
      M.keyframes[g] = b;
      const { type: A, ...D } = t;
      M.transition[g] = {
        ...D,
        duration: f,
        ease: w,
        times: v,
        ...n
      };
    }
  }), o;
}
function Jc(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function eu(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function Rb(e) {
  return Array.isArray(e) ? e : [e];
}
function Vb(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const Ib = (e) => typeof e == "number", Fb = (e) => e.every(Ib);
function Ob(e, t) {
  return Te(e) || typeof e == "number" || typeof e == "string" && !$a(t);
}
function Sh(e, t, n, i) {
  const r = [];
  if (Ob(e, t))
    r.push(ah(e, $a(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = Th(e, t, i), o = s.length;
    nt(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...W1(l, t, c, Uf.get(l))) : r.push(...Rf(g1(l) ?? _1, l, t, c));
    }
  }
  return r;
}
function Bb(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Dt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return Lb(r, t, n, { spring: Ai }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Sh(l, o, a));
  }), i;
}
function zb(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function $b(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), zb(s)) {
      const { onComplete: f, ...m } = o || {};
      typeof f == "function" && (c = f), l = Bb(s, { ...u, ...m }, t);
    } else {
      const { onComplete: f, ...m } = a || {};
      typeof f == "function" && (c = f), l = Sh(s, o, { ...u, ...m }, t);
    }
    const d = new W0(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      yn(t.animations, d);
    })), d;
  }
  return r;
}
const Hn = Object.assign($b(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: m1,
  removeEffect: Df
}), G = Tb;
function ja(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function m6(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Ah(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Zn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Ah(t);
}
function Ch(e, t = Date.now()) {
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
function Wa(e, t = !1) {
  if (e < 0) return `-${Wa(-e, t)}`;
  const n = e / 25.4, i = [16, 64].find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < 1.6 ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function Nh(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => Wa(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function g6(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Je(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const jb = typeof window > "u" ? O : qe, Wb = se.out;
function _a(e) {
  const t = I(null), [n, i] = F(0), [r, s] = F(!1), [o, a] = F(e), l = I(e);
  l.current !== e && (l.current = e, o && a(!1)), jb(() => {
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
    transition: { duration: c ? 0 : Z.settle, ease: Wb },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const _b = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Wr(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function Ub({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  O(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ h("span", { "aria-hidden": "true", className: t, children: Zn(r) });
}
function Ph({ open: e }) {
  const t = ge() === !0;
  return /* @__PURE__ */ h(
    G.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Z.tick, ease: se.out },
      children: /* @__PURE__ */ h(J, { name: "chevron-down" })
    }
  );
}
function Eh({ open: e, id: t, className: n, children: i }) {
  const r = _a(e);
  return /* @__PURE__ */ h(G.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function Hb(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Wr(e, Date.now()))} seconds`;
  const n = Wr(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Dh({ step: e, defaultOpen: t }) {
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
        className: q(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          o ? "bg-fail-wash" : s ? "bg-accent-wash" : "bg-transparent",
          c && !o && !s && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: q("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ h(J, { name: _b[e.status] }) }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: q("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ h(Ub, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Zn(Wr(e, Date.now())) }),
          c ? /* @__PURE__ */ h(Ph, { open: n }) : null,
          /* @__PURE__ */ h("span", { className: "sr-only", children: Hb(e) })
        ]
      }
    ),
    /* @__PURE__ */ k(Eh, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function Gb(e) {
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
function qb({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = at();
  O(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + Wr(a, Date.now()), 0);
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
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ h(J, { name: "dots" }) }),
          /* @__PURE__ */ k("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ k("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ h("span", { "aria-hidden": "true", children: "· " }),
            Zn(s)
          ] }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ h(Ph, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ h(Eh, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ h(Dh, { step: o }, o.id)) })
  ] });
}
function Kb({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ h("div", { className: "flex flex-col gap-[2px]", children: Gb(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ h(qb, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ h(Dh, { step: n.step }, n.step.id)
  ) });
}
function Yb({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ k("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ k("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(J, { name: "check" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ k("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(J, { name: "xmark" }) }),
      /* @__PURE__ */ k("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ k("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ h("span", { className: q("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ h(J, { name: "warning" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ h("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function Xb({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return O(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ h(K, { children: Zn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function y6({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? ja(e.revision) : null,
    n ? /* @__PURE__ */ h(Xb, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Ah(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ k("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(J, { name: "check" }) }) : n ? null : /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(J, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ k("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ k("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ h(Kb, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ h(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ h(Yb, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function tu(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Pi = oo(/[A-Za-z]/), Ua = oo(/[\dA-Za-z]/);
function Qb(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function jn(e) {
  return e !== null && e < -2;
}
function Qe(e) {
  return e !== null && (e < 0 || e === 32);
}
function At(e) {
  return e === -2 || e === -1 || e === 32;
}
const ro = oo(new RegExp("\\p{P}|\\p{S}", "u")), xn = oo(/\s/);
function oo(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function Zb(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const so = (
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
      return n2;
    if (typeof e == "function")
      return ao(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Jb(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        e2(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return t2(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Jb(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = so(e[n]);
  return ao(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function e2(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return ao(n);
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
function t2(e) {
  return ao(t);
  function t(n) {
    return n && n.type === e;
  }
}
function ao(e) {
  return t;
  function t(n, i, r) {
    return !!(i2(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function n2() {
  return !0;
}
function i2(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Lh = [], r2 = !0, wi = !1, Ps = "skip";
function Rh(e, t, n, i) {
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
  const c = so(s), u = r ? 1 : -1;
  d(e, void 0, [])();
  function d(f, m, p) {
    const g = (
      /** @type {Record<string, unknown>} */
      f && typeof f == "object" ? f : {}
    );
    if (typeof g.type == "string") {
      const b = (
        // `hast`
        typeof g.tagName == "string" ? g.tagName : (
          // `xast`
          typeof g.name == "string" ? g.name : void 0
        )
      );
      Object.defineProperty(x, "name", {
        value: "node (" + (f.type + (b ? "<" + b + ">" : "")) + ")"
      });
    }
    return x;
    function x() {
      const b = !s || c(f, m, p[p.length - 1] || void 0);
      let v = Lh;
      if (a && b && (v = nu(a(f, p, m)), v[0] === wi))
        return v;
      if ("children" in f && f.children) {
        const w = (
          /** @type {UnistParent} */
          f
        );
        if (w.children && v[0] !== Ps) {
          let M = (r ? -1 : w.children.length) + u;
          const A = [...p, w];
          for (; M > -1 && M < w.children.length; ) {
            const D = w.children[M], N = d(D, M, A)();
            if (N[0] === wi)
              return N;
            M = typeof N[1] == "number" ? N[1] : M + u;
          }
        }
      }
      if (l && b) {
        const w = nu(l(f, p, m));
        if (w[0] === Ps)
          throw new Error(
            "Unexpected value `" + w[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (w[0] === wi || typeof w[1] == "number")
          return w;
      }
      return v;
    }
  }
}
function nu(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [r2, e] : e == null ? Lh : [e];
}
function o2(e, t, n) {
  const r = so((n || {}).ignore || []), s = s2(t);
  let o = -1;
  for (; ++o < s.length; )
    Rh(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return Ps;
  }
  function l(c, u, d) {
    const f = u[u.length - 1], m = s[o][0], p = s[o][1];
    let g = 0, x = !1, b = [];
    m.lastIndex = 0;
    let v = m.exec(c.value);
    for (; v; ) {
      const M = v.index, A = {
        index: v.index,
        input: v.input,
        stack: [...u, c]
      };
      let D = p(...v, A);
      if (typeof D == "string" && (D = D.length > 0 ? { type: "text", value: D } : void 0), D === !1)
        m.lastIndex = M + 1;
      else {
        if (g !== M && w({ type: "text", value: c.value.slice(g, M) }), Array.isArray(D))
          for (const N of D) w(N);
        else D && w(D);
        g = M + v[0].length, x = !0;
      }
      if (!m.global)
        break;
      v = m.exec(c.value);
    }
    return x ? (g < c.value.length && w({ type: "text", value: c.value.slice(g) }), f.children.splice(d, 1, ...b)) : b = [c], d + b.length;
    function w(M) {
      const A = b[b.length - 1];
      A && A.type === "text" && M.type === "text" ? A.value += M.value : b.push(M);
    }
  }
}
function s2(e) {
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
    t.push([a2(r[0]), l2(r[1])]);
  }
  return t;
}
function a2(e) {
  return typeof e == "string" ? new RegExp(Zb(e), "g") : e;
}
function l2(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Io = "phrasing", Fo = ["autolink", "link", "image", "label"];
function c2() {
  return {
    transforms: [g2],
    enter: {
      literalAutolink: d2,
      literalAutolinkEmail: Oo,
      literalAutolinkHttp: Oo,
      literalAutolinkWww: Oo
    },
    exit: {
      literalAutolink: m2,
      literalAutolinkEmail: p2,
      literalAutolinkHttp: f2,
      literalAutolinkWww: h2
    }
  };
}
function u2() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Io,
        notInConstruct: Fo
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Io,
        notInConstruct: Fo
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Io,
        notInConstruct: Fo
      }
    ]
  };
}
function d2(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Oo(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function f2(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function h2(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function p2(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function m2(e) {
  this.exit(e);
}
function g2(e) {
  o2(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, y2],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, x2]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function y2(e, t, n, i, r) {
  let s = "";
  if (!Vh(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !b2(n)))
    return !1;
  const o = w2(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function x2(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Vh(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function b2(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function w2(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = tu(e, "(");
  let s = tu(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function Vh(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || xn(n) || ro(n)) && (!t || n !== 47);
}
function Gi(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Ih.peek = P2;
function v2() {
  this.buffer();
}
function k2(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function M2() {
  this.buffer();
}
function T2(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function S2(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Gi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function A2(e) {
  this.exit(e);
}
function C2(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Gi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function N2(e) {
  this.exit(e);
}
function P2() {
  return "[";
}
function Ih(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function E2() {
  return {
    enter: {
      gfmFootnoteCallString: v2,
      gfmFootnoteCall: k2,
      gfmFootnoteDefinitionLabelString: M2,
      gfmFootnoteDefinition: T2
    },
    exit: {
      gfmFootnoteCallString: S2,
      gfmFootnoteCall: A2,
      gfmFootnoteDefinitionLabelString: C2,
      gfmFootnoteDefinition: N2
    }
  };
}
function D2(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Ih },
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
        t ? Fh : L2
      )
    )), c(), l;
  }
}
function L2(e, t, n) {
  return t === 0 ? e : Fh(e, t, n);
}
function Fh(e, t, n) {
  return (n ? "" : "    ") + e;
}
const R2 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Ha.attention = B2;
Ha.peek = z2;
function V2() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: F2 },
    exit: { strikethrough: O2 }
  };
}
function I2() {
  return {
    handlers: { delete: Ha },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: R2
      }
    ]
  };
}
function F2(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function O2(e) {
  this.exit(e);
}
function Ha(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function B2() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function z2() {
  return "~";
}
function $2(e) {
  return e.length;
}
function j2(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || $2, s = [], o = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const g = [], x = [];
    let b = -1;
    for (e[u].length > c && (c = e[u].length); ++b < e[u].length; ) {
      const v = W2(e[u][b]);
      if (n.alignDelimiters !== !1) {
        const w = r(v);
        x[b] = w, (l[b] === void 0 || w > l[b]) && (l[b] = w);
      }
      g.push(v);
    }
    o[u] = g, a[u] = x;
  }
  let d = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++d < c; )
      s[d] = iu(i[d]);
  else {
    const g = iu(i);
    for (; ++d < c; )
      s[d] = g;
  }
  d = -1;
  const f = [], m = [];
  for (; ++d < c; ) {
    const g = s[d];
    let x = "", b = "";
    g === 99 ? (x = ":", b = ":") : g === 108 ? x = ":" : g === 114 && (b = ":");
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
    const g = o[u], x = a[u], b = n.fillRows === !1 ? Math.max(1, o[u === 1 ? 0 : u].length) : c;
    d = -1;
    const v = [];
    for (; ++d < b; ) {
      const w = g[d] || "";
      let M = "", A = "";
      if (n.alignDelimiters !== !1) {
        const D = l[d] - (x[d] || 0), N = s[d];
        if (N === 114)
          M = " ".repeat(D);
        else if (N === 99) {
          const P = D / 2;
          D % 2 ? (M = " ".repeat(P + 0.5), A = " ".repeat(P - 0.5)) : (M = " ".repeat(P), A = M);
        } else
          A = " ".repeat(D);
      }
      n.delimiterStart !== !1 && !d && v.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && w === "") && (n.delimiterStart !== !1 || d) && v.push(" "), n.alignDelimiters !== !1 && v.push(M), v.push(w), n.alignDelimiters !== !1 && v.push(A), n.padding !== !1 && v.push(" "), (n.delimiterEnd !== !1 || d !== b - 1) && v.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? v.join("").replace(/ +$/, "") : v.join("")
    );
  }
  return p.join(`
`);
}
function W2(e) {
  return e == null ? "" : String(e);
}
function iu(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function _2(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    U2
  );
  return r(), o;
}
function U2(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function H2(e, t) {
  return ru(e, t.inConstruct, !0) && !ru(e, t.notInConstruct, !1);
}
function ru(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function ou(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && H2(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function G2(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function q2(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function K2(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function Y2(e, t, n, i) {
  const r = K2(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (q2(e, n)) {
    const d = n.enter("codeIndented"), f = n.indentLines(s, X2);
    return d(), f;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(G2(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function X2(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Ga(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Q2(e, t, n, i) {
  const r = Ga(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function Z2(e) {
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
function _r(e) {
  if (e === null || Qe(e) || xn(e))
    return 1;
  if (ro(e))
    return 2;
}
function Ur(e, t, n) {
  const i = _r(e), r = _r(t);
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
Oh.peek = J2;
function Oh(e, t, n, i) {
  const r = Z2(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Ur(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Ei(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Ur(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + Ei(d));
  const m = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + m;
}
function J2(e, t, n) {
  return n.options.emphasis || "*";
}
function Bh(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), Rh(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const ew = {};
function qa(e, t) {
  const n = ew, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return zh(e, i, r);
}
function zh(e, t, n) {
  if (tw(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return su(e.children, t, n);
  }
  return Array.isArray(e) ? su(e, t, n) : "";
}
function su(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = zh(e[r], t, n);
  return i.join("");
}
function tw(e) {
  return !!(e && typeof e == "object");
}
function nw(e, t) {
  let n = !1;
  return Bh(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, wi;
  }), !!((!e.depth || e.depth < 3) && qa(e) && (t.options.setext || n));
}
function iw(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (nw(e, n)) {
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
  return /^[\t ]/.test(c) && (c = Ei(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
$h.peek = rw;
function $h(e) {
  return e.value || "";
}
function rw() {
  return "<";
}
jh.peek = ow;
function jh(e, t, n, i) {
  const r = Ga(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function ow() {
  return "!";
}
Wh.peek = sw;
function Wh(e, t, n, i) {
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
function sw() {
  return "!";
}
_h.peek = aw;
function _h(e, t, n) {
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
function aw() {
  return "`";
}
function Uh(e, t) {
  const n = qa(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Hh.peek = lw;
function Hh(e, t, n, i) {
  const r = Ga(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (Uh(e, n)) {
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
function lw(e, t, n) {
  return Uh(e, n) ? "<" : "[";
}
Gh.peek = cw;
function Gh(e, t, n, i) {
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
function cw() {
  return "[";
}
function Ka(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function uw(e) {
  const t = Ka(e), n = e.options.bulletOther;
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
function dw(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function qh(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function fw(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? dw(n) : Ka(n);
  const a = e.ordered ? o === "." ? ")" : "." : uw(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), qh(n) === o && u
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
function hw(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function pw(e, t, n, i) {
  const r = hw(n);
  let s = n.bulletCurrent || Ka(n);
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
function mw(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const gw = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  so([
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
function yw(e, t, n, i) {
  return (e.children.some(function(o) {
    return gw(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function xw(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Kh.peek = bw;
function Kh(e, t, n, i) {
  const r = xw(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Ur(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Ei(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Ur(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + Ei(d));
  const m = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + m;
}
function bw(e, t, n) {
  return n.options.strong || "*";
}
function ww(e, t, n, i) {
  return n.safe(e.value, i);
}
function vw(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function kw(e, t, n) {
  const i = (qh(n) + (n.options.ruleSpaces ? " " : "")).repeat(vw(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Es = {
  blockquote: _2,
  break: ou,
  code: Y2,
  definition: Q2,
  emphasis: Oh,
  hardBreak: ou,
  heading: iw,
  html: $h,
  image: jh,
  imageReference: Wh,
  inlineCode: _h,
  link: Hh,
  linkReference: Gh,
  list: fw,
  listItem: pw,
  paragraph: mw,
  root: yw,
  strong: Kh,
  text: ww,
  thematicBreak: kw
};
function Mw() {
  return {
    enter: {
      table: Tw,
      tableData: au,
      tableHeader: au,
      tableRow: Aw
    },
    exit: {
      codeText: Cw,
      table: Sw,
      tableData: Bo,
      tableHeader: Bo,
      tableRow: Bo
    }
  };
}
function Tw(e) {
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
function Sw(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Aw(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Bo(e) {
  this.exit(e);
}
function au(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Cw(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Nw));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Nw(e, t) {
  return t === "|" ? t : e;
}
function Pw(e) {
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
    join: [Ew],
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
  function o(m, p, g, x) {
    const b = u(m, g, x), v = b[0];
    if (v) {
      let w = m.align ? m.align.length : 0, M = -1;
      if (!w)
        for (; ++M < b.length; )
          b[M].length > w && (w = b[M].length);
      for (; v.length < w; ) v.push("");
    }
    return c(b, m.align);
  }
  function a(m, p, g, x) {
    const b = d(m, g, x), v = c([b]);
    return v.slice(0, v.indexOf(`
`));
  }
  function l(m, p, g, x) {
    const b = g.enter("tableCell"), v = g.enter("phrasing"), w = g.containerPhrasing(m, {
      ...x,
      before: s,
      after: s
    });
    return v(), b(), w;
  }
  function c(m, p) {
    return j2(m, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function u(m, p, g) {
    const { children: x } = m;
    let b = -1;
    const v = [], w = p.enter("table");
    for (; ++b < x.length; )
      v[b] = d(x[b], p, g);
    return w(), v;
  }
  function d(m, p, g) {
    const { children: x } = m;
    let b = -1;
    const v = [], w = p.enter("tableRow");
    for (; ++b < x.length; )
      v[b] = l(x[b], m, p, g);
    return w(), v;
  }
  function f(m, p, g) {
    const x = Es.inlineCode(m, p, g);
    if (!g.stack.includes("tableCell")) return x;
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
function Ew(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Dw(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Dw(e, t) {
  let n = !1;
  return Bh(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, wi;
  }), !!((!e.depth || e.depth < 3) && qa(e) && (t.options.setext || n));
}
function Lw() {
  return {
    exit: {
      taskListCheckValueChecked: lu,
      taskListCheckValueUnchecked: lu,
      paragraph: Vw
    }
  };
}
function Rw() {
  return {
    handlers: { paragraph: Iw },
    join: [Fw]
  };
}
function lu(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Vw(e) {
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
function Iw(e, t, n, i) {
  if (!t || t.type !== "listItem" || Yh(t) !== e)
    return Es.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = Es.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function Fw(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Yh(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Yh(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Ow() {
  return [
    c2(),
    E2(),
    V2(),
    Mw(),
    Lw()
  ];
}
function Bw(e) {
  return {
    extensions: [
      u2(),
      D2(e),
      I2(),
      Pw(e),
      Rw()
    ]
  };
}
function Sr(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const cu = {}.hasOwnProperty;
function zw(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    $w(t, e[n]);
  return t;
}
function $w(e, t) {
  let n;
  for (n in t) {
    const r = (cu.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        cu.call(r, o) || (r[o] = []);
        const a = s[o];
        jw(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function jw(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Sr(e, 0, 0, i);
}
const Ww = {
  tokenize: Kw,
  partial: !0
}, Xh = {
  tokenize: Yw,
  partial: !0
}, Qh = {
  tokenize: Xw,
  partial: !0
}, Zh = {
  tokenize: Qw,
  partial: !0
}, _w = {
  tokenize: Zw,
  partial: !0
}, Jh = {
  name: "wwwAutolink",
  tokenize: Gw,
  previous: tp
}, ep = {
  name: "protocolAutolink",
  tokenize: qw,
  previous: np
}, It = {
  name: "emailAutolink",
  tokenize: Hw,
  previous: ip
}, vt = {};
function Uw() {
  return {
    text: vt
  };
}
let en = 48;
for (; en < 123; )
  vt[en] = It, en++, en === 58 ? en = 65 : en === 91 && (en = 97);
vt[43] = It;
vt[45] = It;
vt[46] = It;
vt[95] = It;
vt[72] = [It, ep];
vt[104] = [It, ep];
vt[87] = [It, Jh];
vt[119] = [It, Jh];
function Hw(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !Ds(d) || !ip.call(i, i.previous) || Ya(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return Ds(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(_w, u, c)(d) : d === 45 || d === 95 || Ua(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && Pi(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function Gw(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !tp.call(i, i.previous) || Ya(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Ww, e.attempt(Xh, e.attempt(Qh, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function qw(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(d) {
    return (d === 72 || d === 104) && np.call(i, i.previous) && !Ya(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (Pi(d) && r.length < 5)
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
    return d === null || Qb(d) || Qe(d) || xn(d) || ro(d) ? n(d) : e.attempt(Xh, e.attempt(Qh, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function Kw(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function Yw(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(Zh, l, a)(c) : c === null || Qe(c) || xn(c) || c !== 45 && ro(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function Xw(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(Zh, t, s)(o) : o === null || Qe(o) || xn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function Qw(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Qe(a) || xn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Qe(a) || xn(a) ? t(a) : i(a);
  }
  function s(a) {
    return Pi(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : Pi(a) ? (e.consume(a), o) : n(a);
  }
}
function Zw(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Ua(s) ? n(s) : t(s);
  }
}
function tp(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Qe(e);
}
function np(e) {
  return !Pi(e);
}
function ip(e) {
  return !(e === 47 || Ds(e));
}
function Ds(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Ua(e);
}
function Ya(e) {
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
function Jw(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function Ct(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return At(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return At(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const ev = {
  partial: !0,
  tokenize: tv
};
function tv(e, t, n) {
  return i;
  function i(s) {
    return At(s) ? Ct(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || jn(s) ? t(s) : n(s);
  }
}
const nv = {
  tokenize: uv,
  partial: !0
};
function iv() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: av,
        continuation: {
          tokenize: lv
        },
        exit: cv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: sv
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: rv,
        resolveTo: ov
      }
    }
  };
}
function rv(e, t, n) {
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
    const c = Gi(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function ov(e, t) {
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
function sv(e, t, n) {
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
      d === null || d === 91 || Qe(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const f = e.exit("gfmFootnoteCallString");
      return r.includes(Gi(i.sliceSerialize(f))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return Qe(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), s++, c) : c(d);
  }
}
function av(e, t, n) {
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
      p === null || p === 91 || Qe(p)
    )
      return n(p);
    if (p === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = Gi(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
    }
    return Qe(p) || (a = !0), o++, e.consume(p), p === 92 ? d : u;
  }
  function d(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), o++, u) : u(p);
  }
  function f(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(s) || r.push(s), Ct(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function lv(e, t, n) {
  return e.check(ev, t, e.attempt(nv, t, n));
}
function cv(e) {
  e.exit("gfmFootnoteDefinition");
}
function uv(e, t, n) {
  const i = this;
  return Ct(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function dv(e) {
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
            m && Sr(f, f.length, 0, Jw(m, o.slice(c + 1, l), a)), Sr(f, f.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), Sr(o, c - 1, l - c + 3, f), l = c + f.length - 2;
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
      const g = _r(c);
      if (p === 126)
        return d > 1 ? l(p) : (o.consume(p), d++, m);
      if (d < 2 && !n) return l(p);
      const x = o.exit("strikethroughSequenceTemporary"), b = _r(p);
      return x._open = !b || b === 2 && !!g, x._close = !g || g === 2 && !!b, a(p);
    }
  }
}
class fv {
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
    hv(this, t, n, i);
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
function hv(e, t, n, i) {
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
function pv(e, t) {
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
function mv() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: gv,
        resolveAll: yv
      }
    }
  };
}
function gv(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(T) {
    let V = i.events.length - 1;
    for (; V > -1; ) {
      const {
        type: ae
      } = i.events[V][1];
      if (ae === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ae === "linePrefix")
        V--;
      else
        break;
    }
    const W = V > -1 ? i.events[V][1].type : null, U = W === "tableHead" || W === "tableRow" ? D : l;
    return U === D && i.parser.lazy[i.now().line] ? n(T) : U(T);
  }
  function l(T) {
    return e.enter("tableHead"), e.enter("tableRow"), c(T);
  }
  function c(T) {
    return T === 124 || (o = !0, s += 1), u(T);
  }
  function u(T) {
    return T === null ? n(T) : jn(T) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(T), e.exit("lineEnding"), m) : n(T) : At(T) ? Ct(e, u, "whitespace")(T) : (s += 1, o && (o = !1, r += 1), T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(T)));
  }
  function d(T) {
    return T === null || T === 124 || Qe(T) ? (e.exit("data"), u(T)) : (e.consume(T), T === 92 ? f : d);
  }
  function f(T) {
    return T === 92 || T === 124 ? (e.consume(T), d) : d(T);
  }
  function m(T) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(T) : (e.enter("tableDelimiterRow"), o = !1, At(T) ? Ct(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(T) : p(T));
  }
  function p(T) {
    return T === 45 || T === 58 ? x(T) : T === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), g) : A(T);
  }
  function g(T) {
    return At(T) ? Ct(e, x, "whitespace")(T) : x(T);
  }
  function x(T) {
    return T === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), b) : T === 45 ? (s += 1, b(T)) : T === null || jn(T) ? M(T) : A(T);
  }
  function b(T) {
    return T === 45 ? (e.enter("tableDelimiterFiller"), v(T)) : A(T);
  }
  function v(T) {
    return T === 45 ? (e.consume(T), v) : T === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), w) : (e.exit("tableDelimiterFiller"), w(T));
  }
  function w(T) {
    return At(T) ? Ct(e, M, "whitespace")(T) : M(T);
  }
  function M(T) {
    return T === 124 ? p(T) : T === null || jn(T) ? !o || r !== s ? A(T) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(T)) : A(T);
  }
  function A(T) {
    return n(T);
  }
  function D(T) {
    return e.enter("tableRow"), N(T);
  }
  function N(T) {
    return T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), N) : T === null || jn(T) ? (e.exit("tableRow"), t(T)) : At(T) ? Ct(e, N, "whitespace")(T) : (e.enter("data"), P(T));
  }
  function P(T) {
    return T === null || T === 124 || Qe(T) ? (e.exit("data"), N(T)) : (e.consume(T), T === 92 ? S : P);
  }
  function S(T) {
    return T === 92 || T === 124 ? (e.consume(T), P) : P(T);
  }
}
function yv(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const f = new fv();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (uu(f, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, f.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, d = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, f.add(n, 0, [["enter", u, t]])), r = p.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], d = sr(f, t, s, r, void 0, d), s = [0, 0, 0, 0]), o[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], d = sr(f, t, s, r, void 0, d)), s = o, o = [s[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], d = sr(f, t, s, r, n, d)) : o[1] !== 0 && (d = sr(f, t, o, r, n, d)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && uu(f, t, l, c, u), f.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = pv(t.events, n));
  }
  return e;
}
function sr(e, t, n, i, r, s) {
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
        const p = n[2] + 1, g = n[3] - n[2] - 1;
        e.add(p, g, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", d, t]]);
  }
  return r !== void 0 && (s.end = Object.assign({}, Rn(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function uu(e, t, n, i, r) {
  const s = [], o = Rn(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function Rn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const xv = {
  name: "tasklistCheck",
  tokenize: wv
};
function bv() {
  return {
    text: {
      91: xv
    }
  };
}
function wv(e, t, n) {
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
    return Qe(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return jn(l) ? t(l) : At(l) ? e.check({
      tokenize: vv
    }, t, n)(l) : n(l);
  }
}
function vv(e, t, n) {
  return Ct(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function kv(e) {
  return zw([
    Uw(),
    iv(),
    dv(e),
    mv(),
    bv()
  ]);
}
const Mv = {};
function Tv(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Mv, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(kv(n)), s.push(Ow()), o.push(Bw(n));
}
const Sv = ["img"], Av = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ h("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ h("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ h("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ h("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ h("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ h("code", { className: q("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ h("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ h("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ h("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ h("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ h("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, Cv = [Tv];
function x6({ content: e, streaming: t = !1 }) {
  const n = pt(
    () => /* @__PURE__ */ h(
      wm,
      {
        skipHtml: !0,
        remarkPlugins: Cv,
        disallowedElements: Sv,
        components: Av,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ h("div", { className: q(t && "md-streaming"), children: n });
}
const Nv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Pv(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Ev({ children: e }) {
  return /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function b6({ spec: e }) {
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ h("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ k("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ h(J, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ k("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ h("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ k("div", { children: [
          /* @__PURE__ */ k("dt", { className: "sr-only", children: [
            Je(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ h("dd", { children: /* @__PURE__ */ k("details", { className: "group", children: [
            /* @__PURE__ */ k("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 break-words", children: Je(t.name) }),
              /* @__PURE__ */ k("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ k("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ h(J, { name: "chevron-down" }) })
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
                Je(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = Pv(t);
        return /* @__PURE__ */ k(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ h("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Je(t.name) }),
              /* @__PURE__ */ k("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ h("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: Nv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ h(Ev, { children: "Done when" }),
        /* @__PURE__ */ h("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ h("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null
    ] })
  ] });
}
function Dv(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function w6({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((u) => t.includes(u)) : o, l = Dv(e), c = e.provisional && n;
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ k("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ h(J, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ k("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Je(e.name) }),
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
function v6(e) {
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
function k6({ designs: e, onChoose: t }) {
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
const Lv = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Rv = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, be = Ks(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ k(
    "button",
    {
      ref: c,
      type: a,
      className: q(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        Lv[t],
        t !== "accent" && "disabled:opacity-50",
        Rv[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ h(J, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ h(J, { name: r }) : null
      ]
    }
  );
});
function lo({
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
      className: q(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ h(J, { name: e }),
        /* @__PURE__ */ h("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const Vv = se.out;
function Ls({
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
  }, g = (x) => {
    x !== n && (Gn("toggle"), i(x));
  };
  return /* @__PURE__ */ h(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (x) => {
        x.currentTarget.contains(x.relatedTarget) || u(null);
      },
      className: q(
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
          onClick: () => g(x.value),
          onKeyDown: (v) => {
            if (v.key === "ArrowRight" || v.key === "ArrowDown") p(b + 1);
            else if (v.key === "ArrowLeft" || v.key === "ArrowUp") p(b - 1);
            else if (v.key === "Home") p(0);
            else if (v.key === "End") p(e.length - 1);
            else if (v.key === "Enter" || v.key === " ") g(x.value);
            else return;
            v.preventDefault();
          },
          className: q(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            r ? "px-2" : "px-2.5",
            b === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            b === f ? /* @__PURE__ */ h(
              G.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: a ? 0 : Z.settle, ease: Vv },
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
const Iv = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Fv = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function M6(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function T6({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, s] = F(""), [o, a] = F(null), [l, c] = F(""), [u, d] = F(null), [f, m] = F(null), p = e.filter((D) => D.state !== "open"), g = e.find((D) => D.state === "open"), [x, b] = F(g?.id);
  if (g && x !== g.id && (b(g.id), s(""), d(null)), !g) return null;
  const v = o ?? g.unit, w = f === g.id || !!i, M = async (D) => {
    if (!(!t || w)) {
      m(g.id), d(null);
      try {
        await t(g, D);
      } catch (N) {
        d(N instanceof Error ? N.message : String(N));
      } finally {
        m(null);
      }
    }
  }, A = (D) => {
    D.preventDefault(), r.trim() && M({ size: r.trim(), unit: v, how: l || void 0 });
  };
  return /* @__PURE__ */ k("section", { "aria-label": `Size needed: ${Je(g.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ h("dl", { className: "flex flex-col gap-1.5", children: p.map((D) => /* @__PURE__ */ k("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ h("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Je(D.name) }),
      /* @__PURE__ */ k("dd", { className: "mono-value text-ink", children: [
        D.state === "guessed" ? "~" : "",
        D.value_mm,
        " mm"
      ] })
    ] }, D.id)) }) : null,
    /* @__PURE__ */ k("form", { onSubmit: A, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ h("span", { className: "text-label truncate text-ink", children: Je(g.name) }),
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
              "aria-label": `Skip ${Je(g.name)}`,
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
          g.diagram ? /* @__PURE__ */ h("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${g.diagram}`, alt: `Where to measure ${Je(g.name)}` }) : null,
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: g.measure }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: g.why })
        ] }),
        t ? /* @__PURE__ */ k(K, { children: [
          /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ k("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ h(
                "input",
                {
                  "aria-label": `${Je(g.name)} in ${v === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": u ? !0 : void 0,
                  "aria-describedby": u ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: v === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (D) => {
                    s(D.target.value), d(null);
                  },
                  className: q(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    u ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ h(Ls, { label: "Unit", options: Iv, value: v, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            u ? /* @__PURE__ */ h("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: u }) : null
          ] }),
          /* @__PURE__ */ h(Ls, { label: "Measured with", options: Fv, value: l, onValueChange: c }),
          /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ h(be, { type: "submit", variant: "accent", size: "md", disabled: w || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ k("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ k(be, { className: "grow whitespace-nowrap", disabled: w, onClick: () => {
                M({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ h(be, { className: "grow whitespace-nowrap", disabled: w, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
const S6 = "3D printer";
function A6(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const zo = 1e4, du = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), fu = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function Ov(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(un.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = du(n.count);
  for (let A = 0; A < n.count; A++) {
    const D = a[A] = Math.round(n.getX(A) * zo), N = l[A] = Math.round(n.getY(A) * zo), P = c[A] = Math.round(n.getZ(A) * zo);
    let S = fu(D, N, P) & u.length - 1;
    for (; u[S] >= 0; S = S + 1 & u.length - 1) {
      const T = u[S];
      if (a[T] === D && l[T] === N && c[T] === P) break;
    }
    u[S] < 0 && (u[S] = A), o[A] = u[S];
  }
  const d = du(r), f = new Int32Array(r), m = new Int32Array(r), p = new Float64Array(r * 3), g = new Uint8Array(r);
  let x = 0;
  const b = (A, D) => {
    let N = fu(o[A], o[D], 0) & d.length - 1;
    for (; d[N] >= 0; N = N + 1 & d.length - 1) {
      const P = d[N];
      if (o[f[P]] === o[A] && o[m[P]] === o[D]) break;
    }
    return N;
  }, v = [], w = (A, D) => v.push(n.getX(A), n.getY(A), n.getZ(A), n.getX(D), n.getY(D), n.getZ(D)), M = [0, 0, 0];
  for (let A = 0; A + 2 < r; A += 3) {
    for (let H = 0; H < 3; H++) M[H] = i ? i.getX(A + H) : A + H;
    const [D, N, P] = M;
    if (o[D] === o[N] || o[N] === o[P] || o[P] === o[D]) continue;
    const [S, T, V] = [n.getX(P) - n.getX(N), n.getY(P) - n.getY(N), n.getZ(P) - n.getZ(N)], [W, U, ae] = [n.getX(D) - n.getX(N), n.getY(D) - n.getY(N), n.getZ(D) - n.getZ(N)];
    let [$, ee, Y] = [T * ae - V * U, V * W - S * ae, S * U - T * W];
    const _ = Math.sqrt($ * $ + ee * ee + Y * Y);
    _ > 0 && ([$, ee, Y] = [$ / _, ee / _, Y / _]);
    for (let H = 0; H < 3; H++) {
      const [Ce, Re] = [M[H], M[(H + 1) % 3]], Ne = d[b(Re, Ce)];
      if (Ne >= 0 && g[Ne]) {
        $ * p[Ne * 3] + ee * p[Ne * 3 + 1] + Y * p[Ne * 3 + 2] <= s && w(Ce, Re), g[Ne] = 0;
        continue;
      }
      const Ft = b(Ce, Re);
      d[Ft] >= 0 || (d[Ft] = x, f[x] = Ce, m[x] = Re, p.set([$, ee, Y], x * 3), g[x++] = 1);
    }
  }
  for (let A = 0; A < x; A++) g[A] && w(f[A], m[A]);
  return new Float32Array(v);
}
const Di = 256, Bv = Di * 8, hu = /* @__PURE__ */ new WeakMap();
function zv(e) {
  const t = hu.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (Di * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + Di * 3, i.count); o < c; o++) {
      const u = i.getX(o);
      for (let d = 0; d < 3; d++) {
        const f = n.getComponent(u, d);
        f < a[d] && (a[d] = f), f > l[d] && (l[d] = f);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return hu.set(e, r), r;
}
function pu(e, t, { origin: n, direction: i }) {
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
function $v(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < Bv * 3) return he.prototype.raycast.call(this, e, t);
  const r = zv(n), s = new vm().copy(e.ray).applyMatrix4(new pn().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!pu(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && pu(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * Di * 3, count: (l / 6 + 1 - c) * Di * 3 }, he.prototype.raycast.call(this, e, t);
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
}, Rs = [Ae.part, 15131096, 5212803, 9202334, 5991296, 12159594], Li = () => gn() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Ae.stage, gridMinor: Ae.gridMinor, gridMajor: Ae.gridMajor, gridBorder: Ae.gridBorder }, jv = { fail: 0.4, warn: 0.38 }, Wv = 0.62, _v = 25, rp = (e, t) => e === "fail" ? t.fail : t.warn, mi = (e, t) => {
  const n = new vn();
  return n.setAttribute("position", new Rt(new Float32Array(e), 3)), new ki(n, t);
};
function Uv([e, t], n = 10) {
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
  ], d = Li(), f = new me();
  return f.add(
    mi(a, new Nt({ color: d.gridMinor, toneMapped: !1 })),
    mi(l, new Nt({ color: d.gridMajor, toneMapped: !1 })),
    mi(u, new Nt({ color: d.gridBorder, toneMapped: !1 })),
    mi(c, new Nt({ color: Ae.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), f;
}
function Hv(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = Li(), a = new me(), l = [new wt(o.gridMinor), new wt(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: f, shades: m } = l[u % 5 === 0 ? 1 : 0], p = u * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const x = [g * s, (g + 1) * s], b = x.map((v) => un.clamp((i - Math.hypot(p, v)) / (i - n), 0, 1));
      if (!(!b[0] && !b[1])) {
        f.push(p, x[0], 0, p, x[1], 0, x[0], p, 0, x[1], p, 0);
        for (const v of [...b, ...b]) m.push(d.r, d.g, d.b, v);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const f = mi(u, new Nt({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    f.geometry.setAttribute("color", new Rt(new Float32Array(d), 4)), a.add(f);
  }
  return a;
}
function Gv(e) {
  const t = new me(), n = new Le({ color: Li().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new he(new Oi(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
const ar = 1.2;
function qv(e) {
  const t = new he(
    new Sd(1, ar, ar),
    new Le({ color: Ae.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + ar * 2, ar / 2), t;
}
const op = (e) => {
  const t = e.getSize(new R());
  return Math.max(t.x, t.y, t.z) || 10;
}, mu = [0.8, 0.64], Kv = new R(0.7, -0.75, 0.6);
function Ri(e, t, n, i = Kv) {
  const r = n.getCenter(new R()), s = op(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new R().setFromMatrixColumn(e.matrixWorld, 0), l = new R().setFromMatrixColumn(e.matrixWorld, 1), c = new R().setFromMatrixColumn(e.matrixWorld, 2);
  let u = s / 2;
  const d = new R();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(r);
    const m = d.dot(c);
    u = Math.max(
      u,
      m + Math.abs(d.dot(a)) / (o * e.aspect * mu[0]),
      m + Math.abs(d.dot(l)) / (o * mu[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function Yv(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function sp(e, t, n) {
  const i = op(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function ap(e, t) {
  return e.updateMatrixWorld(), new Am().setFromProjectionMatrix(
    new pn().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const Xv = /^color-([0-9a-f]{6})-/, Qv = /^piece-\d+-1$/, Zv = /^hardware-(brass|steel|rubber|bulb)$/, Xa = (e) => Zv.test(e), Ke = (e) => e === "context" || Xa(e);
function lp(e) {
  const t = Xv.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Jv = /^body-\d+-(\d+)$/, Vs = (e) => e.userData.color;
function e5(e) {
  const t = e.filter(({ paint: o }) => !Ke(o)), n = /* @__PURE__ */ new Map(), i = ({ part: o, index: a }) => o || `#${a}`, r = t.flatMap(({ piece: o }) => o ?? []).sort((o, a) => o.index - a.index);
  for (const o of r) n.has(i(o)) || n.set(i(o), n.size);
  const s = t.some(({ paint: o }) => lp(o) !== null);
  return e.map(({ paint: o, piece: a }) => {
    if (s || o === "text" || Ke(o)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % Rs.length : a.index % 2;
    const l = Jv.exec(o);
    return l ? Number(l[1]) % Rs.length : null;
  });
}
const t5 = 1.15, n5 = (e) => new mn().setPositions(Ov(e, _v)), cp = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, Td).l < 0.2, i5 = 0.42;
function Is(e, t = i5) {
  const n = new wt(e);
  return cp(n) ? n.lerp(new wt(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function r5(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) } };
  }), s = e5(r), o = new me(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], f = c.geometry;
    f.attributes.normal || f.computeVertexNormals();
    const m = new Md({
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
    p.raycast = $v;
    for (const x of [].concat(c.material)) x.dispose();
    p.name = u, c.updateWorldMatrix(!0, !1), p.applyMatrix4(c.matrixWorld), d && (p.userData.piece = d), typeof c.userData.body == "number" && (p.userData.body = c.userData.body), o.add(p);
    const g = (x) => {
      a.has(f) || a.set(f, n5(f)), p.add(new ft(a.get(f), new Ht({ color: x, linewidth: t5, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (Xa(u)) {
      const x = u === "hardware-bulb", b = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : x ? n.bulb : n.steel;
      m.color.setHex(b), m.roughness = u === "hardware-rubber" ? 0.8 : 0.45, x ? (m.transparent = !0, m.opacity = 0.45, m.depthWrite = !1, m.emissive.setHex(n.bulb), m.emissiveIntensity = 0.4) : p.castShadow = p.receiveShadow = !0, g(Is(b));
      const v = new he(
        f,
        new Le({ color: b, transparent: !0, opacity: 0.35, depthFunc: km, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      v.renderOrder = 2, p.add(v);
    } else if (u === "context")
      m.color.setHex(n.context), m.transparent = !0, m.opacity = o5, m.side = wn;
    else {
      const x = s[l], b = lp(u) ?? (u === "text" ? n.text : Qv.test(u) ? n.pieceAlt : x !== null ? Rs[x] : n.part);
      p.userData.color = b, m.color.setHex(b), p.castShadow = p.receiveShadow = !0, c.userData.sculpted || g(Is(b));
    }
  }
  return o;
}
const o5 = 0.9, s5 = 0.16;
function gu(e, t) {
  for (const n of Ki(e)) {
    const { material: i } = n;
    i.transparent !== t && (i.transparent = t, i.opacity = t ? s5 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const qi = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !Ke(t.name));
function a5(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of qi(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function l5(e, t) {
  for (const n of qi(e)) n.visible = !t.includes(n.userData.piece.index);
}
const Vi = (e, t) => qi(e).filter((n) => n.visible && n.userData.piece.index === t), c5 = 0.06, u5 = 0.25, lr = 1e-3;
function d5(e, t) {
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
const f5 = (e, t) => e.lo[0] < t.hi[0] - lr && t.lo[0] < e.hi[0] - lr && e.lo[1] < t.hi[1] - lr && t.lo[1] < e.hi[1] - lr, yu = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function up(e, t, n = [0, 0, 1]) {
  const i = qi(e), r = new R(...n).normalize(), s = new R().crossVectors(r, Math.abs(r.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), o = [s, new R().crossVectors(r, s), r], a = d5(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((x) => x.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((x) => x.hi[g]))), d = c5 * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), f = [...a].sort(
    ([g, x], [b, v]) => x.lo[2] - v.lo[2] || yu(v) - yu(x) || g - b
  ), m = /* @__PURE__ */ new Map();
  for (const [g, x] of f) {
    let b = 0;
    for (const [v, w] of m) {
      const M = a.get(v);
      f5(x, M) && (b = Math.max(b, M.hi[2] + w + d - x.lo[2]));
    }
    m.set(g, b);
  }
  const p = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const g of i) {
    const x = g.userData.piece.index, b = a.get(x), v = [0, 1].map((w) => ((b.lo[w] + b.hi[w]) / 2 - p[w]) * u5);
    g.position.copy(o[0]).multiplyScalar(v[0]).addScaledVector(o[1], v[1]).addScaledVector(r, m.get(x)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function xu(e, t, n, i) {
  const s = t.intersectObjects(Ki(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const h5 = 5592405, p5 = 0.75;
function m5(e, t) {
  for (const n of qi(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? h5 : 0);
    for (const r of n.children) r instanceof ft && r.material.color.copy(Is(Vs(n), i ? p5 : void 0));
  }
}
const Ki = (e) => e.children.filter((t) => t.isMesh && !Ke(t.name) && t.name !== "target");
function g5(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new st();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new st();
  for (const a of Ki(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new R()), s = new R(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Pr()) : new Pr();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function Hr(e, t = !1) {
  const n = new st(), i = new R();
  for (const r of Ki(e)) {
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
const bu = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Tm
};
function y5(e, t) {
  const n = new Le({
    ...bu,
    clippingPlanes: [t],
    side: Mm,
    stencilFail: ho,
    stencilZFail: ho,
    stencilZPass: ho
  }), i = new Le({
    ...bu,
    clippingPlanes: [t],
    side: Sm,
    stencilFail: po,
    stencilZFail: po,
    stencilZPass: po
  });
  return [n, i].map((r) => new he(e.geometry, r));
}
function x5(e, t, n, i) {
  const r = new vn();
  r.setAttribute("position", new Rt(new Float32Array(e), 3));
  const s = new Le({
    color: rp(t, i),
    transparent: !0,
    opacity: jv[t],
    side: wn,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new he(r, s);
}
function b5(e, t, n) {
  const i = new vn();
  i.setAttribute("position", new Rt(new Float32Array(e), 3));
  const r = new ki(
    new Ys(i, 1),
    new Nt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function w5(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new vn();
  o.setAttribute("position", new Rt(new Float32Array(s), 3));
  const a = new me(), l = new ki(o, new Nt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new ki(
    o,
    new Nt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new he(new Bi(1, 12, 8), new Le({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const $o = { color: Ae.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function v5(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new he(new Bi(1, 12, 8), new Le({ ...$o, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new ft(new mn().setPositions(l), new Ht({ ...$o, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new vn();
  o.setAttribute("position", new Rt(e.slice(), 3));
  const a = new he(o, new Le({ ...$o, opacity: s, side: wn, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function k5(e, t, n) {
  const i = new me(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new ft(new mn().setPositions(a), new Ht({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, gn() ? 10135221 : 4871523, 1.75, 1), r(o, Ae.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Qa(e[a].toArray(), "fail", n, Ae));
  return i;
}
function M5(e, t, n, i) {
  const r = new me();
  if (e.length === 0) return r;
  const s = new Bi(1, 12, 8), o = new Le({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new he(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new vn();
    c.setAttribute("position", new Rt(new Float32Array([...a, ...l]), 3));
    const u = new ki(
      c,
      new Nt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function Qa(e, t, n, i) {
  const r = new Le({ color: rp(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new he(new Bi(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const T5 = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function pe(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), T5(n.material));
  });
}
function Fs(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function dp(e, t, n, i = new pn()) {
  if ("axis" in e) {
    const r = new R(...e.origin);
    return i.makeRotationAxis(new R(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function S5(e, t) {
  const n = new pn();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? Fs(t.track, i) : -1;
    t && r >= 0 ? dp(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function co(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function A5(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(co) ? "mm" : "°";
}
function C5(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && co(a)) {
    const l = a[0], c = a[a.length - 1], u = new R(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), f = n.clone().project(r), m = new dt((d.x - f.x) * s / 2, (f.y - d.y) * o / 2);
    if (m.length() > 2) return m.setLength(Math.max(48, m.length()));
  }
  return new dt(Math.min(260, s * 0.45), 0);
}
function N5(e, t) {
  const n = wu(e, t.children.filter((i) => !Ke(i.name)));
  return n.path.length ? n : wu(e, t.children);
}
function wu(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((m) => "axis" in e ? Fs(e, m) >= 0 : Fs(e, m) === o), l = a.flatMap((m) => {
      const p = m.geometry.getAttribute("position"), g = Math.ceil(p.count / 4e3);
      return Array.from({ length: Math.ceil(p.count / g) }, (x, b) => new R().fromBufferAttribute(p, b * g));
    });
    if (!l.length) continue;
    const c = l.reduce((m, p) => m.add(p), new R()).divideScalar(l.length), u = new R();
    if ("axis" in e) {
      const m = new R(...e.axis).normalize(), p = new R(...e.origin), g = (w) => w.clone().sub(p).addScaledVector(m, -w.clone().sub(p).dot(m)), x = Math.max(...l.map((w) => g(w).length()));
      let b = g(c);
      b.length() < x * 0.05 && (b = g(l.reduce((w, M) => g(M).length() > g(w).length() ? M : w)));
      const v = l.map((w) => w.clone().sub(p).dot(m));
      u.copy(p).addScaledVector(m, (Math.min(...v) + Math.max(...v)) / 2).addScaledVector(b.normalize(), x * 1.12);
    } else {
      const m = e.matrices[o], p = m[i === n ? 0 : n], g = new R(p[3] - m[i][3], p[7] - m[i][7], p[11] - m[i][11]);
      co(m) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((x) => x.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((x, b) => b.distanceTo(c) > x.distanceTo(c) ? b : x)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((m, p) => u.clone().applyMatrix4(dp(e, p, o))), f = d.reduce((m, p, g) => g ? m + p.distanceTo(d[g - 1]) : 0, 0);
    (!r || f > r.far) && (r = { path: d, far: f, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function P5(e, t, n, i) {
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
const E5 = (e) => "matrices" in e && e.matrices.every(co);
function D5({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = I({ handle: null, tag: null }), o = I(null), a = I(!1), [l, c] = F(!1), u = () => {
    o.current = null, c(!1);
  }, d = (x) => (b) => {
    s.current[x] = b, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, f = E5(t), m = A5(t), p = t.positions[n] !== t.at, g = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
  return /* @__PURE__ */ k(K, { children: [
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
          const w = P5(i(), b.frame, x.clientX - v.left + b.dx, x.clientY - v.top + b.dy);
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
          g,
          m === "mm" ? " mm" : "°"
        ]
      }
    )
  ] });
}
const Za = 5e3, jo = 1e4, Wo = /* @__PURE__ */ new WeakMap();
function Jn(e) {
  if (Wo.has(e)) return Wo.get(e);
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
  return Wo.set(e, n), n;
}
function Kn(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const je = (e, t) => new R(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function fp(e) {
  const t = e.length, n = e.reduce((p, g) => p + g[0], 0) / t, i = e.reduce((p, g) => p + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [p, g] of e) {
    const [x, b] = [p - n, g - i], v = x * x + b * b;
    r += x * x, s += x * b, o += b * b, a += x * v, l += b * v;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [u, d] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], f = Math.sqrt(u * u + d * d + (r + o) / t), m = Math.max(...e.map(([p, g]) => Math.abs(Math.hypot(p - n - u, g - i - d) - f)));
  return { x: u + n, y: d + i, r: f, off: m };
}
function L5(e) {
  const t = e.length / 9;
  if (t > Za) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let M = 0; M < t; M++) {
    const [A, D, N] = [je(e, M * 3), je(e, M * 3 + 1), je(e, M * 3 + 2)], P = D.sub(A).cross(N.sub(A));
    r.push(P.length()), i = Math.max(i, r[M]), n.push(P.normalize());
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
  const m = fp(u);
  if (!m || m.off > 5e-3 + m.r * 5e-4) return null;
  const p = [...new Set(u.map(([M, A]) => Math.round(Math.atan2(A - m.y, M - m.x) * 18e3 / Math.PI) / 100))].sort((M, A) => M - A);
  if (p.length < 4) return null;
  const g = p.map((M, A) => (p[(A + 1) % p.length] - M + 360) % 360 || 360).sort((M, A) => A - M), x = g[0] < 60 && g[0] < g[1] * 1.8, b = je(e, 0).add(je(e, 1)).add(je(e, 2)).divideScalar(3), v = l.clone().multiplyScalar(m.x).addScaledVector(c, m.y), w = b.sub(v);
  return w.addScaledVector(o, -w.dot(o)), { axis: o, foot: v, radius: m.r, hollow: n[0].dot(w) < 0, lo: d, hi: f, turn: x ? 360 : 360 - g[0], step: x ? g[0] : g[1] };
}
function Yn(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Za ? null : L5(Kn(e, t.faces[n]))), t.round.get(n);
}
const hp = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, Ye = (e) => [e.x, e.y, e.z], ut = (e) => `${Math.round(e.x * jo)},${Math.round(e.y * jo)},${Math.round(e.z * jo)}`;
function pp(e) {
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
function Os([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function R5(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const f of e) for (const m of f) n.set(ut(m), [...n.get(ut(m)) ?? [], f]);
  const i = (f, m) => {
    const p = (n.get(ut(f)) ?? []).filter((b) => b !== m);
    if (p.length !== 1) return null;
    const [g, x] = p[0];
    return ut(g) === ut(f) ? [g, x] : [x, g];
  }, r = ([f, m]) => m.clone().sub(f).normalize(), s = (f, m) => Math.acos(Math.max(-1, Math.min(1, r(f).dot(r(m))))) * 180 / Math.PI, o = ([f, m]) => f.distanceTo(m), a = ([f, m]) => [m, f], l = [t, a(t)].some((f) => {
    const m = i(f[1], t);
    return !!m && s(f, m) > 0.3 && s(f, m) < 25 && o(m) < o(f) * 3 && o(f) < o(m) * 3;
  }), c = (f) => {
    const m = [];
    let p = t, g = f;
    for (let x = 0; x < e.length; x++) {
      const b = (n.get(ut(g[1])) ?? []).filter((M) => M !== p), v = i(g[1], p);
      if (!v || b[0] === t) break;
      const w = s(g, v);
      if (l ? w > 25 || o(v) > o(g) * 3 : w > 0.5) break;
      m.push(v[1]), p = b[0], g = v;
    }
    return m;
  }, u = c(t);
  return { points: l && u.length > 0 && ut(u[u.length - 1]) === ut(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const Vn = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...Ye(e[n]), ...Ye(t), ...Ye(t)]) : [0, 1, 2].flatMap(() => Ye(e[0]))), vu = (e) => e[0].distanceTo(e[e.length - 1]);
function Ii(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: Ye(n.clone().applyMatrix4(e.matrix)), normal: Ye(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (b) => Ye(b.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: Vn([n]) }), f = Jn(o);
  if (!f) return d();
  const m = f.of[t];
  if (m === void 0 || f.faces[m].length > Za) return d();
  const p = Kn(o, f.faces[m]);
  if (r > 0) {
    let b = null;
    f.border.has(m) || f.border.set(m, pp(p));
    const v = f.border.get(m);
    for (const w of v) {
      const M = Os(w, n).distanceTo(n);
      M <= r && (!b || M < b.far) && (b = { line: w, far: M });
    }
    if (b) {
      const { points: w, curved: M } = R5(v, b.line), A = [w[0], w[w.length - 1]].find((Y) => Y.distanceTo(n) <= r), D = ut(w[0]) === ut(w[w.length - 1]);
      if (A && !D && vu(w) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(A) }, mesh: e, shape: Vn([A]) };
      if (!M) return { feature: { ...c, kind: "edge", length: vu(w) }, mesh: e, shape: Vn(w) };
      const [N, P, S] = [w[0], w[Math.floor(w.length / 3)], w[Math.floor(w.length * 2 / 3)]], T = P.clone().sub(N).cross(S.clone().sub(N)).normalize(), V = P.clone().sub(N).normalize(), W = new R().crossVectors(T, V), U = T.lengthSq() ? fp(w.map((Y) => [Y.dot(V), Y.dot(W)])) : null, ae = w.every((Y) => Math.abs(Y.clone().sub(N).dot(T)) < 0.01), $ = Math.max(...w.slice(1).map((Y, _) => Y.distanceTo(w[_]))), ee = w.slice(1).reduce((Y, _, H) => Y + _.distanceTo(w[H]), 0);
      if (U && ae && U.off < 5e-3 + U.r * 5e-4) {
        const Y = V.clone().multiplyScalar(U.x).addScaledVector(W, U.y).addScaledVector(T, N.dot(T)), _ = U.r - Math.sqrt(Math.max(0, U.r ** 2 - ($ / 2) ** 2));
        return {
          feature: { ...c, kind: D ? "rim" : "arc", across: U.r * 2, axis: Ye(T.transformDirection(e.matrix)), center: u(Y), slack: _ },
          mesh: e,
          shape: Vn(w)
        };
      }
      return { feature: { ...c, kind: "arc", length: ee, slack: $ / 8 }, mesh: e, shape: Vn(w) };
    }
  }
  const g = Yn(o, f, m);
  if (g) {
    const b = f.faces.flatMap((D, N) => {
      const P = Yn(o, f, N);
      return P && hp(g, P) && P.lo < g.hi - 0.01 && P.hi > g.lo + 0.01 ? [{ i: N, other: P }] : [];
    }), w = Math.min(360, b.reduce((D, N) => D + N.other.turn, 0)) > 350, [M, A] = [Math.min(...b.map((D) => D.other.lo)), Math.max(...b.map((D) => D.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? w ? "hole" : "groove" : w ? "post" : "round",
        across: g.radius * 2,
        length: A - M,
        axis: Ye(g.axis.clone().transformDirection(e.matrix)),
        center: u(g.foot.clone().addScaledVector(g.axis, (M + A) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: b.length > 1 ? Kn(o, b.flatMap((D) => f.faces[D.i])) : p
    };
  }
  let x = !0;
  for (let b = 0; x && b < p.length / 3; b++) x = Math.abs(je(p, b).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: x ? "face" : "curved", slack: x ? 0 : 0.1 }, mesh: e, shape: p };
}
function V5({ feature: e, mesh: t }) {
  const n = new R(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: Vn([n]) };
}
function I5(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = Jn(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = Yn(o.geometry, l, u);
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
  const r = e.at(i.far, new R()).applyMatrix4(i.mesh.matrix.clone().invert()), s = Ii(i.mesh, i.triangle, r, new R(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: Ye(e.direction.clone().negate()) } }, far: i.far } : null;
}
function F5(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = Jn(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, u) => {
      const d = l.has(u) ? null : Yn(o.geometry, a, u);
      if (!d || Math.abs(d.radius * 2 - i) > 0.01) return;
      const f = Kn(o.geometry, c.slice(0, 1)), m = je(f, 0).add(je(f, 1)).add(je(f, 2)).divideScalar(3), p = Ii(o, c[0], m, new R(0, 0, 1), 0);
      a.faces.forEach((x, b) => {
        const v = Yn(o.geometry, a, b);
        v && hp(d, v) && v.lo < d.hi - 0.01 && v.hi > d.lo + 0.01 && l.add(b);
      });
      const g = Math.max(p.feature.length, r) < Math.min(p.feature.length, r) * 1.5;
      p.feature.kind === n && g && s.push(p);
    });
  }
  return s.length ? s : [e];
}
const O5 = new R(), B5 = new R();
function z5(e, t, n, i) {
  const r = t.clone().sub(e), s = i.clone().sub(n), o = e.clone().sub(n), [a, l, c] = [r.lengthSq(), s.lengthSq(), s.dot(o)], u = (m) => Math.max(0, Math.min(1, m));
  let [d, f] = [0, 0];
  if (a < 1e-12) f = l < 1e-12 ? 0 : u(c / l);
  else {
    const m = r.dot(o);
    if (l < 1e-12) d = u(-m / a);
    else {
      const p = r.dot(s), g = a * l - p * p;
      d = g > 1e-12 ? u((p * c - m * l) / g) : 0, f = (p * d + c) / l, f < 0 ? (f = 0, d = u(-m / a)) : f > 1 && (f = 1, d = u((p - m) / a));
    }
  }
  return [r.multiplyScalar(d).add(e), s.multiplyScalar(f).add(n)];
}
function ku(e, t, n) {
  const i = n.getNormal(new R());
  if (!i.lengthSq()) return null;
  const [r, s] = [O5.copy(e).sub(n.a).dot(i), B5.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function $5(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const u = l.distanceTo(c);
    u < (s?.far ?? n) && (s = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) o(...z5(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [ku(i[l], i[(l + 1) % 3], t), ku(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new R()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new R()), l);
  return s;
}
function Mu(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => je(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Ad(r, s, o), lo: Ye(a), hi: Ye(l) };
  });
}
const Tu = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function j5(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Mu(e.shape, e.mesh.matrix), Mu(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Tu(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Tu(a, c) >= o.far ** 2 || (o = $5(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: Ye(o.from), to: Ye(o.to) };
}
function W5(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new R(...i.at).distanceTo(new R(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = o ? { mm: s, from: i.at, to: r.at } : j5(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new R(...i.axis);
    if (Math.abs(c.dot(new R(...r.axis))) > 0.9999) {
      const u = new R(...r.center).sub(new R(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const _5 = 20, U5 = 40, Su = 1.8, H5 = 60, _o = (e) => [e.x, e.y, e.z];
function Au(e, t, n, i) {
  const r = Jn(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = Yn(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = Kn(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new R().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function G5(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new R(), new R(), new R()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? Jn(t.geometry)?.of : void 0;
    for (let f = 0; f < c.count / 3; f++) {
      if (d && d[f] === d[n]) continue;
      a.forEach((v, w) => v.fromBufferAttribute(u, c.getX(f * 3 + w)));
      const m = a.filter((v) => !o(v, r) && !o(v, s));
      if (m.length !== 1) continue;
      const p = r.clone().add(s).multiplyScalar(0.5), g = Au(t, n, i, p), x = Au(l, f, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), p);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(x.normal)))) * 180 / Math.PI >= (g.sure && x.sure ? _5 : U5) && m[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function q5(e, t, n, i, r, s) {
  const o = Jn(t.geometry);
  if (!o) return null;
  const a = (p, g, x, b = !1) => ({
    found: x,
    spot: { id: `${t.uuid}:${x.shape.slice(0, 9).join()}`, kind: p, at: _o(g), normal: _o(r), shown: _o(g.clone().applyMatrix4(t.matrix)), tight: b }
  }), l = Ii(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let p = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [x, b] = [0, 3].map((M) => new R().fromArray(l.shape, g + M)), v = Os([x, b], i), w = v.distanceTo(i);
      (!p || w < p.far) && (p = { at: v, a: x, b, far: w });
    }
    if (p && G5(e, t, n, r, p.a, p.b)) return a("round", p.at, l);
  }
  const c = Ii(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = pp(Kn(t.geometry, u)), f = (p) => d.reduce((g, x) => Math.min(g, Os(x, p).distanceTo(p)), 1 / 0);
  if (f(i) >= Su) return a("hole", i.clone(), c);
  const m = Math.ceil(u.length / H5);
  for (let p = 0; p < u.length; p += m) {
    const [g, x, b] = [0, 3, 6].map((v) => new R().fromArray(c.shape, p * 9 + v));
    if (f(g.add(x).add(b).divideScalar(3)) >= Su) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function C6(e, t, n) {
  const i = new Qo().setFromQuaternion(new Pr().setFromUnitVectors(new R(0, 0, 1), new R(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const K5 = 2;
function Y5(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new R(), new R(), new R()];
  for (const f of e) {
    f.updateMatrix();
    const m = f.geometry.getAttribute("position"), p = f.geometry.index, g = p ? p.count : m.count;
    for (let x = 0; x < g; x += 3) {
      let b = 0;
      for (let v = 0; v < 3; v++) {
        const w = l[v].fromBufferAttribute(m, p ? p.getX(x + v) : x + v).applyMatrix4(f.matrix).dot(r) - o;
        if (w > 0.02) return null;
        w > -0.02 && b++;
      }
      if (b === 3) for (const v of l) a.push(v.x, v.y, v.z);
    }
  }
  if (X5(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let f = 0; f < a.length; f += 3) new R(a[f], a[f + 1], a[f + 2]).applyMatrix4(c).toArray(u, f);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function X5(e, t) {
  if (!e.length) return !0;
  const n = new R().crossVectors(t, Math.abs(t.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), i = new R().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new R(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * s + u.dot(i) * o;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < K5) return !0;
  }
  return !1;
}
function Cu(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function Q5(e, t, n) {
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
    const [g, x] = p.map(([v, w]) => ({ clientX: v * innerWidth, clientY: w * innerHeight }));
    if (m) {
      if (![g, x].every((v) => document.elementFromPoint(v.clientX, v.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const b = Cu(g, x);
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
    const p = Cu(m[0], m[1]);
    s && f.type === "touchmove" && l(s, p), s = p;
  }
  function d(f) {
    if (f.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: m, clientY: p, scale: g } = f, x = { x: m, y: p, span: g };
    f.type === "gesturechange" && o && !s && l(o, x), o = f.type === "gestureend" ? null : x;
  }
  for (const f of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(f, u, r);
  for (const f of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(f, d, r);
  return () => i.abort();
}
class Z5 extends Um {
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
const Nu = 0.9, Pu = 2.4, J5 = 1.6, ek = 1.5, Eu = 300, tk = 1e3, In = [], nk = [0, 0, 0, 0, 0, 0], mp = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let Ge = null, Ja = -1 / 0, Du = 0, gp = -1 / 0;
const el = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return In.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, tl = () => performance.now() - gp < tk || !!document.querySelector("dialog[open], [aria-modal='true']");
function Lu(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (gp = performance.now());
}
function N6({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Du;
  Du = t, e.some((s) => s) && (Ja = performance.now());
  const r = el();
  if (!r || tl()) {
    Ge = null;
    return;
  }
  Ge = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** ek * n), steps: mp, at: performance.now() } : null, Ge && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function P6(e, t = 1) {
  Ja = performance.now();
  const n = el();
  if (!n || tl()) return;
  const i = (s) => (Ge?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  Ge = { axes: nk, steps: r, at: performance.now() }, n.wake();
}
function ik(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  In.length || window.addEventListener("keydown", Lu, !0), In.push(i);
  const s = (o) => {
    performance.now() - Ja > Eu || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!Ge && !r) return !1;
      const o = performance.now();
      if (Ge && (o - Ge.at > Eu || tl()) && (Ge = null), !Ge || !t.enabled || el() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , f], steps: m } = Ge;
      Ge = { ...Ge, steps: mp };
      const p = t.domElement.clientHeight;
      return t.push(
        (l * Nu * a + m.right) * p,
        (u * Nu * a + m.sink) * p,
        -(f * Pu * a + m.twist),
        d * Pu * a + m.tip,
        Math.exp(c * J5 * a + m.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), In.splice(In.indexOf(i), 1), !In.length && (window.removeEventListener("keydown", Lu, !0), Ge = null);
    }
  };
}
const jt = 8;
function rk(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (m) => Math.max(jt, Math.min(m, n.width - jt - t.width)), a = e.top - s - jt, l = n.height - e.bottom - s - jt, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, f = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(jt, n.height - e.top + s) } : { top: Math.max(jt, e.bottom + s) },
    maxWidth: n.width - 2 * jt,
    maxHeight: Math.max(0, Math.min(f, n.height - 2 * jt))
  };
}
function yp(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  qe(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [f, m] = [d.maxWidth, d.maxHeight].map((x) => parseFloat(x) || 1 / 0), p = rk(
        u,
        // offsetWidth, because a panel fading in is drawn a few pixels off its place.
        { width: c.offsetWidth, height: c.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
        { align: i, above: r, gap: s }
      ), g = (x) => x === void 0 ? "auto" : `${x}px`;
      Object.assign(c.style, {
        left: g(p.left),
        right: g(p.right),
        top: g(p.top),
        bottom: g(p.bottom),
        maxWidth: g(Math.min(f, p.maxWidth)),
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
const ok = se.out;
function nl({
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
  const [p, g] = F(!1), [x, b] = F(""), v = I(null), w = I(null), M = I(null), A = at(), D = I(f);
  D.current = f, O(() => {
    D.current?.(p), p || b("");
  }, [p]);
  const N = x.trim().toLowerCase(), P = N ? t.filter((S) => typeof S.label == "string" && S.label.toLowerCase().includes(N)) : t;
  return yp(w, M, p, { align: n, above: i, gap: r }), qe(() => {
    const S = w.current, T = p && m ? S?.querySelector("[aria-checked=true]") : null;
    S && T && T.offsetTop + 3 * T.offsetHeight > S.clientHeight && (S.scrollTop = T.offsetTop - (S.clientHeight - T.offsetHeight) / 2);
  }, [p]), O(() => {
    if (!p) return;
    const S = (V) => {
      const W = V.target;
      !v.current?.contains(W) && !w.current?.contains(W) && g(!1);
    }, T = (V) => {
      V.key === "Escape" && (g(!1), M.current?.focus());
    };
    return document.addEventListener("pointerdown", S), document.addEventListener("keydown", T), () => {
      document.removeEventListener("pointerdown", S), document.removeEventListener("keydown", T);
    };
  }, [p]), /* @__PURE__ */ k("div", { ref: v, className: q("relative", s), children: [
    /* @__PURE__ */ h(
      "button",
      {
        ref: M,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": A,
        disabled: u,
        onClick: (S) => {
          S.preventDefault(), S.stopPropagation(), g((T) => !T);
        },
        onKeyDown: (S) => {
          if ((S.key !== "Escape" || p) && S.stopPropagation(), S.key === "Escape" && g(!1), S.key === "Tab" && !S.shiftKey && p) {
            const T = Ru(w.current)[0];
            if (!T) return;
            S.preventDefault(), T.focus({ preventScroll: !0 });
          }
        },
        className: q(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (a ? "rounded-full" : "size-5"),
          !a && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(p) : /* @__PURE__ */ h(J, { name: "dots" })
      }
    ),
    wp(
      /* @__PURE__ */ h(_e, { children: p ? /* @__PURE__ */ k(
        bp,
        {
          id: A,
          ref: w,
          onKeyDown: (S) => {
            const T = Ru(w.current);
            if (S.key === "ArrowDown" || S.key === "ArrowUp") {
              S.preventDefault();
              const V = T.indexOf(document.activeElement);
              return T[(V + (S.key === "ArrowDown" ? 1 : -1) + T.length) % T.length]?.focus();
            }
            S.key === "Tab" && document.activeElement === (S.shiftKey ? T[0] : T[T.length - 1]) && (M.current?.focus({ preventScroll: !0 }), S.shiftKey ? S.preventDefault() : g(!1));
          },
          className: q(
            "fixed z-30 min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            m ? l || c ? null : "pb-1" : l || c ? "pt-1" : "py-1",
            o
          ),
          children: [
            m ? /* @__PURE__ */ k("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ h(J, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ h(
                "input",
                {
                  ref: sk,
                  value: x,
                  onChange: (S) => b(S.target.value),
                  onKeyDown: (S) => {
                    S.key === "Enter" && P[0] && (P[0].onSelect(), g(!1));
                  },
                  placeholder: m,
                  "aria-label": m,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            m && P.length === 0 ? /* @__PURE__ */ h("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ h(
              Bs,
              {
                items: P,
                onPick: (S) => {
                  S.onSelect(), S.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ h(
              Bs,
              {
                items: c,
                onPick: (S) => {
                  S.onSelect(), g(!1);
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
function xp() {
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
  }, a = wp(
    /* @__PURE__ */ h(_e, { children: e ? /* @__PURE__ */ h(
      bp,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ h(
          Bs,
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
function Bs({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ h(K, { children: e.map((i, r) => /* @__PURE__ */ k(qs, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ k(K, { children: [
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
        className: q(
          "chrome text-label flex h-[30px] w-full items-center gap-2 px-3 text-left font-normal transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ h(J, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ h(J, { name: i.icon }) : null,
          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ h("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function bp({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = mx();
  return /* @__PURE__ */ h(
    G.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Z.tick, ease: ok },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function sk(e) {
  e?.focus({ preventScroll: !0 });
}
const Ru = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function wp(e) {
  return typeof document < "u" ? Pd(e, document.body) : e;
}
const ze = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, vp = Object.keys(ze);
function En(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = ze[e].map((d, f) => d + a * n[f] + l * i[f]), u = vp.filter((d) => ze[d].some((f, m) => f && f === c[m])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const ak = [
  En("Front", "rotateY(0deg)", ze.Right, ze.Top),
  En("Right", "rotateY(90deg)", ze.Back, ze.Top),
  En("Back", "rotateY(180deg)", ze.Left, ze.Top),
  En("Left", "rotateY(-90deg)", ze.Front, ze.Top),
  En("Top", "rotateX(90deg)", ze.Right, ze.Back),
  En("Bottom", "rotateX(-90deg)", ze.Right, ze.Front)
];
function lk(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function ck({ onSave: e, onClose: t }) {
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
            ref: uk,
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
const uk = (e) => e?.focus({ preventScroll: !0 });
function dk({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = F(""), [c, u] = F(!1), d = n.find((f) => f.name === i);
  return /* @__PURE__ */ k(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (f) => f.stopPropagation(),
      onPointerUp: (f) => f.stopPropagation(),
      onPointerMove: (f) => f.stopPropagation(),
      children: [
        /* @__PURE__ */ h("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ h("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: ak.map(({ name: f, rotation: m, cells: p }) => /* @__PURE__ */ h(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${m} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: p.map(({ label: g, direction: x, center: b }) => /* @__PURE__ */ h(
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
                  l(""), t(x);
                },
                children: b && /* @__PURE__ */ h("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: f })
              },
              g
            ))
          },
          f
        )) }) }),
        /* @__PURE__ */ k("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ h("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ h(
            nl,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ h(J, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64",
              items: [
                ...n.map((f) => ({ label: f.name, section: "Saved views", checked: f === d, onSelect: () => r?.(f) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => u(!0) }] : [],
                ...d && o ? [{ label: `Remove ${d.name}`, onSelect: () => {
                  o(d.name);
                } }] : [],
                ...vp.map((f, m) => ({ label: f, separated: m === 0 && (n.length > 0 || !!s), onSelect: () => t(ze[f]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ h(ck, { onSave: s, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const fk = (e, t) => Math.min(e / 5, t / 110);
function hk(e, t, n) {
  const i = e.diameter / 2, r = fk(i, n);
  return [-1, 1].map((s) => {
    const o = new R().setComponent(e.axis, s), a = new he(
      new Cm(i - r / 2, i + r / 2, 96),
      new Le({
        toneMapped: !1,
        color: 1517367,
        side: wn,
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
const pk = 5088255, zs = () => gn() ? 7189503 : 2847945, $s = 9226495, Vu = 1.5, tn = Math.PI / 180, mk = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function gk({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Bi(t / 2, 24, 16);
  if (e === "cylinder") return new Nm(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new dt(c, u));
    return new Pm(l, 40).rotateX(Math.PI / 2);
  }
  return new Sd(t, n, i);
}
function kp(e) {
  let t = [new R()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new R(...i), o)));
  return t;
}
function js(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new me(), r = new me(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new Le({ color: pk, opacity: n, ...s }), a = new Ht({ color: t ? $s : zs(), linewidth: Vu, ...s }), l = new Ht({ color: t ? $s : zs(), linewidth: Vu, ...s, opacity: 0.4 }), { motion: c } = e, u = new me();
  if (c?.kind === "hinge") {
    const d = new Pr().setFromAxisAngle(new R(...mk[c.axis]), c.angle * tn), f = new R(...c.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], m = new pn().makeRotationFromEuler(new Qo(d.rotate[0] * tn, d.rotate[1] * tn, d.rotate[2] * tn, "XYZ")).multiply(new pn().makeRotationFromEuler(new Qo(f[0] * tn, f[1] * tn, f[2] * tn))).setPosition(...d.at), p = gk(d).applyMatrix4(m), g = new mn().fromEdgesGeometry(new Ys(p, 25));
    for (const x of kp(d)) {
      const b = new he(p, o), v = new ft(g, a);
      if (b.position.copy(x), v.position.copy(x), b.renderOrder = 3, v.renderOrder = 4, r.add(b, v), c?.moves.includes(d.label)) {
        const w = new ft(g, l);
        w.position.copy(x), w.renderOrder = 4, u.add(w);
      }
    }
  }
  return i.add(r, u), i;
}
function Gr(e) {
  return e.updateWorldMatrix(!0, !0), new st().setFromObject(e.children[0]);
}
function yk(e) {
  e.traverse((t) => {
    t instanceof ft && t.material.color.getHex() !== $s && t.material.color.setHex(zs());
  });
}
function xk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => kp(o).map((a) => a.add(new R(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new R()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const bk = ["x", "y", "z"], wk = 0.25;
function Mp(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new R());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function vk(e, t) {
  const n = [], i = new Ad(), r = new R();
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
  return n.length ? new vn().setAttribute("position", new Rt(new Float32Array(n), 3)) : null;
}
function kk(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Mp(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new R()).toArray(),
      at: l.getCenter(new R()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: bk[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new me().add(
    js({ shapes: i, motion: null }, !1, wk),
    js({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = vk(t, l);
    if (!u) continue;
    const d = new he(u, new Le({ color: 5088255, opacity: 0.45, side: wn, ...a })), f = new ft(
      new mn().fromEdgesGeometry(new Ys(u)),
      new Ht({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, f.renderOrder = 4;
    for (const m of [d, f]) m.position.setComponent(l.axis, c * l.travel);
    o.add(d, f);
  }
  return o;
}
const Mk = 5813488;
function Tk(e, t, n) {
  const i = e.length / 3, r = /* @__PURE__ */ new Map(), s = new Int32Array(i), o = [];
  for (let g = 0; g < i; g++) {
    const x = [e[3 * g], e[3 * g + 1], e[3 * g + 2]], b = x.map((w) => Math.round(w * 100)).join(), v = r.get(b);
    s[g] = v ?? o.length, v === void 0 && (r.set(b, o.length), o.push(x));
  }
  const a = o.map(() => []), l = t ? t.length : i;
  for (let g = 0; g < l; g += 3) {
    const [x, b, v] = [0, 1, 2].map((w) => s[t ? t[g + w] : g + w]);
    for (const [w, M] of [[x, b], [b, v], [v, x]]) {
      const A = Math.hypot(o[w][0] - o[M][0], o[w][1] - o[M][1], o[w][2] - o[M][2]);
      a[w].push([M, A]), a[M].push([w, A]);
    }
  }
  const c = new Float64Array(o.length).fill(1 / 0);
  let u = 0;
  o.forEach((g, x) => {
    Math.hypot(g[0] - n[0], g[1] - n[1], g[2] - n[2]) < Math.hypot(o[u][0] - n[0], o[u][1] - n[1], o[u][2] - n[2]) && (u = x);
  }), c[u] = 0;
  const d = [[0, u]], f = (g, x) => d[g][0] < d[x][0], m = (g, x) => [d[g], d[x]] = [d[x], d[g]];
  for (; d.length; ) {
    const [g, x] = d[0], b = d.pop();
    if (d.length) {
      d[0] = b;
      for (let v = 0; ; ) {
        const w = 2 * v + 1;
        if (w >= d.length) break;
        const M = w + 1 < d.length && f(w + 1, w) ? w + 1 : w;
        if (!f(M, v)) break;
        m(M, v), v = M;
      }
    }
    if (!(g > c[x])) {
      for (const [v, w] of a[x])
        if (!(g + w >= c[v])) {
          c[v] = g + w, d.push([c[v], v]);
          for (let M = d.length - 1; M && f(M, M - 1 >> 1); M = M - 1 >> 1) m(M, M - 1 >> 1);
        }
    }
  }
  const p = c.reduce((g, x) => Number.isFinite(x) ? Math.max(g, x) : g, 0) || 1;
  return Float32Array.from(s, (g) => Math.min(c[g] / p, 1));
}
function Sk(e, { piece: t, from: n }) {
  const i = Vi(e, t), r = new st();
  for (const o of Vi(e, n)) r.expandByObject(o);
  if (!i.length || r.isEmpty()) return null;
  const s = i.map((o) => {
    const a = o.geometry;
    if (!a.getAttribute("along")) {
      const u = o.worldToLocal(r.getCenter(new R()));
      a.setAttribute("along", new Rt(Tk(a.getAttribute("position").array, a.index?.array ?? null, [u.x, u.y, u.z]), 1));
    }
    const l = o.material, c = l.userData.reach ??= { value: 0 };
    return l.userData.flows || (l.userData.flows = !0, l.onBeforeCompile = (u) => {
      u.uniforms.reach = c, u.uniforms.water = { value: new wt(Mk) }, u.vertexShader = `attribute float along;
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
const Iu = 0.6, Ak = 0.8, Fu = 0.88, Uo = 2;
function Ck(e) {
  const t = document.createElement("canvas");
  t.width = t.height = 240 * Uo;
  const n = t.getContext("2d");
  if (!n) return null;
  n.scale(Uo, Uo), n.fillStyle = "#000", n.fillRect(0, 0, 240, 240);
  for (const i of e)
    n.fillStyle = "color" in i ? i.color : "#fff", n.beginPath(), "circle" in i ? n.arc(...i.circle, 0, 2 * Math.PI) : "smile" in i ? n.arc(...i.smile, 0, Math.PI) : "bar" in i ? n.rect(...i.bar) : (n.font = "24px 'JetBrains Mono', monospace", n.textAlign = "center", n.fillText(i.words, 120, i.y)), n.fill();
  return t;
}
function Nk(e, t, [n, i]) {
  const r = /* @__PURE__ */ new Map(), [s, o, a, l, c] = [0, 0, 0, 0, 0].map(() => new R()), u = t ? t.length : e.length / 3;
  for (let d = 0; d < u; d += 3) {
    const [f, m, p] = [s, o, a].map((M, A) => M.fromArray(e, 3 * (t ? t[d + A] : d + A)));
    c.subVectors(m, f).cross(l.subVectors(p, f));
    const g = c.length() / 2;
    if (g < 1e-6 || Math.abs(c.normalize().z) > 0.3) continue;
    const x = new R(-c.y, c.x, 0).normalize(), b = new R().crossVectors(c, x), v = [c.x, c.y, c.z, c.dot(f)].map((M) => Math.round(M * 50)).join(), w = r.get(v) ?? { facing: c.clone(), low: [1 / 0, 1 / 0], top: [-1 / 0, -1 / 0], area: 0 };
    for (const M of [f, m, p]) [M.dot(x), M.dot(b)].forEach((A, D) => {
      w.low[D] = Math.min(w.low[D], A), w.top[D] = Math.max(w.top[D], A);
    });
    w.area += g, r.set(v, w);
  }
  for (const [d, { facing: f, low: m, top: p, area: g }] of r) {
    const [x, b] = [p[0] - m[0], p[1] - m[1]];
    if (Math.abs(x - n) > Iu || Math.abs(b - i) > Iu || g < 0.7 * x * b) continue;
    const v = new R(-f.y, f.x, 0).normalize(), w = new R().crossVectors(f, v), M = Number(d.split(",").at(-1)) / 50;
    return { middle: f.clone().multiplyScalar(M).addScaledVector(v, (m[0] + p[0]) / 2).addScaledVector(w, (m[1] + p[1]) / 2), facing: f, high: b };
  }
  return null;
}
function Pk(e, { piece: t, size: n, dots: i }) {
  const r = Vi(e, t).flatMap((u) => {
    const d = Nk(u.geometry.getAttribute("position").array, u.geometry.index?.array ?? null, n);
    return d ? [{ mesh: u, ...d }] : [];
  }), s = r.length ? Ck(i) : null, o = r.sort((u, d) => d.middle.dot(d.facing) - u.middle.dot(u.facing))[0];
  if (!s || !o) return null;
  const a = new Em(s);
  a.colorSpace = Td;
  const l = new he(new Oi(o.high * Fu, o.high * Fu), new Le({ map: a, toneMapped: !1 })), c = new R(-o.facing.y, o.facing.x, 0).normalize();
  return l.applyMatrix4(new pn().makeBasis(c, new R().crossVectors(o.facing, c), o.facing).setPosition(o.middle.clone().addScaledVector(o.facing, Ak))), l.position.addScaledVector(c, (n[0] - n[1]) / 2), l.raycast = () => {
  }, o.mesh.add(l), () => {
    l.removeFromParent(), a.dispose(), l.geometry.dispose(), l.material.dispose();
  };
}
const Ou = 2.25;
class Ek {
  constructor() {
    this.mask = new Dm(1, 1, { samples: 4 }), this.flat = new Le({ color: 16777215 }), this.pieces = new Zo(), this.screen = new Zo(), this.eye = new Lm(-1, 1, 1, -1, 0, 1), this.ink = new Cd({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new dt() }, color: { value: new wt() } },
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
    }), this.screen.add(new he(new Oi(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new dt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(Ou * t.getPixelRatio() / s.x, Ou * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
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
const Dk = 0.42, Lk = 1.75, Rk = new R(0.4, -0.9, 2.9).normalize();
class Vk {
  constructor(t) {
    this.scene = t, this.lamp = new Rm(16777215, Lk), this.ground = new he(
      new Oi(1, 1),
      new Vm({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = Dk, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = Im, t.shadowMap.enabled = !0, t.shadowMap.type = Fm, t.shadowMap.autoUpdate = !1;
    const n = new Om(t), i = new Hm();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new R()), r = n.getSize(new R()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(Rk, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(gn() ? 0 : 2046556), this.ground.material.opacity = gn() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let qr = null;
function Ik() {
  const e = qr;
  if (qr = null, e && !e.getContext().isContextLost()) return e;
  e && Tp(e);
  const t = document.createElement("canvas");
  t.addEventListener("webglcontextrestored", (i) => {
    n.getContext().isContextLost() && i.stopImmediatePropagation();
  });
  const n = new Bm({ canvas: t, antialias: !0, stencil: !0 });
  return n;
}
function Fk(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), qr ? Tp(e) : qr = e;
}
function Tp(e) {
  e.forceContextLoss(), e.dispose();
}
const Bu = { x: new R(1, 0, 0), y: new R(0, 1, 0), z: new R(0, 0, 1) }, Ok = 0.07, Bk = 0.32, zu = 2e-3;
function zk(e, t, n) {
  const i = new wt(e), r = cp(i), s = new he(
    new Oi(1, 1),
    new Cd({
      side: wn,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new wt(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: zm,
      stencilFail: mo,
      stencilZFail: mo,
      stencilZPass: mo
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class $k {
  constructor(t) {
    this.plane = t, this.group = new me(), this.on = !1, this.away = new Nd(), this.caps = [], this.drawn = [], this.frame = new ft(new mn(), new Ht({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(Vs(o), [...n.get(Vs(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const d of y5(c, this.plane)) this.follow(d, c, r);
        this.follow(new he(c.geometry, new Le({ color: o, opacity: Ok, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof ft);
        u && this.follow(new ft(u.geometry, new Ht({ color: u.material.color, linewidth: 1, opacity: Bk, ...i })), c, 3);
      }
      const l = zk(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - zu, Math.max(zu, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(Bu[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: f } of this.drawn) f.visible = d.visible;
    const l = n.getSize(new R()).length(), c = n.getCenter(new R());
    for (const d of this.caps)
      d.scale.set(l, l, 1), d.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, d.position), d.lookAt(d.position.clone().sub(this.plane.normal));
    const u = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new mn().setPositions(u.flatMap((d, f) => [...d.toArray(), ...u[(f + 1) % 4].toArray()]));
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
    const l = s(a.p.clone().addScaledVector(Bu[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function jk({ ref: e, section: t, onSection: n, spot: i }) {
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
const Sp = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function Wk(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * Sp(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function Ap(e, t, n) {
  const i = new R(...e.at), r = new R(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Sp(n))), target: t.localToWorld(i) };
}
const Cp = 1e6, $u = 10, _k = 42, Uk = 4e3, Hk = Math.PI / 12, ju = 1.8, Gk = 2, Wu = 0.9, qk = 320, ei = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function uo(e, t) {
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
const _u = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Uu = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function Kk(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), s = n.unschedule ?? ((m) => cancelAnimationFrame(m)), o = t ? _u(t) : [], a = e ? _u(e) : [];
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
    d = !1, Uu(o), n.onDone();
  };
  return u = r(f), () => {
    d && (d = !1, u && s(u), Uu(o));
  };
}
const Yk = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), Xk = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function il(e, t, n) {
  if (!e.controls) return !1;
  const i = new R().fromArray(t.position), r = new R().fromArray(t.target);
  if (!sp(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new R()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), ap(e.camera, n);
}
function Np(e, t) {
  return !e.controls || !sp(e.camera.position, e.controls.target, t) ? !1 : ap(e.camera, t);
}
function nn(e, t) {
  e.plate && (e.scene.remove(e.plate), pe(e.plate), e.plate = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? Zk(e) : null, i = e.floorGrid && n === null ? t ?? Jk(e) : null;
  e.plateSize = i, n !== null && (e.plate = Hv(n, e.pitch), e.plate.position.z = e.part ? Qk(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = Uv(i, e.pitch), e.keptClear && e.plate.add(Gv(e.keptClear)), e.scene.add(e.plate));
}
function Qk(e) {
  const t = new st();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function Zk(e) {
  const { min: t, max: n } = e.part ? new st().setFromObject(e.part) : Gr(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function Jk(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new st().setFromObject(e.part) : Gr(e.sketch)).getSize(new R()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Ho(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && up(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, ti(e), Ws(e);
}
function Go(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Hr(e.part, e.previewing) : null;
  S5(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  ti(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = Hr(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    sn(e, l), n.onSection?.(l);
  }
  e.render();
}
function Ar(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (pe(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = rl(e, i);
  o.length && e.trail.add(k5(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], u = (i.marks ?? []).filter((d) => d.kind === l).sort((d, f) => Math.abs(d.at - c) - Math.abs(f.at - c))[0];
    u && e.trail.add(Qa(u.where, a === "catch" ? "warn" : "fail", s * 1.2, Ae));
  }
  e.render(!0);
}
function rl(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, N5(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function Pp(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), rl(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Kr = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function Hu(e, t) {
  !e.controls || !e.part || (e.leaving = Kr(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Kr(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function Gu(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Kr(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? Ap(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new R(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), Yr(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const ol = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new me();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(v5(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function Ep(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (pe(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(ol(e, i));
      const n = t?.gap;
      n && e.ruler.add(M5([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Ae));
    }
    e.render(!0);
  }
}
function Dp(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (pe(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(ol(e, n));
    }
    e.render(!0);
  }
}
function on(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, pe(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(ol(e, t, !0))), e.render(!0));
}
function qu(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, Ep(e, null), Dp(e, null), on(e, null), Ar(e, void 0, !1);
}
const e3 = 1.1;
function vi(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new R(), added: 0 };
}
function Ws(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, vi(e), e.explode) {
    const t = Hr(e.part), n = t.getCenter(new R()).sub(e.box.getCenter(new R())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new _m()).radius / Math.sin(r) * e3, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function sl(e) {
  e.controls && (e.keptClear && e.plateSize ? Yv(e.camera, e.controls, e.plateSize) : Ri(e.camera, e.controls, e.box));
}
function Ku(e, t) {
  if (!e.part) return;
  vi(e), e.explode && up(e.part, 0), e.box = g5(e.part, !!e.keptClear), e.size = e.box.getSize(new R()).length(), e.quiet = !0, (e.framed ? Np(e, e.box) : t && il(e, t, e.box)) || sl(e), e.quiet = !1, e.framed = !0;
}
function Yu(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Ri(e.camera, e.controls, new st(new R(-50, -50, 0), new R(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function t3(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), ti(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Gr(e.sketch), i = n.getCenter(new R());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Gr(e.sketch), e.size = e.box.getSize(new R()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? Np(e, e.box) : t ? il(e, t, e.box) : !1;
  o || Ri(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && Yr(e, r);
}
function qo(e, t, n) {
  e.sketch = t ? js(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), t3(e, n);
}
function di(e, t) {
  e.change && (e.root.remove(e.change), pe(e.change)), e.change = t && e.part ? kk(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Mp(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), ti(e));
}
function n3(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function i3(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, n3(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, sl(e), e.quiet = !1), e.render();
  };
  if (i || ei()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (Z.settle * 1e3));
    s(uo(l, se.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const Xu = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function Yr(e, t, n) {
  const i = e.controls;
  if (!i || ei()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = Xu(t.position, t.target), o = Xu(r.position, r.target), a = un.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (Z.arrive * 1e3)), d = uo(u, se.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const f = s.turn + a * d, m = un.lerp(s.tilt, o.tilt, d), p = new R(Math.cos(f) * Math.cos(m), Math.sin(f) * Math.cos(m), Math.sin(m));
      e.camera.position.copy(i.target).addScaledVector(p, un.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function Ko(e, t, n, i) {
  if (i || ei()) {
    if (!t) return;
    e.root.remove(t), pe(t);
    return;
  }
  const r = t ?? new me();
  e.fading = {
    group: r,
    cancel: Kk(t, n, {
      seconds: Z.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), pe(r), e.render();
      }
    })
  };
}
function cr(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), pe(t.group));
}
function r3(e) {
  const t = e.controls;
  if (!t || ei()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new R(0, 0, 1), s = performance.now(), o = Z.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Hk * uo(l, se.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function _s(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), pe(e.purge), e.purge = null);
}
function o3(e) {
  if (!e.plate || !e.plateSize || ei()) return !1;
  const [t, n] = e.plateSize, i = qv(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * uo(a / ju, se.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - ju - Gk;
    if (r.opacity = c <= 0 ? Wu : Wu * (1 - Math.min(1, c / Z.settle)), e.render(), c < Z.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    _s(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function Qu(e, t, n) {
  !t || n.current || (n.current = o3(e));
}
function s3(e, t, n, i) {
  return (e.localToWorld(new R().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function sn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Ki(e.part)));
    const n = Hr(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: s3(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(Cp);
  e.render();
}
function Yo(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (pe(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...hk(r, e.plane, e.size));
    }
    e.render();
  }
}
function fi(e, t, n, i) {
  for (const o of e.marks.children) pe(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = x5(o.face, o.severity, e.plane, Ae);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = Wv, c.add(b5(o.face, e.plane, Ae))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = Qa(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Ae
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = w5(o.line, o.at, s, e.plane, Ae);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function Zu(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Ju(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function ti(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) Xa(n.name) && (n.visible = t);
}
function ed(e, t, n) {
  l5(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, ti(e);
}
function a3(e) {
  const t = new st();
  for (const n of e.children) {
    if (!n.isMesh || Ke(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const l3 = 10;
function Fi(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function c3(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((V) => V !== o), l = t.min.toArray(), c = t.max.toArray(), u = (V) => {
    const W = e.localToWorld(new R(V[0], V[1], V[2])).project(i);
    return { x: (W.x + 1) / 2 * r, y: (1 - W.y) / 2 * s, z: W.z, world: e.localToWorld(new R(V[0], V[1], V[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let f = null;
  for (const V of [l, c])
    for (const W of [l, c]) {
      const U = (_) => {
        const H = [0, 0, 0];
        return H[o] = _[o], H[a[0]] = V[a[0]], H[a[1]] = W[a[1]], H;
      }, ae = u(U(l)), $ = u(U(c)), ee = u(U(l.map((_, H) => (_ + c[H]) / 2)));
      if (ee.z > 1) continue;
      const Y = n === "z" ? ee.x : W === l ? -ee.world.distanceTo(i.position) : -1 / 0;
      (!f || Y > f.score) && (f = { a: ae, b: $, mid: ee, score: Y, ends: [U(l), U(c)] });
    }
  if (!f) return null;
  const m = c[o] - l[o];
  let p = f.b.x - f.a.x, g = f.b.y - f.a.y;
  const x = Math.hypot(p, g);
  if (!m || x < 1) return null;
  p /= x, g /= x, (p < -0.2 || Math.abs(p) <= 0.2 && g > 0) && (p = -p, g = -g);
  const b = f.ends[0].map((V, W) => (V + f.ends[1][W]) / 2), v = (V) => {
    const W = [...b];
    W[V] += Math.sign(b[V] - (l[V] + c[V]) / 2) * m * 0.1;
    const U = u(W);
    return { k: V, away: Math.hypot(U.x - f.mid.x, U.y - f.mid.y), right: U.x - f.mid.x };
  }, M = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(v).sort((V, W) => W.right - V.right)[0], A = Math.sign(b[M.k] - (l[M.k] + c[M.k]) / 2) * m * 0.1 * u3 / Math.max(M.away, 0.5), D = f.ends.map((V) => V.map((W, U) => U === M.k ? W + A : W)), N = [f.ends[0], D[0], D[1], f.ends[1]].map(u).map((V) => [V.x, V.y]);
  let P = f.mid.x - d.x, S = f.mid.y - d.y;
  const T = Math.hypot(P, S) || 1;
  return P /= T, S /= T, {
    edge: [f.mid.x, f.mid.y],
    out: [P, S],
    dir: [p, g],
    pxPerMm: x / m,
    line: N
  };
}
const u3 = 40, ur = 14, Lp = 800;
function td(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new R();
  for (const p of Vi(e.part, t)) {
    const g = p.geometry.getAttribute("position");
    for (let x = 0; x < g.count; x += Math.ceil(g.count / Lp))
      p.localToWorld(a.fromBufferAttribute(g, x)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (p, g, x) => Math.max(g, Math.min(p, x)), u = l.left + l.width - n.offsetWidth, d = r + ur <= u ? r + ur : i - ur - n.offsetWidth >= l.left ? i - ur - n.offsetWidth : u, f = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const m = Fi(e.covers, c(d, l.left, u), f, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(m[0])}px, ${Math.round(m[1])}px)`;
}
function d3(e) {
  const t = new st();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function f3(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = Fi(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const h3 = 4;
function p3(e, t, n, i) {
  const r = [], s = new R(), o = Math.ceil(t.reduce((d, f) => d + f.geometry.getAttribute("position").count, 0) / Lp);
  for (const d of t) {
    const f = d.geometry.getAttribute("position");
    for (let m = 0; m < f.count; m += o)
      d.localToWorld(s.fromBufferAttribute(f, m)).project(e.camera), r.push(new dt((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new Wm().setFromPoints(r).getCenter(new dt()), l = new dt(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + h3));
}
function m3(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? Pp(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, f = u[d];
    for (const T of [l.handle, l.tag]) T && (T.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: m, top: p, width: g, height: x } = e.free, b = (T, V, W, U) => Fi(e.covers, Math.max(m, Math.min(T, m + g - W)), Math.max(p, Math.min(V, p + x - U)), W, U), v = l.handle.offsetWidth, w = l.handle.firstElementChild?.offsetWidth ?? v, M = p3(e, rl(e, c).meshes, f, w);
    let [A, D] = b(M.x - v / 2, M.y - v / 2, v, v);
    r && Math.hypot(A + v / 2 - r[0], D + v / 2 - r[1]) < v / 2 + 12 && (A = r[0] - v - 14);
    for (let T = 0; T < 6 && s.some(([V, W]) => Math.hypot(V - A, W - D) < v); T++) A += 12;
    s.push([A, D]);
    const N = u[Math.max(0, d - 1)], P = u[Math.min(u.length - 1, d + 1)], S = Math.atan2(P.y - N.y, P.x - N.x);
    if (l.handle.style.transform = `translate(${A}px, ${D}px) rotate(${Math.abs(S) > Math.PI / 2 ? S + Math.PI : S}rad)`, l.tag) {
      const T = D - l.tag.offsetHeight - 8, V = b(A + v / 2 - l.tag.offsetWidth / 2, T < p ? D + v + 8 : T, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(V[0])}px, ${Math.round(V[1])}px)`;
    }
  }
}
const nd = ({ scenery: e = !0, explode: t }) => e && !t;
function E6(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: f, explode: m, className: p } = e, g = nd(e), [x, b] = F(!1), v = x || !!e.gridfinity, w = I(null), M = I(null), A = I(null), D = I(null), N = I(null), P = I(null), S = I(e);
  S.current = e;
  const T = I(!1), V = I([]), W = I([]), U = I(/* @__PURE__ */ new WeakSet()), ae = I([]), $ = I(null), ee = I(null), Y = I(null), _ = I([]), [H, Ce] = F(0), [Re, Ne] = F(null), Ft = I([]), Mn = pt(() => xk(e.sketch), [e.sketch?.id]), kt = I(Mn);
  kt.current = Mn;
  const Mt = e.anchors ?? [], Tt = e.sizes ?? [];
  O(() => {
    for (const { current: y } of e.covers ?? [])
      !y || U.current.has(y) || !A.current?.watch || (U.current.add(y), A.current.watch(y));
  });
  const Kt = [...Mt.map((y) => `${y.key}@${y.point.join(",")}`), ...Tt.map((y) => `${y.key}@${y.axis}`)].join("|");
  qe(() => {
    e.anchors?.length && A.current?.place();
  }, [e.anchors]), O(() => {
    A.current?.render();
  }, [Kt]), O(() => {
    const y = M.current;
    if (!y) return;
    const E = new Zo();
    E.background = new wt(Li().stage);
    const L = new $m(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const j = new me(), X = new me(), [B, Q, ne, oe] = [new me(), new me(), new me(), new me()];
    j.add(X, B, Q, ne, oe), E.add(j);
    const le = new Nd(new R(0, 0, -1), Cp), Ve = new $k(le);
    E.add(Ve.group);
    const de = new Vk(E), C = {
      renderer: null,
      scene: E,
      camera: L,
      controls: null,
      plane: le,
      studio: de,
      cut: Ve,
      shade: !0,
      root: j,
      rims: new me(),
      marks: X,
      ruler: B,
      picks: Q,
      hover: ne,
      over: "",
      measured: [],
      chosen: null,
      trail: oe,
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
      pitch: $u,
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
      localBox: null
    };
    A.current = C, y.__nurbViewer = C;
    try {
      C.renderer = Ik();
    } catch {
      y.setAttribute("data-nogl", "");
    }
    const Ue = C.renderer?.domElement ?? null;
    let Bt, zt;
    const si = () => {
      de.furnish(C.renderer), C.render();
    };
    if (C.renderer && Ue) {
      C.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), C.renderer.localClippingEnabled = !0, Ue.className = "block h-full w-full";
      const { renderer: ce } = C;
      de.furnish(ce), Ue.addEventListener("webglcontextrestored", si), y.appendChild(Ue), C.controls = new Z5(L, Ue), Bt = Q5(Ue, C.controls, () => {
        D.current = N.current = null;
      }), zt = ik(y, C.controls, { wake: () => C.render(!0), whole: sm });
    }
    const Se = () => {
      if (C.raf = 0, !C.renderer || !C.controls) return;
      const ce = zt.push(), ue = C.controls.update() || ce;
      ue || C.controls.stopMotion(), C.shade && (C.shade = !1, de.cast(C.renderer, d3(C))), C.renderer.render(E, L);
      const Fe = S.current.piece;
      Fe && C.part && C.loaded === C.generation && (C.outline ??= new Ek(), C.outline.draw(C.renderer, L, Vi(C.part, Fe.index), gn() ? 15593974 : 1185825)), w.current && lk(w.current, L), C.place(), ue && C.render(!0);
    };
    C.place = () => {
      const ce = y.getBoundingClientRect();
      C.covers = (S.current.covers ?? []).flatMap(({ current: He }) => {
        const Ee = He?.getBoundingClientRect();
        return Ee?.width ? [[Ee.left - ce.left, Ee.top - ce.top, Ee.bottom - ce.top]] : [];
      });
      const ue = C.part?.children.find((He) => He.isMesh && !Ke(He.name));
      let Fe = null;
      for (const [He, Ee] of (S.current.anchors ?? []).entries()) {
        const te = V.current[He];
        if (!te) continue;
        const Oe = Ee.asShown ? C.part : ue, ye = Oe ? Oe.localToWorld(new R(...Ee.point)).project(L) : null;
        if (!ye || ye.z > 1 || !Ee.asShown && (C.explode || C.previewing) || C.loaded !== C.generation) {
          te.style.visibility = "hidden";
          continue;
        }
        const rt = (ye.x + 1) / 2 * C.lastW, ot = C.free.left + C.free.width, De = rt > ot - qk;
        te.toggleAttribute("data-flip", De), te.style.visibility = "visible";
        const Be = (1 - ye.y) / 2 * C.lastH;
        if (Ee.asShown && (Fe = [rt, Be]), Ee.keepVisible) {
          const $t = rt - (De ? te.offsetWidth : 0), Qt = Math.max(C.free.left + 10, Math.min($t, ot - te.offsetWidth - 10)), An = C.free.top + C.free.height, Cn = Be + te.offsetHeight + 24 < An, Zi = $t === Qt ? 0 : Cn ? 20 : -te.offsetHeight - 10, Ji = Math.max(C.free.top + 12, Math.min(Be + Zi, An - te.offsetHeight - 10));
          te.style.setProperty("--pin-x", `${$t - Qt}px`), te.style.setProperty("--pin-y", `${Be - Ji}px`), te.style.transform = `translate(${Qt}px, ${Ji}px)`;
        } else
          te.style.transform = `translate(${rt}px, ${Be}px)${De ? " translateX(-100%)" : ""}`;
      }
      for (const [He, Ee] of (S.current.sizes ?? []).entries()) {
        const te = W.current[He], Oe = ae.current[He];
        if (Oe && (Oe.style.visibility = "hidden"), !te) continue;
        const ye = !ue || !C.localBox || C.explode ? null : c3(ue, C.changeBox ?? C.localBox, Ee.axis, L, C.lastW, C.lastH);
        if (!ye || ye.edge[0] < 0 || ye.edge[0] > C.lastW || ye.edge[1] < 0 || ye.edge[1] > C.lastH) {
          te.style.visibility = "hidden";
          continue;
        }
        te.style.visibility = "visible", te.dataset.dx = String(ye.dir[0]), te.dataset.dy = String(ye.dir[1]), te.dataset.pxMm = String(ye.pxPerMm);
        const [rt, ot] = ye.out, De = te.offsetWidth / 2, Be = te.offsetHeight / 2;
        if (Ee.line && Oe) {
          const [lm, Nn, Pn, cm] = ye.line, [um, dm, fm] = Oe.querySelectorAll("line");
          for (const [Zt, ci, Tl] of [[um, lm, Nn], [dm, Nn, Pn], [fm, Pn, cm]])
            Zt.setAttribute("x1", String(ci[0])), Zt.setAttribute("y1", String(ci[1])), Zt.setAttribute("x2", String(Tl[0])), Zt.setAttribute("y2", String(Tl[1]));
          Oe.querySelectorAll("circle").forEach((Zt, ci) => {
            Zt.setAttribute("cx", String([Nn, Pn][ci][0])), Zt.setAttribute("cy", String([Nn, Pn][ci][1]));
          }), Oe.style.visibility = "visible";
          const { left: vl, top: kl, width: hm, height: pm } = C.free, Ml = Fi(C.covers, Math.max(vl + 4, Math.min((Nn[0] + Pn[0]) / 2 - De, vl + hm - 2 * De - 4)), Math.max(kl + 4, Math.min((Nn[1] + Pn[1]) / 2 - Be, kl + pm - 2 * Be - 4)), 2 * De, 2 * Be);
          te.style.transform = `translate(${Ml[0]}px, ${Ml[1]}px)`;
          continue;
        }
        const $t = l3 + Math.min(rt ? De / Math.abs(rt) : 1 / 0, ot ? Be / Math.abs(ot) : 1 / 0), Qt = ye.edge[0] + rt * $t - De, An = ye.edge[1] + ot * $t - Be, { left: Cn, top: Zi, width: Ji, height: am } = C.free, wl = Fi(C.covers, Math.max(Cn + 4, Math.min(Qt, Cn + Ji - 2 * De - 4)), Math.max(Zi + 4, Math.min(An, Zi + am - 2 * Be - 4)), 2 * De, 2 * Be);
        te.style.transform = `translate(${wl[0]}px, ${wl[1]}px)`;
      }
      td(C, S.current.piece?.index, ee.current), f3(C, Y.current), m3(C, S.current.playback, _.current, Y.current, Fe);
      const Pe = [];
      for (const [He, Ee] of kt.current.entries()) {
        const te = Ft.current[He];
        if (!te) continue;
        const Oe = C.sketch?.visible ? C.sketch.localToWorld(Ee.point.clone()).project(L) : null, [ye, rt] = [te.offsetWidth, te.offsetHeight], ot = Oe ? (Oe.x + 1) / 2 * C.lastW - ye / 2 : 0, De = Oe ? (1 - Oe.y) / 2 * C.lastH - rt / 2 : 0, Be = !!Oe && Oe.z <= 1 && Pe.every(([$t, Qt, An, Cn]) => ot > An || ot + ye < $t || De > Cn || De + rt < Qt);
        te.style.visibility = Be ? "visible" : "hidden", Be && (te.style.transform = `translate(${ot}px, ${De}px)`, Pe.push([ot - 4, De - 4, ot + ye + 4, De + rt + 4]));
      }
    }, C.render = (ce) => {
      ce || (C.shade = !0), !(!C.renderer || C.raf) && (C.raf = requestAnimationFrame(Se));
    };
    const ai = (ce, ue) => {
      const Fe = Math.floor(ce), Pe = Math.floor(ue);
      !Fe || !Pe || Fe === C.lastW && Pe === C.lastH || (C.lastW = Fe, C.lastH = Pe, C.renderer?.setSize(Fe, Pe, !1), li(!0));
    }, li = (ce) => {
      const ue = S.current.free?.current?.getBoundingClientRect(), Fe = y.getBoundingClientRect(), Pe = ue?.width && ue.height ? { left: ue.left - Fe.left, top: ue.top - Fe.top, width: ue.width, height: ue.height } : { left: 0, top: 0, width: C.lastW, height: C.lastH }, He = (S.current.covers ?? []).flatMap(({ current: Ee }) => {
        const te = Ee?.getBoundingClientRect();
        return te?.width && te.height > Pe.height * (C.beside ? 0.28 : 0.34) ? [te.left - Fe.left - 16 - Pe.left] : [];
      });
      C.beside = He.length > 0, ue && (Pe.width = Math.max(Pe.width / 2, Math.min(Pe.width, ...He))), ue && (y.style.setProperty("--free-left", `${Pe.left}px`), y.style.setProperty("--free-bottom", `${C.lastH - Pe.top - Pe.height}px`)), i3(C, Pe, !!S.current.camera || C.touched || !!C.nudgeRaf || !!C.before, ce || !C.free.width);
    }, Yt = new ResizeObserver((ce) => {
      const ue = ce[ce.length - 1].contentRect;
      ai(ue.width, ue.height);
    });
    Yt.observe(y), ai(y.clientWidth, y.clientHeight);
    const Ie = S.current.free?.current, Xt = Ie ? new ResizeObserver(() => {
      y.clientWidth === C.lastW && y.clientHeight === C.lastH && li(!1);
    }) : null;
    Ie && Xt?.observe(Ie), C.watch = (ce) => Xt?.observe(ce);
    const ml = C.report = () => {
      C.camTimer = null, C.controls && S.current.onCamera?.({
        position: C.camera.position.toArray(),
        target: C.controls.target.toArray()
      });
    }, fo = () => {
      C.before && (C.before = null, S.current.onTurned?.());
    }, gl = () => {
      C.render(!0), !(C.quiet || !C.part && !C.sketch) && (C.touched = !0, Ne(null), fo(), C.camTimer && clearTimeout(C.camTimer), C.camTimer = setTimeout(ml, 250));
    };
    C.controls?.addEventListener("change", gl);
    function sm(ce) {
      if (!C.controls || !(C.part || C.sketch)) return;
      const ue = Kr(C), Fe = ue.position.clone().sub(ue.target);
      C.controls.stopMotion(), C.quiet = !0, vi(C), ce && !C.keptClear ? Ri(C.camera, C.controls, C.box, Fe) : sl(C), Ws(C), C.quiet = !1, C.touched = !0, Ne(null), fo(), Yr(C, ue, C.report);
    }
    const yl = () => {
      C.hand = !0, C.nudgeRaf && (cancelAnimationFrame(C.nudgeRaf), C.nudgeRaf = 0, C.quiet = !1, fo());
    }, xl = () => {
      C.hand = !!C.controls?.hasPointer() || !!zt?.holds();
    };
    C.controls?.addEventListener("start", yl), C.controls?.addEventListener("end", xl);
    const bl = new MutationObserver(() => {
      E.background = new wt(Li().stage), C.plate && nn(C, C.plateSize), C.sketch && yk(C.sketch), Ar(C, C.previewing || S.current.trail ? S.current.playback : void 0, S.current.trail), de.tint(), C.render();
    });
    return bl.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      bl.disconnect(), Yt.disconnect(), Xt?.disconnect(), C.freeRaf && cancelAnimationFrame(C.freeRaf), C.outline?.dispose(), C.raf && cancelAnimationFrame(C.raf), C.nudgeRaf && cancelAnimationFrame(C.nudgeRaf), C.camTimer && (clearTimeout(C.camTimer), ml()), C.generation++, C.targetGeneration++;
      for (const ce of [C.rims, C.ruler, C.picks, C.hover, C.trail]) pe(ce);
      C.controls?.removeEventListener("change", gl), C.controls?.removeEventListener("start", yl), C.controls?.removeEventListener("end", xl), Bt?.(), zt?.leave(), C.controls?.dispose(), Ve.dispose(), de.dispose(), _s(C);
      for (const ce of X.children) pe(ce);
      cr(C), C.part && pe(C.part), C.sketch && pe(C.sketch), C.change && pe(C.change), C.ghost && (C.ghost.geometry.dispose(), C.ghost.material.dispose()), C.plate && pe(C.plate), Ue?.removeEventListener("webglcontextrestored", si), C.renderer && Fk(C.renderer), delete y.__nurbViewer, A.current = null;
    };
  }, []), O(() => {
    const y = A.current;
    if (!y || !y.controls) return;
    const E = ++y.generation;
    cr(y);
    const L = () => {
      y.part && (y.root.remove(y.part), y.ghost && y.part.remove(y.ghost), pe(y.part), y.part = null, y.localBox = null);
    };
    if (!t && !e.comparison) {
      qu(y), L(), di(y, null), Ot(y, null), y.pieces = 0, S.current.onPieces?.([]), nn(y, S.current.bed), Yu(y), y.cut.detach(), fi(y, [], null, null), sn(y, S.current.section);
      return;
    }
    const j = new Sl();
    (e.comparison ? j.parseAsync(Uint8Array.from(atob(e.comparison.glb), (B) => B.charCodeAt(0)).buffer, "") : j.loadAsync(t)).then((B) => {
      if (E !== y.generation) {
        pe(B.scene);
        return;
      }
      const Q = r5(B.scene, y.plane, Ae);
      if (y.loaded = E, y.loadedUrl = t ?? void 0, !Q.children.length) {
        L(), pe(Q), y.cut.detach(), fi(y, [], null, null), sn(y, S.current.section);
        return;
      }
      qu(y);
      const ne = y.part;
      ne && y.ghost && ne.remove(y.ghost), y.ghost && Q.add(y.ghost), Ju(Q, nd(S.current)), S.current.comparison && Zu(Q, S.current.comparison.layer), y.hardware = S.current.hardware ?? !0, S.current.seeThrough && gu(Q, !0), y.root.add(Q, y.rims), y.part = Q, y.localBox = a3(Q), di(y, null), Ot(y, null);
      const oe = a5(Q);
      y.pieces = oe.length, ed(y, Q, S.current.hiddenPieces ?? []), Ku(y, S.current.camera), Ho(y, S.current.explode ?? 0, S.current.up), y.posed = "", Go(y, S.current.playback, { ...S.current, section: null }), Ar(y, S.current.playback, S.current.trail), S.current.onPieces?.(oe), Ce((de) => de + 1), nn(y, S.current.bed), Qu(y, S.current.purge, T), P.current = S.current.camera ?? null, di(y, S.current.change), y.cut.detach(), sn(y, S.current.section), Yo(y, S.current), fi(y, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges);
      const le = y.sketch;
      qo(y, S.current.sketch, null);
      const Ve = ne && le ? new me().add(ne, le) : ne ?? le;
      Ve && (y.root.add(Ve), Ko(y, Ve, Q, !!S.current.instantSwap)), S.current.follow && (Hu(y, !0), Gu(y, S.current.follow, S.current.onTurned)), y.render();
    }).catch((B) => {
      if (E !== y.generation) return;
      di(y, S.current.change), S.current.comparison?.failed();
      const Q = y.sketch;
      qo(y, S.current.sketch, null), Ko(y, Q, y.sketch, !0), y.render(), console.warn(`ViewerIsland: could not load ${t}`, B);
    });
  }, [t, e.comparison?.glb]), O(() => {
    const y = A.current;
    !y || !e.comparison || (Zu(y.part, e.comparison.layer), y.render());
  }, [e.comparison?.layer]), O(() => {
    const y = A.current;
    if (!y) return;
    const { sketch: E } = S.current;
    if (t && y.loaded !== y.generation || !E && !y.sketch) return;
    cr(y);
    const L = y.sketch;
    qo(y, E, S.current.camera), y.part || nn(y, S.current.bed), Ko(y, L, y.sketch, !1), y.render();
  }, [e.sketch?.id]);
  const Yi = JSON.stringify(e.change ?? null);
  O(() => {
    const y = A.current;
    !y || t && y.loaded !== y.generation || !e.change && !y.change || (di(y, e.change), y.render());
  }, [Yi]);
  const ni = (i ?? [0, 0, 0]).join(",");
  O(() => {
    const y = A.current;
    if (!y || !y.controls) return;
    const E = ++y.targetGeneration;
    if (y.ghost && (y.ghost.parent?.remove(y.ghost), y.ghost.geometry.dispose(), y.ghost.material.dispose(), y.ghost = null), !n) {
      y.render();
      return;
    }
    new Sl().loadAsync(n).then((L) => {
      if (E !== y.targetGeneration) {
        pe(L.scene);
        return;
      }
      const j = Xk(L.scene);
      if (!j) return;
      j.attributes.normal || j.computeVertexNormals();
      const X = new he(
        j,
        new Md({
          color: Ae.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: wn,
          clippingPlanes: [y.plane]
        })
      );
      X.name = "target";
      const B = ni.split(",").map(Number);
      X.position.set(B[0], B[1], B[2]), y.ghost = X, y.part?.add(X), y.render();
    }).catch(() => {
    });
  }, [n, ni]), qe(() => {
    const y = A.current;
    y && Yo(y, S.current);
  }, [t, e.holes, e.activeSize]), qe(() => {
    D.current = N.current = null, M.current && (M.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Tn = e.follow?.id;
  qe(() => {
    const y = A.current;
    y && Hu(y, !!Tn);
  }, [Tn]);
  const it = I(e.posedBy);
  qe(() => {
    const y = A.current;
    if (!y) return;
    const E = y.loadedUrl === t ? e.playback : void 0, L = it.current !== e.posedBy;
    L && !it.current && (y.recut = y.cut.keep()), L && !e.posedBy && (y.recut?.(), y.recut = null), it.current = e.posedBy, Go(y, E, L ? { ...S.current, section: null } : S.current), Ar(y, E, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), qe(() => {
    const y = A.current;
    y && Ep(y, e.measurement);
  }, [e.measurement]), qe(() => {
    const y = A.current;
    y && Dp(y, e.selected);
  }, [e.selected]), O(() => {
    const y = A.current;
    y && !e.measuring && on(y, null);
  }, [e.measuring]), O(() => {
    const y = A.current;
    !y || y.loaded !== y.generation || fi(y, r ?? [], s, o);
  }, [r, s, o]), O(() => {
    const y = A.current;
    y && (Ju(y.part, g), y.render());
  }, [g]), O(() => A.current?.render(!0), [e.motionHandles]), O(() => {
    const y = A.current;
    y && (y.hardware = e.hardware ?? !0, ti(y), y.render());
  }, [e.hardware]), O(() => {
    const y = A.current;
    y && (y.floorGrid = e.floorGrid ?? !0, y.openFloor = !!e.openFloor, y.keptClear = e.keptClear, y.floorGrid || _s(y), nn(y, a), Yu(y), y.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear)]);
  const ii = !!e.seeThrough;
  O(() => {
    const y = A.current;
    y?.part && (cr(y), gu(y.part, ii), y.render());
  }, [ii]);
  const ri = I(d);
  O(() => {
    const y = A.current, E = ri.current;
    ri.current = d, !(!y || d === void 0 || d === E || y.before) && r3(y);
  }, [d]), O(() => {
    const y = A.current;
    y && Qu(y, f, T);
  }, [f, a?.[0], a?.[1]]), O(() => {
    let y = null;
    const E = () => {
      b(!0), y && clearTimeout(y), y = setTimeout(() => b(!1), Uk);
    };
    return window.addEventListener("nurb:gridfinity", E), () => {
      window.removeEventListener("nurb:gridfinity", E), y && clearTimeout(y);
    };
  }, []), O(() => {
    const y = A.current;
    y && (y.pitch = v ? _k : $u, nn(y, S.current.bed), y.render());
  }, [v]);
  const Xi = (l ?? [0, 0, 1]).join(",");
  O(() => {
    const y = A.current;
    if (!y) return;
    const E = new R(...Xi.split(",").map(Number)).normalize();
    y.root.quaternion.setFromUnitVectors(E, new R(0, 0, 1)), y.root.updateMatrixWorld(!0), y.part && (Ku(y, S.current.camera), Ho(y, y.explode, S.current.up), nn(y, S.current.bed), sn(y, S.current.section), Yo(y, S.current), fi(y, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges)), y.render();
  }, [Xi]), O(() => {
    const y = A.current;
    if (y) {
      y.measured.length && y.explode !== (m ?? 0) && S.current.onMeasure?.(null), Ho(y, m ?? 0, S.current.up), !m && y.loadedUrl === t && Go(y, S.current.playback, { ...S.current, section: null });
      for (const E of y.picks.children) E.matrixWorldNeedsUpdate = !0;
    }
  }, [m]), O(() => {
    const y = A.current;
    y && sn(y, c);
  }, [c]);
  const Sn = e.screen ? JSON.stringify(e.screen) : null;
  O(() => {
    const y = A.current, E = Sn && y?.part ? Pk(y.part, JSON.parse(Sn)) : null;
    if (!(!y || !E))
      return y.render(!0), () => {
        E(), A.current === y && y.render(!0);
      };
  }, [Sn, H]);
  const Ze = e.flow ?? null;
  O(() => {
    const y = A.current, E = Ze && y?.part ? Sk(y.part, Ze) : null;
    if (!y || !E || !Ze) return;
    let L = 0;
    const j = performance.now(), X = ei(), B = () => {
      E(X ? 1.01 : Math.min((performance.now() - j) / (Ze.seconds * 1e3), 1) * 1.01), y.render(), !X && performance.now() - j < Ze.seconds * 1e3 && (L = requestAnimationFrame(B));
    };
    B();
    const Q = setTimeout(() => {
      E(0), y.render();
    }, Ze.seconds * 1e3 + 600);
    return () => {
      cancelAnimationFrame(L), clearTimeout(Q), E(0), A.current === y && y.render();
    };
  }, [Ze?.key]);
  const nm = (e.hiddenPieces ?? []).join(",");
  O(() => {
    const y = A.current;
    y?.part && (ed(y, y.part, S.current.hiddenPieces ?? []), sn(y, S.current.section));
  }, [nm]), O(() => {
    const y = A.current;
    y && Gu(y, S.current.follow, S.current.onTurned);
  }, [Tn]), qe(() => {
    const y = A.current;
    y && (td(y, e.piece?.index, ee.current), y.render());
  }, [e.piece]);
  const ul = !!e.onPick || !!e.measuring;
  O(() => {
    const y = A.current;
    y && ul && Ot(y, null);
  }, [ul]), O(() => {
    const y = A.current;
    if (!y || !(y.part || y.sketch) || !u || Yk(u, P.current) || (P.current = u, y.before)) return;
    y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !0;
    const E = il(y, u, y.box);
    y.quiet = !1, E && y.render();
  }, [u]);
  function im(y) {
    const E = A.current;
    if (!(!E?.controls || !(E.part || E.sketch))) {
      if (E.nudgeRaf && cancelAnimationFrame(E.nudgeRaf), E.nudgeRaf = 0, E.quiet = !1, E.controls.stopMotion(), vi(E), y === "home")
        Ri(E.camera, E.controls, E.box);
      else {
        const L = E.camera.position.distanceTo(E.controls.target);
        E.box.getCenter(E.controls.target), E.camera.position.fromArray(y), y[0] === 0 && y[1] === 0 && (E.camera.position.y = -1e-6), E.camera.position.setLength(L).add(E.controls.target), E.controls.update();
      }
      Ws(E);
    }
  }
  function rm(y) {
    const E = A.current;
    if (!E?.controls || !E.part) return;
    const L = { position: E.camera.position.clone(), target: E.controls.target.clone() };
    E.controls.stopMotion(), vi(E);
    const { position: j, target: X } = Ap(y, E.part, E.camera);
    E.quiet = !0, E.camera.position.copy(j), E.controls.target.copy(X), E.controls.update(), E.quiet = !1, E.touched = !0, E.before && (E.before = null, S.current.onTurned?.()), Yr(E, L, () => {
      Ne(y.name), E.report();
    }), E.render(!0);
  }
  function dl() {
    const y = A.current;
    y?.before && (y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !1, y.before = null, S.current.onTurned?.());
  }
  const oi = (y, E) => {
    const L = M.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const j = new jm();
    return j.setFromCamera(
      new dt((y.clientX - L.left) / L.width * 2 - 1, -((y.clientY - L.top) / L.height) * 2 + 1),
      E.camera
    ), j;
  };
  function Qi(y, E, L, j = !1, X = L) {
    const B = (y.part?.children ?? []).filter((C) => C.isMesh && C.visible), Q = (C) => !y.cut.on || y.plane.distanceToPoint(C.point) >= 0, ne = E.intersectObjects(B.filter((C) => !Ke(C.name)), !1).find(Q), oe = X ? E.intersectObjects(B.filter((C) => C.name === "context"), !1).find(Q) : void 0, le = oe && (!ne || oe.distance < ne.distance) ? oe : ne, Ve = (C) => 2 * Math.tan(un.degToRad(y.camera.fov / 2)) * C / (y.free.height || y.lastH || 1);
    if (y.part && !y.cut.on) {
      const C = I5(E.ray.clone().applyMatrix4(y.part.matrixWorld.clone().invert()), B.filter((Bt) => !Ke(Bt.name)));
      if (C && (!le || le.distance > C.far && C.found.feature.across < Ve(C.far) * 40)) return C.found;
    }
    if (!le?.face || le.faceIndex == null) return null;
    const de = Ve(y.camera.position.distanceTo(le.point));
    return Ii(le.object, le.faceIndex, le.object.worldToLocal(le.point.clone()), le.face.normal, L ? de * (j ? 14 : 7) : 0, le === ne ? "part" : "object");
  }
  function fl(y, E, L) {
    const j = L ?? Qi(y, E, !1, !1, !0);
    if (!j) return null;
    const X = j.feature.on === "object" || ["spot", "curved"].includes(j.feature.kind), B = X ? V5(j) : j, Q = X ? [B] : F5(B, y.part.children.filter((oe) => oe.isMesh && !Ke(oe.name))), ne = `${B.mesh.uuid}:${B.shape.slice(0, 9).join()}`;
    return y.chosen = { id: ne, found: Q }, { ...B.feature, id: ne, count: Q.length };
  }
  function om(y, E, L) {
    if (Qi(y, E, !1)?.feature.kind === "hole") return null;
    const j = (y.part?.children ?? []).filter((ne) => ne.isMesh && ne.visible && !Ke(ne.name)), X = (y.part?.children ?? []).filter((ne) => ne.isMesh && ne.visible && ne.name === "context"), B = E.intersectObjects([...j, ...X], !1).find((ne) => !y.cut.on || y.plane.distanceToPoint(ne.point) >= 0);
    if (!B?.face || B.faceIndex == null || B.object.name === "context") return null;
    const Q = 2 * Math.tan(un.degToRad(y.camera.fov / 2)) * y.camera.position.distanceTo(B.point) / (y.free.height || y.lastH || 1);
    return q5(j, B.object, B.faceIndex, B.object.worldToLocal(B.point.clone()), B.face.normal, Q * (L ? 14 : 7));
  }
  function hl(y, E) {
    const L = (y.part?.children ?? []).filter((B) => B.isMesh && B.visible && !Ke(B.name)), j = E.intersectObjects(L, !1)[0];
    if (!j?.face) return;
    const X = j.object.userData.piece?.index;
    return Y5(L.filter((B) => B.userData.piece?.index === X), {
      mesh: j.object,
      point: j.object.worldToLocal(j.point.clone()),
      normal: j.face.normal
    });
  }
  function pl(y, E) {
    const L = S.current.playback;
    if (!L || !E || !y.part || y.loadedUrl !== t || y.loaded !== y.generation) return;
    const j = E.intersectObjects(y.part.children.filter((Q) => Q.visible && Q.isMesh), !1).find((Q) => !y.cut.on || y.plane.distanceToPoint(Q.point) >= 0), X = j?.object.userData.piece;
    if (!j || !X) return;
    const B = L.tracks.findIndex((Q) => Q.pieces.includes(X.index));
    if (B >= 0) return { index: B, piece: X, point: j.point };
  }
  const Ot = (y, E, L, j = "") => {
    const X = $.current, B = M.current?.getBoundingClientRect();
    if (X && B && E && L) {
      X.textContent = Je(E) + j;
      const Q = Math.min(L.clientX - B.left + 14, B.width - X.offsetWidth - 8), ne = Math.min(L.clientY - B.top + 14, B.height - X.offsetHeight - 8);
      X.style.transform = `translate(${Q}px, ${ne}px)`, X.style.visibility = "visible";
    } else X && (X.style.visibility = "hidden");
    M.current && (M.current.style.cursor = E ? "pointer" : ""), !(E === y.lit || !y.part) && (y.lit = E, m5(y.part, E), y.render(!0));
  };
  return /* @__PURE__ */ k(
    "div",
    {
      ref: M,
      className: q("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", p),
      onPointerDown: (y) => {
        const E = A.current, L = S.current.playback;
        if (D.current = null, N.current = y.isPrimary === !1 || E?.controls?.enabled === !1 ? null : [y.clientX, y.clientY], !N.current || !L || !E?.part || y.target !== E.renderer?.domElement || y.button !== 0 || y.shiftKey || y.ctrlKey || y.metaKey) return;
        const j = pl(E, oi(y, E));
        if (!j) return;
        E.controls?.stopMotion();
        const X = L.tracks[j.index], { width: B, height: Q } = y.currentTarget.getBoundingClientRect();
        D.current = {
          id: y.pointerId,
          origin: new dt(y.clientX, y.clientY),
          index: j.index,
          active: !1,
          start: X === L.track ? L.frame : X.positions.indexOf(X.at),
          path: C5(X, j.piece.index, j.point, E.part, E.camera, B, Q)
        };
      },
      onLostPointerCapture: () => {
        D.current = null;
      },
      onPointerCancel: () => {
        D.current = N.current = null;
      },
      onPointerMove: (y) => {
        const E = A.current, L = D.current, { onPiece: j, onPick: X, playback: B } = S.current;
        if (L && B && L.id === y.pointerId) {
          const oe = new dt(y.clientX, y.clientY).sub(L.origin);
          if (!L.active) {
            if (oe.length() <= 5) return y.stopPropagation();
            if (N.current = null, E && Ot(E, null), Math.abs(oe.cross(L.path)) > Math.abs(oe.dot(L.path))) {
              D.current = null;
              return;
            }
            L.active = !0, y.currentTarget.style.cursor = "grabbing";
          }
          y.stopPropagation();
          const le = B.tracks[L.index], Ve = le.positions.length - 1, de = Math.round(oe.dot(L.path) / L.path.lengthSq() * Ve);
          dl(), B.seek(le, Math.max(0, Math.min(Ve, L.start + de)), !0);
          return;
        }
        if (S.current.onSide) {
          if (!E?.part || y.buttons || y.target !== E.renderer?.domElement) return;
          const oe = oi(y, E);
          return on(E, oe && hl(E, oe) || null);
        }
        if (S.current.measuring) {
          if (!E?.part || y.buttons || y.target !== E.renderer?.domElement) return;
          const oe = oi(y, E);
          return on(E, oe && Qi(E, oe, !0));
        }
        if (!E?.part || !E.pieces || !j && !B || X || y.buttons) return;
        const Q = oi(y, E), ne = pl(E, Q);
        ne ? (Ot(E, ne.piece.part || null, y, " · Drag to move"), y.currentTarget.style.cursor = "grab") : Ot(E, Q && j && xu(E.part, Q, E.plane, E.cut.on)?.part || null, y);
      },
      onPointerLeave: () => {
        const y = A.current;
        y && (Ot(y, null), on(y, null));
      },
      onPointerUp: (y) => {
        D.current && (y.currentTarget.style.cursor = ""), D.current = null;
        const E = N.current;
        N.current = null;
        const L = A.current, { onHighlight: j, onPick: X, onPiece: B, measuring: Q, onMeasure: ne, onSelect: oe, onSide: le, onHand: Ve } = S.current;
        if (!E || !L || !j && !X && !B && !Q && !oe && !le || Math.hypot(y.clientX - E[0], y.clientY - E[1]) > 5) return;
        const de = oi(y, L);
        if (!de) return;
        if (le) {
          if (y.button !== 0 || L.loaded !== L.generation) return;
          const Se = hl(L, de);
          return Se === void 0 ? void 0 : (on(L, null), le(Se && { normal: Se.feature.normal, piece: Se.feature.piece }));
        }
        if (Q) {
          if (y.button !== 0 || L.loaded !== L.generation) return;
          const Se = Qi(L, de, !0, y.pointerType === "touch");
          if (!Se) return;
          L.measured = L.measured.length === 1 ? [L.measured[0], Se] : [Se], on(L, null), ne?.(W5(L.measured[0], L.measured[1], L.explode > 0 || L.previewing));
          return;
        }
        if (X) {
          if (y.button !== 0 || L.loaded !== L.generation) return;
          const Se = (L.part?.children ?? []).filter((Ie) => Ie.isMesh && Ie.visible), ai = (Ie) => !L.cut.on || L.plane.distanceToPoint(Ie.point) >= 0, li = de.intersectObjects(Se.filter((Ie) => !Ke(Ie.name)), !1).find(ai), Yt = li ?? de.intersectObjects(Se.filter((Ie) => Ie.name === "context"), !1).find(ai);
          if (Yt?.face) {
            const Ie = Yt.object.worldToLocal(Yt.point.clone()), Xt = Yt.face.normal;
            X({ point: [Ie.x, Ie.y, Ie.z], normal: [Xt.x, Xt.y, Xt.z], on: li ? "part" : "object" });
          }
          return;
        }
        const C = L.marks.visible ? de.intersectObjects(L.glows, !1).find((Se) => !L.cut.on || L.plane.distanceToPoint(Se.point) >= 0) : void 0, Ue = y.shiftKey;
        if (C && !Ue) {
          j?.(C.object.userData.finding);
          return;
        }
        const Bt = B && L.part ? xu(L.part, de, L.plane, L.cut.on) : null, zt = Ve && y.button === 0 && L.loaded === L.generation ? om(L, de, y.pointerType === "touch") : null;
        Ve?.(!Ue && zt?.spot || null, Bt);
        const si = zt?.spot.kind === "round" ? zt.found : void 0;
        if (Bt && B && !Ue) {
          Ot(L, null), B(Bt, L.loaded === L.generation ? fl(L, de, si) : null);
          return;
        }
        if (B?.(null), oe && y.button === 0 && L.loaded === L.generation) {
          const Se = fl(L, de, si);
          (Se || !Ue) && oe(Se, Ue);
        }
        j?.(null);
      },
      children: [
        Mt.map((y, E) => /* @__PURE__ */ h(
          "div",
          {
            ref: (L) => {
              V.current[E] = L;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            children: y.node
          },
          y.key
        )),
        Tt.some((y) => y.line) ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: Tt.map((y, E) => /* @__PURE__ */ k("g", { ref: (L) => {
          ae.current[E] = L;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, y.key)) }) : null,
        Tt.map((y, E) => /* @__PURE__ */ h(
          "div",
          {
            ref: (L) => {
              W.current[E] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            onWheel: (L) => M.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", L.nativeEvent)),
            children: y.node
          },
          y.key
        )),
        e.piece ? /* @__PURE__ */ h(
          "div",
          {
            ref: ee,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (y) => y.stopPropagation(),
            onPointerUp: (y) => y.stopPropagation(),
            onPointerMove: (y) => y.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        Mn.map(({ text: y }, E) => /* @__PURE__ */ h(
          "div",
          {
            ref: (L) => {
              Ft.current[E] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: y
          },
          y
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((y, E) => /* @__PURE__ */ h(
          D5,
          {
            ref: (L) => {
              _.current[E] = L;
            },
            track: y,
            frame: y === e.playback.track ? e.playback.frame : y.positions.indexOf(y.at),
            path: () => A.current ? Pp(A.current, y) : [],
            onSeek: (L) => {
              dl(), S.current.playback?.seek(y, L, !0);
            }
          },
          E
        )),
        c && e.onSection ? /* @__PURE__ */ h(
          jk,
          {
            ref: Y,
            section: c,
            onSection: e.onSection,
            spot: () => {
              const y = A.current;
              return y ? y.cut.handle(y.camera, y.lastW, y.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ h(
          "div",
          {
            ref: $,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ k(
          "div",
          {
            className: q("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              v && e.floorGrid !== !1 && /* @__PURE__ */ h("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ k("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ h("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ h(
                dk,
                {
                  cube: w,
                  snap: im,
                  views: e.views,
                  at: Re,
                  onView: rm,
                  onSave: e.onSaveView && t ? async (y) => {
                    const E = A.current;
                    !E?.controls || !E.part || (await e.onSaveView?.(Wk(y, E.part, E.camera, E.controls.target)), Ne(y));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (y) => {
                    await e.onRemoveView?.(y), Ne(null);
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
const g3 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function y3(e, t) {
  return `${Nh(e, t)} ${t ?? "mm"}`;
}
function x3(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function D6({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ h("div", { className: "chrome border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ k("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ h(id, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ h(id, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ h("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ k("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${g3[e.joint]}` : null
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ h(be, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ k("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        x3(e.meshes)
      ] })
    ) : null
  ] });
}
function id({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ k("span", { className: q("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ h("span", { className: "mono-value font-normal", children: y3(t, n) })
  ] });
}
const Rp = Ks(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = I(null);
  return kd(l, () => c.current), yp(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Pd(
    /* @__PURE__ */ h(
      "div",
      {
        ref: c,
        style: { width: n },
        className: q("fixed overflow-y-auto", s),
        ...a,
        children: o
      }
    ),
    document.body
  );
}), Vp = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], Ip = "nurb.exportFormat";
function b3() {
  try {
    const e = localStorage.getItem(Ip);
    if (Vp.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function L6({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = F(b3), [c, u] = F(!1), [d, f] = F(null), [m, p] = F(null), g = I(null), x = I(null), b = I(null), v = I(null), w = I(0);
  kd(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => b.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const M = I({ partId: t, revision: r, runId: s });
  O(() => {
    const P = M.current;
    P.partId === t && Object.is(P.revision, r) && Object.is(P.runId, s) || (M.current = { partId: t, revision: r, runId: s }, w.current += 1, f(null), p(null));
  }, [t, r, s]), O(() => {
    if (!c) return;
    const P = (T) => {
      const V = T.target;
      g.current?.contains(V) || v.current?.contains(V) || u(!1);
    }, S = (T) => {
      if (T.key === "Escape") {
        u(!1), x.current?.focus();
        return;
      }
      if (T.key !== "ArrowDown" && T.key !== "ArrowUp") return;
      const V = Array.from(b.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (V.length === 0) return;
      T.preventDefault();
      const W = T.key === "ArrowDown" ? 1 : -1, U = V.indexOf(document.activeElement), ae = U === -1 ? W === 1 ? 0 : V.length - 1 : (U + W + V.length) % V.length;
      V[ae].focus();
    };
    return document.addEventListener("pointerdown", P), document.addEventListener("keydown", S), () => {
      document.removeEventListener("pointerdown", P), document.removeEventListener("keydown", S);
    };
  }, [c]);
  const A = async (P, S) => {
    const T = ++w.current;
    f(P), p(null);
    try {
      await S(), T === w.current && u(!1);
    } catch (V) {
      if (T !== w.current) return;
      p(V instanceof Error ? V.message : "The download did not finish."), u(!0);
    } finally {
      T === w.current && f(null);
    }
  }, D = (P) => A(P, () => n(P)), N = (P) => {
    l(P);
    try {
      localStorage.setItem(Ip, P);
    } catch {
    }
    D(P);
  };
  return /* @__PURE__ */ k("div", { ref: g, className: "relative flex-1", children: [
    /* @__PURE__ */ k("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-on-accent has-[button:disabled:last-child]:bg-raised has-[button:disabled:last-child]:text-muted", children: [
      /* @__PURE__ */ k(
        "button",
        {
          type: "button",
          disabled: i || d !== null,
          title: o ? `Saves a 3MF to Downloads and opens it in ${o.name}` : void 0,
          onClick: () => {
            o ? A("slicer", o.open) : D(a);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: [
            o ? null : /* @__PURE__ */ h(J, { name: "download" }),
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
          children: /* @__PURE__ */ h(J, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ k(
      Rp,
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
            r != null ? /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: ja(r) }) : null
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
                Vp.map((P) => {
                  const S = d === P.format, T = !o && a === P.format;
                  return /* @__PURE__ */ k(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": T || void 0,
                      onClick: () => N(P.format),
                      className: q(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        T && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ k("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ h("span", { className: "text-label text-ink", children: P.format.toUpperCase() }),
                          T ? /* @__PURE__ */ h(J, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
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
                      D("gif");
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
function R6({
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
    Rp,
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
              className: q(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                d ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ h(J, { name: "check" }) : null }),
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
              /* @__PURE__ */ h("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ h(J, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Fp({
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
const rd = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Dn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", dr = "text-caption text-muted";
function V6({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const [a, l] = F("catalog"), [c, u] = F(""), [d, f] = F(null), [m, p] = F(""), [g, x] = F("256"), [b, v] = F("256"), [w, M] = F("256"), [A, D] = F(""), [N, P] = F(""), [S, T] = F(null);
  O(() => {
    const $ = (ee) => {
      ee.key === "Escape" && o();
    };
    return window.addEventListener("keydown", $), () => window.removeEventListener("keydown", $);
  }, [o]);
  const V = pt(() => {
    const $ = c.trim().toLowerCase(), ee = $ ? e.filter(
      (H) => H.label.toLowerCase().includes($) || H.brand.toLowerCase().includes($) || rd(H.bed).toLowerCase().includes($)
    ) : e, Y = [], _ = /* @__PURE__ */ new Map();
    for (const H of ee)
      _.has(H.brand) || (_.set(H.brand, []), Y.push(H.brand)), _.get(H.brand).push(H);
    return Y.map((H) => ({ brand: H, rows: _.get(H) }));
  }, [e, c]), W = ($) => {
    $ && !m.trim() && p($.trim()), T(null), l("custom");
  }, U = () => {
    if (!s) return;
    const $ = m.trim();
    if (!$) {
      T("Give this printer a name.");
      return;
    }
    const ee = [Number(g), Number(b), Number(w)];
    if (ee.some((Y) => !Number.isFinite(Y) || Y < 10 || Y > 2e3)) {
      T("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    T(null), s({
      label: $,
      bed: [ee[0], ee[1], ee[2]],
      ...A.trim() ? { slicer: A.trim() } : {},
      ...N ? { slicer_app: N } : {}
    });
  }, ae = S || i;
  return /* @__PURE__ */ h(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: ($) => $.target === $.currentTarget && o(),
      children: /* @__PURE__ */ k(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ h(
              Fp,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ h(lo, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ k("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ k("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                s ? /* @__PURE__ */ h(
                  Ls,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: ($) => {
                      T(null), l($);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ k("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ h("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ h(J, { name: "search" }) }),
                /* @__PURE__ */ h(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "Search printers or bed size",
                    value: c,
                    onChange: ($) => u($.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ k(K, { children: [
              /* @__PURE__ */ h("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: V.length === 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ h("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                s ? /* @__PURE__ */ k(
                  "button",
                  {
                    type: "button",
                    onClick: () => W(c),
                    className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : V.map(($) => /* @__PURE__ */ k("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ h("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: $.brand }),
                $.rows.map((ee) => {
                  const Y = d === ee.name;
                  return /* @__PURE__ */ k(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": Y,
                      onClick: () => f(ee.name),
                      className: q(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        Y ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: Y ? /* @__PURE__ */ h(J, { name: "check" }) : null }),
                        /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: ee.label }),
                        /* @__PURE__ */ h("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: rd(ee.bed) })
                      ]
                    },
                    ee.name
                  );
                })
              ] }, $.brand)) }),
              ae ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ae }) : null,
              /* @__PURE__ */ k("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                s ? /* @__PURE__ */ k("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ h(
                    "button",
                    {
                      type: "button",
                      onClick: () => W(c),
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
                onSubmit: ($) => {
                  $.preventDefault(), U();
                },
                children: [
                  /* @__PURE__ */ k("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ h("span", { className: dr, children: "Printer name" }),
                      /* @__PURE__ */ h(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: Dn,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: m,
                          onChange: ($) => p($.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ k("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ h("span", { className: dr, children: "Build volume (mm)" }),
                      /* @__PURE__ */ k("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ h(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${Dn} font-mono tabular-nums`,
                              value: g,
                              onChange: ($) => x($.target.value)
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
                              onChange: ($) => v($.target.value)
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
                              onChange: ($) => M($.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ h("span", { className: dr, children: "Preferred slicer" }),
                      /* @__PURE__ */ k(
                        "select",
                        {
                          name: "slicer-app",
                          className: Dn,
                          value: N,
                          onChange: ($) => P($.target.value),
                          children: [
                            /* @__PURE__ */ h("option", { value: "", children: "Automatic" }),
                            t.map(($) => /* @__PURE__ */ h("option", { value: $.name, children: $.label }, $.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ h("span", { className: dr, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ h(
                        "input",
                        {
                          name: "slicer-profile",
                          className: Dn,
                          placeholder: "e.g. Voron 2.4 300",
                          value: A,
                          onChange: ($) => D($.target.value)
                        }
                      ),
                      /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  ae ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ae }) : null,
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
  );
}
function w3(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -v3(e));
  return { lo: od(Math.floor(n / r) * r, r), hi: od(Math.ceil(i / r) * r, r), step: r };
}
function I6(e, t) {
  const n = w3(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Op(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const Us = 25.4;
function Cr(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? Op(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : Us);
}
function al(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < Us, s = i === "int" ? 1 : (t === "mm" ? 1 : Us / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? Wa(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: s,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && Cr(l, t) === Cr(a(c), t),
    read: (l) => {
      const c = o(Cr(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
function F6(e, t) {
  const n = al(e);
  if (n) return n.read(t);
  const i = Op(t);
  return Number.isFinite(i) || zp(e) || $p(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +Cr(t, "mm").toFixed(6);
}
function O6(e, t) {
  const n = e && al(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function v3(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function od(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const k3 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Bp(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : k3.has(e.kind);
}
function B6(e, t) {
  const n = {};
  for (const i of e) {
    if (!Bp(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function z6(e, t, n, i) {
  const r = e.filter(Bp), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const M3 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, zp = (e) => e.kind === "int" && !M3.test(e.name);
function $6(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const T3 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, S3 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, A3 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function $p(e) {
  const t = al(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return A3.test(n) || n.endsWith("_mm") ? "mm" : T3.test(n) ? "°" : S3.test(n) ? "" : "mm";
}
const j6 = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !zp(e) && ["mm", "in"].includes($p(e)), C3 = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, W6 = (e) => Je(C3(e)), N3 = [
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
function jp(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), s = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), o = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * s - 0.0040720468 * o, 1.9779984951 * r - 2.428592205 * s + 0.4505937099 * o, 0.0259040371 * r + 0.7827717662 * s - 0.808675766 * o];
}
const P3 = N3.map(([e, t]) => ({ name: e, at: jp(t) }));
function _6(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = jp(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return P3.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const E3 = "" + new URL("nurb-lockup.svg", import.meta.url).href, D3 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, L3 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, R3 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, V3 = "" + new URL("favicon.svg", import.meta.url).href, I3 = "" + new URL("auth-plane.svg", import.meta.url).href, F3 = "" + new URL("ghost-bracket.svg", import.meta.url).href, O3 = "" + new URL("404-squiggle.svg", import.meta.url).href, ll = { lockup: E3, mark: D3, markOutline: L3, markSmall: R3, favicon: V3, authPlane: I3, ghostBracket: F3, squiggle: O3 }, cl = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), hi = 240, fr = 148;
function Wt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Wp({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((T) => T > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((T) => T / s), c = [
    Wt(0, 0, 0),
    Wt(o, 0, 0),
    Wt(o, a, 0),
    Wt(0, a, 0),
    Wt(0, 0, l),
    Wt(o, 0, l),
    Wt(o, a, l),
    Wt(0, a, l)
  ], u = c.map((T) => T[0]), d = c.map((T) => T[1]), f = Math.min(...u), m = Math.max(...u), p = Math.min(...d), g = Math.max(...d), x = Math.min((hi - 60) / (m - f), (fr - 40) / (g - p)), b = hi / 2 - (f + m) / 2 * x, v = fr / 2 - (p + g) / 2 * x, w = (T) => `${(c[T][0] * x + b).toFixed(1)},${(c[T][1] * x + v).toFixed(1)}`, M = `${w(4)} ${w(5)} ${w(6)} ${w(7)}`, A = `${w(3)} ${w(2)} ${w(6)} ${w(7)}`, D = `${w(1)} ${w(2)} ${w(6)} ${w(5)}`, N = hi / 2, P = Math.max(...c.map((T) => T[1])) * x + v + 6, S = (m - f) * x / 2 + 8;
  return t || !i ? /* @__PURE__ */ h("svg", { viewBox: `0 0 ${hi} ${fr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ k("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ h("polygon", { points: M }),
    /* @__PURE__ */ h("polygon", { points: A }),
    /* @__PURE__ */ h("polygon", { points: D })
  ] }) }) : /* @__PURE__ */ k("svg", { viewBox: `0 0 ${hi} ${fr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ h("ellipse", { cx: N, cy: P, rx: S, ry: S * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ k("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("polygon", { points: M, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ h("polygon", { points: A, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ h("polygon", { points: D, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const _p = se.out, Up = 2.5, hr = 20, B3 = 10;
function z3({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [s, o] = F("idle"), a = I("idle"), l = I(!1), c = I(0), u = I(0), d = I(0), f = I(null), m = I(e);
  m.current = e;
  const p = xe((w) => {
    a.current = w, o(w);
  }, []), g = xe(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, f.current = null, r(0), p("idle");
  }, [p]), x = xe(
    (w) => {
      if (n || a.current === "committed" || a.current === "holding" || (f.current = w ?? null, l.current = !0, p("holding"), Gn("press"), d.current)) return;
      u.current = performance.now();
      const M = (A) => {
        const D = Math.max(0, Math.min(64, A - u.current));
        if (u.current = A, c.current += l.current ? D : -D * Up, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, f.current = null, r(hr), p("committed"), m.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, f.current = null, r(0), p("idle");
          return;
        }
        const N = Math.min(hr, Math.floor(c.current / t * hr));
        r((P) => P === N ? P : N), d.current = requestAnimationFrame(M);
      };
      d.current = requestAnimationFrame(M);
    },
    [n, t, p]
  ), b = xe(() => {
    a.current === "holding" && (l.current = !1, f.current = null, p("releasing"));
  }, [p]);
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
      a.current !== "holding" || !M || Math.hypot(w.clientX - M.x, w.clientY - M.y) > B3 && b();
    },
    onPointerUp: b,
    onPointerCancel: b,
    onPointerLeave: b,
    onKeyDown: (w) => {
      if (w.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (w.preventDefault(), g());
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
  }, phase: s, progress: i / hr, reset: g };
}
function $3({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = z3({ onConfirm: i, holdMs: n, disabled: s }), u = ge(), d = at(), f = l === "committed", m = Math.round(n / 100) / 10, p = jr(0), g = Tr(p, (x) => `inset(0 ${(1 - x) * 100}% 0 0)`);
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
      const v = Hn(p, 1, { duration: Z.tick, ease: "linear" });
      return () => v.stop();
    }
    const x = p.get();
    if (l === "holding") {
      const v = Hn(p, 1, { duration: n * (1 - x) / 1e3, ease: "linear" });
      return () => v.stop();
    }
    const b = Hn(p, 0, { duration: n * x / Up / 1e3, ease: _p });
    return () => b.stop();
  }, [l, n, u, p]), /* @__PURE__ */ k(
    be,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || f,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ h(sd, { committed: f, label: e, confirmLabel: t }),
        /* @__PURE__ */ h(
          G.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ h(sd, { committed: f, label: e, confirmLabel: t })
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
function sd({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Z.settle, ease: _p };
  return /* @__PURE__ */ k("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ h(
      G.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ k(
      G.span,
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
const j3 = se.out;
function U6({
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
    G.dialog,
    {
      ref: o,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Z.settle, ease: j3 },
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
            /* @__PURE__ */ h($3, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ h(be, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const W3 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', _3 = W3.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function H6({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ h(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: _3 }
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
const U3 = se.out, H3 = { duration: 0 }, G3 = typeof window > "u" ? O : qe;
function q3({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = I(null), [r, s] = F({ status: "loading", instant: !1 }), o = I(t);
  o.current = t;
  const a = I(n);
  return a.current = n, G3(() => {
    const l = i.current, c = (p, g) => s((x) => x.status === p && x.instant === g ? x : { status: p, instant: g });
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
function K3({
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
  const d = ge() === !0, { ref: f, status: m, instant: p } = q3({ src: e, onReady: l, onError: c }), g = m === "ready", x = d || p, b = x ? H3 : { duration: Z.arrive, ease: U3 };
  return /* @__PURE__ */ k(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: q("relative w-full overflow-hidden rounded-[6px]", u),
      children: [
        /* @__PURE__ */ h(
          G.img,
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
              x ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${s}px)`, scale: 1.06 }
            ),
            transition: b
          }
        ),
        m === "error" ? /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ h(J, { name: "image" }) }) : null
      ]
    }
  );
}
const ad = 3e4;
function Y3(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return O(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + ad - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < ad : !1;
}
function G6({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = Nh(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Ch(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = Y3(c, e.buildingSince), f = xp(), m = Rd(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ k(
    "div",
    {
      onContextMenu: (g) => f.open(g, i ? void 0 : n),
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
                K3,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ h(Wp, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
          nl,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ h(X3, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ h("span", { className: "text-warn", children: /* @__PURE__ */ h(J, { name: "warning" }) }) : c ? /* @__PURE__ */ h(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ h("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ h(J, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(J, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ h("p", { className: "text-caption truncate text-muted normal-case", children: [s ? `${s} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ k("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          u ? /* @__PURE__ */ k("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ h("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ h("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (u ? "" : ja(e.revision)) })
        ] })
      ]
    }
  );
}
function X3({ name: e, onDone: t }) {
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
function q6({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = xp(), r = Rd(), s = Ch(e.builtAt), o = e.pictures.slice(0, 4);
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
          className: q(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            o.length > 1 ? "grid-cols-2" : "grid-cols-1",
            o.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: o.length === 0 ? /* @__PURE__ */ h("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ h(J, { name: "folder" }) }) : (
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
            ) : /* @__PURE__ */ h(Wp, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
        nl,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ h("span", { className: "text-muted", children: /* @__PURE__ */ h(J, { name: "folder" }) }),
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
function K6({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: s
}) {
  return /* @__PURE__ */ k("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    s ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", style: cl(ll.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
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
function Y6({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ k("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: cl(ll.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const Q3 = 300, Hp = "nurb.odd-drawer", ld = 40, Gp = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function Z3() {
  try {
    return localStorage.getItem(Hp) !== Gp();
  } catch {
    return !1;
  }
}
function X6({ query: e, onAsk: t }) {
  const [n, i] = F(null), [r] = F(Z3), s = n !== null;
  O(() => {
    const l = setTimeout(() => i(e.trim()), Q3);
    return () => clearTimeout(l);
  }, [e]), O(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(Hp, Gp());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > ld ? `${o.slice(0, ld).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    s ? /* @__PURE__ */ h(J3, {}) : null,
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
const Ut = "#2B3748", qp = "#CBD3DE", pr = "#8E6D3C", cd = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function mr({ shaft: e, head: [t, n], slot: i, color: r = qp }) {
  return /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h("path", { d: e, stroke: Ut, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: Ut }),
    i ? /* @__PURE__ */ h("path", { d: i, stroke: Ut, strokeWidth: "0.9" }) : null
  ] });
}
function J3() {
  return /* @__PURE__ */ k("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ h("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ k("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: pr }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ h(mr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ h(mr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: Ut, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: qp, stroke: Ut }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: pr, stroke: Ut }),
    /* @__PURE__ */ h("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: Ut }),
    /* @__PURE__ */ h("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: pr, stroke: Ut }),
    /* @__PURE__ */ h("path", { d: cd, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ h("path", { d: cd, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: pr, stroke: "#6E5216" }),
    /* @__PURE__ */ h(mr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ h("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ h(mr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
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
function Q6({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
  return /* @__PURE__ */ k(
    "div",
    {
      className: q("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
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
function e4({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ h(
    "div",
    {
      onContextMenu: n,
      className: q("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function Z6({ children: e, className: t }) {
  return /* @__PURE__ */ h(e4, { className: q("items-center justify-center", t), children: e });
}
const ud = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, Kp = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function Yp(e, t) {
  return Kp.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const J6 = (e, t) => Kp.has(e.kind) && Yp(e, t), t4 = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function eM({ items: e, saved: t, onManage: n, plain: i, using: r }) {
  return /* @__PURE__ */ k("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ h("ul", { className: "flex flex-col", children: e.map((s) => {
      const o = !!t?.length && !Yp(s, t);
      return /* @__PURE__ */ k("li", { "aria-current": r?.includes(s.name) ? "step" : void 0, className: i ? t4(!!r?.includes(s.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ h("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ h(
          "span",
          {
            className: "size-2 rounded-full",
            style: s.kind === "oring" ? { border: `2px solid ${ud.oring}` } : { backgroundColor: ud[s.kind] ?? "#5A5E66" }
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
function tM(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function nM({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ k(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ k(K, { children: [
          /* @__PURE__ */ h("div", { className: r ? "min-w-12 flex-1" : "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function iM() {
  return /* @__PURE__ */ h("div", { className: "h-full w-px bg-line" });
}
function n4({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: q("flex h-full items-center px-4", t), children: e });
}
function rM({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ h(n4, { className: n, children: /* @__PURE__ */ k("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function oM({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: q("flex h-full items-center gap-1 px-3", t), children: e });
}
const i4 = bn(null);
function sM({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Me(i4);
  return /* @__PURE__ */ k("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ h("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ h(
      Fp,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ k("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ h(lo, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ h("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ h("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const r4 = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function aM({ hand: e, problem: t, print: n, actions: i, printRef: r, handRef: s }) {
  return /* @__PURE__ */ k("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ h("section", { ref: s, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    /* @__PURE__ */ k("section", { ref: r, "aria-label": "Print", className: `panel mt-auto min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ k("div", { className: "min-h-0 overflow-y-auto", style: r4, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ h("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null
    ] })
  ] });
}
function lM({ children: e, plain: t }) {
  return /* @__PURE__ */ k("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ h("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ h("span", { className: "text-label text-ink", children: e })
  ] });
}
const dd = se.out;
function cM({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ h(_e, { children: e ? /* @__PURE__ */ h(o4, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function o4({ expected: e, label: t, onStop: n }) {
  const i = ge(), [r] = F(() => performance.now()), [s, o] = F(0), [a, l] = F(!1);
  return O(() => {
    const c = setInterval(() => o((performance.now() - r) / 1e3), 100), u = requestAnimationFrame(() => l(!0));
    return () => {
      clearInterval(c), cancelAnimationFrame(u);
    };
  }, [r]), /* @__PURE__ */ k(
    G.div,
    {
      role: "status",
      initial: { opacity: 0, y: i ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: Z.settle, ease: dd, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Z.settle, ease: dd },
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
        /* @__PURE__ */ h("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: Zn(s) }),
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
const s4 = se.out, a4 = se.inOut, _t = 31, Nr = 226, Hs = Nr - _t, l4 = 700, c4 = 7;
function u4(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => Hs / e * i >= c4) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: _t - 1 + (r + 1) * n * Hs / e, long: (r + 1) % 5 === 0 }));
}
function d4({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = ge() === !0, o = at(), a = jr(_t), l = jr(0), c = I(r);
  c.current = r;
  const [u, d] = F(t), f = _t + Hs * Math.min(1, Math.max(0, e / t)), m = I({ to: f, total: t });
  m.current = { to: f, total: t };
  const p = I(_t), g = I(void 0);
  O(() => {
    if (i) return;
    const w = (M) => {
      clearTimeout(g.current), g.current = void 0, p.current = m.current.to, d(m.current.total), s ? a.jump(p.current) : Hn(a, p.current, M ? { duration: Z.arrive, ease: a4 } : { duration: Z.settle, ease: s4 });
    };
    f >= p.current ? w(!1) : g.current ??= setTimeout(() => w(!0), l4);
  }, [f, t, i, s]), O(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), O(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, p.current = _t, s) return c.current?.();
    let w;
    const M = Hn(a, _t, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        w = Hn(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      M.stop(), w?.stop();
    };
  }, [i, s]);
  const x = Tr(a, (w) => Math.min(w + 4, Nr)), b = Tr(a, (w) => Math.max(0, w - 24)), v = Tr(a, (w) => w > _t + 0.5 ? 1 : 0);
  return /* @__PURE__ */ h("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ k("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ k("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ h(G.line, { x1: x, x2: Nr, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ h("path", { d: `M${Nr} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ h("clipPath", { id: o, children: /* @__PURE__ */ h(G.rect, { x: "24", y: "0", width: b, height: "30" }) }),
    /* @__PURE__ */ k(G.g, { style: { opacity: v }, children: [
      /* @__PURE__ */ h(G.rect, { x: "24", y: "17", width: b, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ h("path", { clipPath: `url(#${o})`, d: u4(u).map(({ at: w, long: M }) => `M${w.toFixed(1)} 17.5v${M ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
    ] }),
    /* @__PURE__ */ k(G.g, { style: { x: a }, children: [
      /* @__PURE__ */ h("path", { d: "M0 16V28.5", stroke: "#2B3748", strokeWidth: "3.4" }),
      /* @__PURE__ */ h("path", { d: "M0 16V28.5", stroke: "#CBD3DE", strokeWidth: "1.4" })
    ] }),
    /* @__PURE__ */ k(G.g, { style: { x: l }, stroke: "#A32409", strokeWidth: "1.1", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("path", { d: "M1 8.5A7 7 0 0 1 8 1.5H20A9 9 0 0 1 29 10.5V27.5H3A2 2 0 0 1 1 25.5Z", fill: "#F0421F" }),
      /* @__PURE__ */ h("circle", { cx: "14.5", cy: "14", r: "7", fill: "#FF7050" }),
      /* @__PURE__ */ h("circle", { cx: "14.5", cy: "14", r: "2", fill: "#A32409", stroke: "none" })
    ] })
  ] }) });
}
const f4 = 12, h4 = 700;
function uM({ open: e = !0, ...t }) {
  return /* @__PURE__ */ h(_e, { children: e ? /* @__PURE__ */ h(p4, { ...t }, "waiting") : null });
}
function p4({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = Oa(), [a] = F(() => performance.now()), [l, c] = F(0);
  O(() => {
    const v = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(v);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, f] = F(null), [m, p] = F(!1);
  O(() => {
    if (u)
      return f({ done: n, total: i }), p(!1);
    const v = setTimeout(() => p(!0), h4);
    return () => clearTimeout(v);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, x = I(!1), b = () => {
    if (!s) return o();
    x.current = !0, f(null);
  };
  return O(() => {
    !s && !g && o();
  }, [s, g === null]), /* @__PURE__ */ k("div", { "aria-hidden": s ? void 0 : !0, className: q("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: cl(ll.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ k("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ k("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ k("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ h(d4, { ...g, label: e, over: !s || m && !u, onGone: b }),
          /* @__PURE__ */ h("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ k(G.span, { initial: x.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: Z.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ h("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ h("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: Zn(l) })
        ] })
      ] }),
      /* @__PURE__ */ h("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= f4 ? r : null })
    ] })
  ] });
}
const Xp = se.out, m4 = 3e3;
function dM({ on: e }) {
  const t = ge();
  return /* @__PURE__ */ h(_e, { children: e ? /* @__PURE__ */ h(
    G.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Z.settle, ease: Xp },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function fM({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = ge(), a = I(e), [l, c] = F(!1), [u, d] = F(!1), f = u || r;
  O(() => {
    const g = a.current;
    if (a.current = e, d(!1), e || !g || !i) return c(!1);
    c(!0);
    const x = setTimeout(() => c(!1), m4);
    return () => clearTimeout(x);
  }, [e]);
  const m = e ? "working" : l ? "finished" : null, p = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : Z.settle, ease: Xp }
  };
  return /* @__PURE__ */ h("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ h(_e, { mode: "popLayout", initial: !1, children: m ? /* @__PURE__ */ h(
    G.div,
    {
      ...p,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: m === "working" ? /* @__PURE__ */ k(K, { children: [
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
        t ? /* @__PURE__ */ k(K, { children: [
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
      ] }) : /* @__PURE__ */ k(K, { children: [
        /* @__PURE__ */ h("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ h("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ h("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    m
  ) : null }) });
}
const g4 = se.out;
function hM({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = ge() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ k(
    G.div,
    {
      ...o,
      transition: { duration: s ? 0 : Z.settle, ease: g4 },
      className: q("panel flex w-[260px] flex-col gap-2 p-4", r),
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
const y4 = se.out, x4 = { duration: Z.settle, ease: y4 }, b4 = { duration: 0 };
function w4({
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
function v4({ still: e }) {
  return /* @__PURE__ */ k(
    G.svg,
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
        /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ h("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function fd({ d: e, extra: t }) {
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
function pM({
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
  const c = ge(), { status: u, run: d, pending: f } = w4({ action: r, resetAfter: s }), m = c ? b4 : x4, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ h(v4, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ h(fd, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ h(fd, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = p.find((x) => x.key === u) ?? p[0];
  return /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h(
      be,
      {
        variant: o,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": f || void 0,
        "aria-disabled": f || void 0,
        className: l,
        onClick: () => {
          f || (Gn("press"), d());
        },
        children: /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((x) => /* @__PURE__ */ k(
          G.span,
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
const hd = se.out;
function k4(e, t = 900) {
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
function mM({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = k4(e, i), l = ge(), c = t ? t(e) : String(e), [u, d] = F(c);
  O(() => {
    const p = setTimeout(() => d(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const f = { duration: l ? 0 : Z.settle, ease: hd }, m = { duration: l ? 0 : Z.tick * 2, ease: hd };
  return /* @__PURE__ */ k(
    "span",
    {
      "data-direction": o ? s : void 0,
      className: q(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        o ? s === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        s ? /* @__PURE__ */ h(
          G.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: o ? 1 : 0 },
            transition: f,
            className: q(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              s === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ h(_e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
          G.span,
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
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ h(_e, { initial: !1, children: o && s ? /* @__PURE__ */ h(
          G.svg,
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
const M4 = se.out, pd = [100, 93, 97, 88, 95, 91];
function T4(e, t) {
  return t > 1 && e === t - 1 ? 62 : pd[(e * 7 + 3) % pd.length];
}
function S4({ loading: e, delay: t = 120, minVisible: n = 380 }) {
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
function gM({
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
  const { showSkeleton: c } = S4({ loading: e, delay: s, minVisible: o }), u = ge(), d = I(null), f = I(null), [m, p] = F(!1), g = r ?? n * i, x = { duration: u ? 0 : Z.settle, ease: M4 };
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
      style: { height: g },
      className: q("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ h(
          G.div,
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
          G.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: x,
            children: Array.from({ length: n }, (b, v) => /* @__PURE__ */ h("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ h("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${T4(v, n)}%` } }) }, v))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ h("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const md = se.out, gd = 0.35, A4 = 2200;
function yM({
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
    let M = requestAnimationFrame(function A() {
      const D = gd * (1 - Math.exp(-(performance.now() - w) / A4));
      u((N) => Math.max(N, D)), gd - D > 2e-3 && (M = requestAnimationFrame(A));
    });
    return () => cancelAnimationFrame(M);
  }, [d, a]);
  const f = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(d ? c : 0, f), p = n ? Math.round(m * n) / n : m, g = Math.round(p * 100), x = !d && p >= 1, b = d ? {} : { "aria-valuenow": Math.round(f * t * 100) / 100, "aria-valuetext": `${g}%` }, v = { duration: a ? 0 : Z.settle, ease: md };
  return /* @__PURE__ */ k("div", { className: q("w-full", o), children: [
    /* @__PURE__ */ k("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ h("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ k("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ h(
          G.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: d ? 1 : 0 },
            transition: v,
            children: r
          }
        ),
        /* @__PURE__ */ k(
          G.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: d ? 0 : 1 },
            transition: v,
            children: [
              g,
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
          G.span,
          {
            "data-lit": M < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: M < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Z.tick, ease: md }
          },
          M
        )) }) : /* @__PURE__ */ h(
          G.span,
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
const Xo = se.out, yd = { duration: 0 }, xd = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function C4({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = F(t), o = e ?? r, a = I(n);
  a.current = n;
  const l = I(i);
  l.current = i;
  const c = xe((p) => {
    s(p), a.current?.(p);
  }, []), u = xe(() => c("folded"), [c]), d = xe(() => c("open"), [c]), f = xe(() => c(o === "open" ? "folded" : "open"), [c, o]), m = xe(() => {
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
function xM({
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
  const f = ge() === !0, m = at(), p = `${m}-body`, g = `${m}-title`, { state: x, open: b, dismissed: v, toggle: w, fold: M, dismiss: A } = C4({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), D = !!(t || n || i), N = { duration: f ? 0 : Z.settle, ease: Xo };
  return /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ h(
      G.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: v ? 0 : "auto", opacity: v ? 0 : 1 },
        transition: N,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ k(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: q("rounded-[12px] border", xd[r].surface, d),
            children: [
              /* @__PURE__ */ k("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: q("flex shrink-0", xd[r].mark), children: /* @__PURE__ */ h(J, { name: r === "neutral" ? "box" : "warning" }) }),
                D ? /* @__PURE__ */ k(
                  "button",
                  {
                    type: "button",
                    onClick: w,
                    onKeyDown: (P) => {
                      P.key !== "Escape" || !b || (P.stopPropagation(), M());
                    },
                    "aria-expanded": b,
                    "aria-controls": p,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ h(
                        G.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: b ? 180 : 0 },
                          transition: f ? yd : { duration: Z.tick, ease: Xo },
                          children: /* @__PURE__ */ h(J, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ h(lo, { icon: "xmark", label: u, onClick: A }) : null
              ] }),
              D ? /* @__PURE__ */ h(
                G.div,
                {
                  id: p,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: f ? yd : { height: N, opacity: { duration: Z.tick, ease: Xo, delay: b ? 0.05 : 0 } },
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
const N4 = se.out, Qp = { duration: 0 }, P4 = { duration: Z.coast, ease: "linear", repeat: 1 / 0 };
function bM({ linger: e = 2e3 } = {}) {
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
function wM({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = ge() === !0, s = E4(e, r ? 0 : Z.settle * 1e3), o = !e && s !== null, [a, l] = F(""), c = I(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
  return O(() => {
    if (!e) return;
    const d = `${e.id}:${u}`;
    c.current.has(d) || (c.current.add(d), l(
      u === "working" ? `${e.title} started.` : u === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, u]), /* @__PURE__ */ k("div", { role: "region", "aria-label": n, className: q("pointer-events-none flex justify-center", i), children: [
    s ? /* @__PURE__ */ k(
      G.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: o ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? Qp : { duration: Z.settle, ease: N4 },
        style: { transformOrigin: "50% 0%" },
        className: q(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ h(D4, { tone: u, reduced: r }),
          /* @__PURE__ */ k("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ h("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: s.title }),
            s.detail ? /* @__PURE__ */ h(
              "span",
              {
                className: q(
                  "block",
                  u === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "text-caption truncate text-muted"
                ),
                children: s.detail
              }
            ) : null
          ] }),
          t && u !== "working" ? /* @__PURE__ */ h(lo, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function E4(e, t) {
  const [n, i] = F(e);
  return e && e !== n && i(e), O(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function D4({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ h(J, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ h(J, { name: "warning" }) }) : /* @__PURE__ */ h(
    G.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Qp : P4,
      children: /* @__PURE__ */ h(J, { name: "loader" })
    }
  );
}
const L4 = se.out, bd = { duration: 0 }, R4 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function vM({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = R4,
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
      className: q(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ h(_e, { initial: !1, children: e > 0 ? /* @__PURE__ */ k(
          G.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: bd } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? bd : { duration: Z.settle, ease: L4 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ h("span", { "aria-hidden": "true", className: q("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ h(J, { name: "arrow-up" }) }),
              /* @__PURE__ */ h("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const Zp = se.out, Fn = { duration: 0 };
function V4({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function I4({ reduced: e }) {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h(
    G.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Z.settle, ease: Zp }
    }
  ) });
}
function F4() {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function O4({ reduced: e }) {
  return /* @__PURE__ */ k(
    G.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Fn : { duration: Z.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ h("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ h("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const B4 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function kM({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = V4({ steps: e, current: t, failed: n }), l = ge() === !0, [c, u] = F("");
  O(() => {
    if (!a) return;
    const f = setTimeout(() => u(a), 500);
    return () => clearTimeout(f);
  }, [a]);
  const d = { duration: l ? 0 : Z.settle, ease: Zp };
  return /* @__PURE__ */ k("div", { className: q("w-full", r), children: [
    /* @__PURE__ */ h("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((f) => /* @__PURE__ */ k(
      "li",
      {
        "data-status": f.status,
        "aria-current": f.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ h("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ h(_e, { initial: !1, children: f.status === "done" ? /* @__PURE__ */ h(
            G.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Fn },
              transition: d,
              children: /* @__PURE__ */ h(I4, { reduced: l })
            },
            "done"
          ) : f.status === "failed" ? /* @__PURE__ */ h(
            G.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Fn },
              transition: d,
              children: /* @__PURE__ */ h(F4, {})
            },
            "failed"
          ) : f.status === "active" ? /* @__PURE__ */ h(
            G.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Fn },
              transition: d,
              children: /* @__PURE__ */ h(O4, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ h(
            G.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Fn },
              transition: Fn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ h("span", { className: q("text-caption min-w-0 flex-1 truncate transition-colors", B4[f.status]), children: f.label }),
          f.meta ? /* @__PURE__ */ h(
            "span",
            {
              "aria-hidden": f.status !== "done",
              className: q(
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
const z4 = se.out, Jp = /-?\d*\.?\d+/g, $4 = "12", j4 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function W4(e) {
  const t = e.match(Jp);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function _4(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(Jp, $4);
    return { key: s, d: l, visible: !W4(l) };
  });
}
function MM({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = j4[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = pt(() => _4(o, a), [o, a]), u = ge() ? { duration: 0 } : { duration: Z.settle, ease: z4 };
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
        G.path,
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
const em = se.out;
function U4({ value: e }) {
  const t = ge() === !0;
  return /* @__PURE__ */ h("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ h(_e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
    G.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Z.tick, ease: em },
      children: e
    },
    e
  ) }) });
}
function TM({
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
    s.current || (s.current = !0, Gn("scan"));
  }, [o]);
  const a = _a(!0), l = e[0];
  if (!l) return null;
  const c = i + o, u = Math.min(i + 1, c), d = (f) => {
    r((m) => m + 1), t(l.id, f);
  };
  return /* @__PURE__ */ k("div", { className: q("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ k("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ k("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ h(U4, { value: u }),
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
    /* @__PURE__ */ h(G.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: a.ref, children: /* @__PURE__ */ h(_e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ k(
      G.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Z.settle, ease: em },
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
const H4 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function G4(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function wd(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(H4);
  if (!n) return t;
  for (const i of G4(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function q4(e, t) {
  const n = wd(e), i = wd(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function K4(e, t) {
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
function Y4(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const vd = 12;
function SM({ input: e, className: t }) {
  const [n, i] = F(null), [r, s] = F(!1), o = _a(n !== null), a = Y4(e), l = a?.before !== void 0 ? q4(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = K4(a.before ?? "", a.after), d = r ? u : u.slice(0, vd);
  return /* @__PURE__ */ k("div", { className: q("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1", children: c.map((f) => /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        "aria-expanded": n === f,
        onClick: () => i((m) => m === f ? null : f),
        className: q(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === f && "text-ink"
        ),
        children: f
      },
      f
    )) }),
    /* @__PURE__ */ h(G.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: o.ref, children: n !== null && u.length > 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((f, m) => /* @__PURE__ */ k(
        "span",
        {
          className: q(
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
      !r && u.length > vd ? /* @__PURE__ */ h(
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
const tm = se.out;
function AM({ active: e, label: t = "Drop the photo here" }) {
  const n = ge() === !0;
  return /* @__PURE__ */ h(_e, { initial: !1, children: e ? /* @__PURE__ */ h(
    G.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Z.tick, ease: tm },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ h("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function CM({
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
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: q("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ h(_e, { initial: !1, children: /* @__PURE__ */ h(
    G.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : Z.settle, ease: tm },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function NM(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Sv as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  V6 as AddPrinterDialog,
  TM as ApprovalCard,
  x6 as AssistantMarkdown,
  K3 as BlurUpImage,
  y6 as BuildCard,
  be as Button,
  sM as ChatPanel,
  xM as CollapsibleBanner,
  U6 as ConfirmDialog,
  CM as CyclingPlaceholder,
  k6 as DesignsCard,
  AM as DropHint,
  SM as EditChips,
  Y6 as EmptyProject,
  K6 as EmptyShelf,
  L6 as ExportMenu,
  Rp as Floating,
  nM as FloatingHeader,
  i4 as FoldChatContext,
  eM as HardwareList,
  n4 as HeaderCell,
  iM as HeaderDivider,
  oM as HeaderIcons,
  rM as HeaderStack,
  $3 as HoldToConfirm,
  J as Icon,
  lo as IconButton,
  MM as IconMorph,
  Wp as IsoBox,
  wM as LiveActivity,
  pM as LoadingButton,
  H6 as Lockup,
  w6 as MeasurementCard,
  nl as Menu,
  vM as NewItemsPill,
  X6 as NothingMatches,
  S6 as PRINTER,
  Fp as PanelStrip,
  G6 as PartCard,
  aM as PartRail,
  D6 as PartSize,
  R6 as PrinterMenu,
  yM as ProgressBar,
  q6 as ProjectCard,
  Ls as SegmentedControl,
  T6 as SizeCard,
  gM as SkeletonSwap,
  b6 as SpecCard,
  Q6 as Stage,
  cM as StageBuilding,
  e4 as StageColumn,
  Z6 as StageEmpty,
  lM as StageNotice,
  uM as StageWaiting,
  fM as StageWorking,
  kM as TaskSteps,
  Dh as ToolStepCard,
  Kb as ToolStepGroup,
  hM as UpdateCard,
  mM as ValueFlash,
  E6 as ViewerIsland,
  dM as WorkingFrame,
  M6 as askedSizes,
  rd as bedLine,
  ll as brand,
  K4 as changedLines,
  Dv as changedSize,
  Ah as clock,
  _6 as colorName,
  $6 as countName,
  Gn as cue,
  z6 as currentVariant,
  v3 as decimals,
  q4 as diffDefaults,
  Pv as dimensionSource,
  B6 as dirtyValues,
  Z as duration,
  se as ease,
  Zn as elapsedLabel,
  Nh as formatBbox,
  Wa as inches,
  g6 as initials,
  zp as isCount,
  gn as isDark,
  j6 as isLength,
  wd as keywordDefaults,
  A5 as motionUnit,
  J6 as owned,
  W6 as paramWords,
  NM as photoDescription,
  t4 as plainRow,
  C6 as plug,
  I6 as rangeFor,
  F6 as readSize,
  l6 as readSoundPrefs,
  ag as readThemeChoice,
  Ch as relativeTime,
  ja as rev,
  al as saidIn,
  c6 as setSoundEnabled,
  u6 as setSoundVolume,
  d6 as setThemeChoice,
  v6 as settledDesigns,
  O6 as sizeSaid,
  Y4 as sourceEdit,
  m6 as stackLabel,
  f6 as startTheme,
  N6 as steer,
  P6 as step,
  od as tidy,
  A6 as toolUnits,
  tM as totalHardware,
  Op as typedNumber,
  $p as unitOf,
  w4 as useAsyncAction,
  _a as useAutoHeight,
  yp as useBeside,
  q3 as useBlurUpImage,
  C4 as useCollapsibleBanner,
  xp as useContextMenu,
  h6 as useCopyToClipboard,
  z3 as useHoldToConfirm,
  Rd as useIsDark,
  bM as useLiveActivity,
  S4 as useSkeletonSwap,
  V4 as useTaskSteps,
  k4 as useValueFlash,
  Je as words
};
