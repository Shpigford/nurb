import * as Xr from "react";
import { useSyncExternalStore as dm, useState as F, useRef as I, useEffect as O, useCallback as be, createContext as yn, useLayoutEffect as qe, useId as rt, useContext as Te, useInsertionEffect as Hs, useMemo as ht, Children as fm, isValidElement as hm, Fragment as Gs, createElement as pm, forwardRef as qs, Component as mm, useImperativeHandle as vd } from "react";
import { jsx as f, jsxs as k, Fragment as K } from "react/jsx-runtime";
import q from "clsx";
import gm from "react-markdown";
import { MathUtils as cn, Mesh as pe, Ray as ym, Matrix4 as Un, Vector3 as R, Group as he, MeshStandardMaterial as kd, MeshBasicMaterial as ze, GreaterDepth as xm, DoubleSide as xn, IncrementWrapStencilOp as po, BackSide as bm, AlwaysStencilFunc as wm, DecrementWrapStencilOp as mo, FrontSide as vm, Color as St, LineBasicMaterial as Tt, BufferAttribute as Ht, PlaneGeometry as Qr, SphereGeometry as Ii, BufferGeometry as bn, LineSegments as ki, EdgesGeometry as Ks, Box3 as pt, Quaternion as Pr, Frustum as km, SRGBColorSpace as Mm, BoxGeometry as Md, Vector2 as ut, Triangle as Td, Euler as Qo, RingGeometry as Tm, CylinderGeometry as Sm, LatheGeometry as Am, WebGLRenderTarget as Cm, Scene as Zo, OrthographicCamera as Nm, ShaderMaterial as Sd, DirectionalLight as Pm, ShadowMaterial as Em, NeutralToneMapping as Dm, PCFShadowMap as Lm, PMREMGenerator as Rm, WebGLRenderer as Vm, Plane as Ad, ReplaceStencilOp as go, NotEqualStencilFunc as Im, PerspectiveCamera as Fm, Raycaster as Om, Box2 as Bm, Sphere as zm } from "three";
import { LineMaterial as _t } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as dt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as hn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as $m } from "three/addons/controls/OrbitControls.js";
import { createPortal as Cd } from "react-dom";
import { GLTFLoader as Ml } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as jm } from "three/addons/environments/RoomEnvironment.js";
const Nd = {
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
function Wm(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Nd, e);
}
const Ys = 0.05, _m = 0.05, Um = 1e-3, Hm = 4;
function Gm(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Ys);
}
function qm(e, t, n, i) {
  const r = n.attack + n.decay + Ys, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let d = 0; d < s; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function Km(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function Ym(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Ys));
}
function Xm(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Um) / Math.log(e.feedback)));
}
let yo = null;
function Qm(e) {
  if (yo)
    return yo;
  const t = e.createGain();
  t.gain.value = Hm;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), yo = t, t;
}
function Tl(e, t, n) {
  const i = e.currentTime, r = Qm(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? Km(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Gm(e, s, l, c) : qm(e, s, l, c);
  }
  const a = (Ym(t) + Xm(t.shimmer) + _m) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let Ji = null, Jo = !0, es = 1;
function Pd(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Zm(e) {
  typeof e == "boolean" && (Jo = e);
}
function Jm(e) {
  es = Pd(e, es);
}
function eg() {
  if (Ji)
    return Ji;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Ji = new e();
  } catch {
    return null;
  }
  return Ji;
}
function tg(e = "chime", t) {
  if (!Jo || !Wm(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = es * Pd(t?.volume, 1);
  if (n === 0)
    return;
  const i = eg();
  if (!i)
    return;
  const r = Nd[e];
  if (i.state === "running")
    Tl(i, r, n);
  else
    try {
      i.resume().then(() => {
        Jo && i.state === "running" && Tl(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const $n = "nurb-sound-enabled", Xs = "nurb-sound-volume", Sl = "nurb-completion-sound", Qs = 0.6;
function sn(e) {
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
function Zs(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Qs;
}
function n6() {
  const e = sn(Sl);
  e !== null && (e === "off" && sn($n) === null && Er($n, "off"), Er(Sl, null));
  const t = sn($n) !== "off", n = sn(Xs), i = n === null ? Qs : Zs(Number(n));
  return Js(t, i), { enabled: t, volume: i };
}
function i6(e) {
  Er($n, e ? null : "off"), Js(e, ng());
}
function r6(e) {
  const t = Zs(e);
  Er(Xs, String(t)), Js(sn($n) !== "off", t);
}
function ng() {
  const e = sn(Xs);
  return e === null ? Qs : Zs(Number(e));
}
function Js(e, t) {
  try {
    Zm(e), Jm(t);
  } catch {
  }
}
function Hn(e, t) {
  if (!(typeof window > "u") && sn($n) !== "off")
    try {
      tg(e, t);
    } catch {
    }
}
const ts = "nurb-theme", Ed = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function ig() {
  let e = null;
  try {
    e = localStorage.getItem(ts);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function ns() {
  const e = ig(), t = e === "dark" || e === "system" && !!Ed?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function o6(e) {
  try {
    e === "system" ? localStorage.removeItem(ts) : localStorage.setItem(ts, e);
  } catch {
  }
  ns();
}
function s6() {
  ns(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), Ed?.addEventListener("change", ns);
}
const pn = () => document.documentElement.dataset.theme === "dark", rg = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Dd = () => dm(rg, pn, () => !1), Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, se = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function a6({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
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
        else if (!og(l)) throw new Error("clipboard unavailable");
        Hn("success"), t?.(l), o("copied");
      } catch (c) {
        Hn("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function og(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const sg = {
  section: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ f("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ f("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no circle with a line in it at 12px, so this is its circle with one.
  "not-checked": /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "5.25" }),
    /* @__PURE__ */ f("line", { x1: "3.75", y1: "6", x2: "8.25", y2: "6" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ f("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ f("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ f("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ f("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ f("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ f("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  "chevron-right": /* @__PURE__ */ f("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ f("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ f("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ f("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ f("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ f("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ f("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ f("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ f("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ f("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ f("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ f("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ f("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ f("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ f("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ f("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ f("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ f("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ f("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ f("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ f("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ f("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ f("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ f("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ f("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ f("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ f("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ f("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ f("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ f("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ f("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ f("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "M7 7C7.97631 6.02369 7.97631 4.44078 7 3.46447L5.55292 2.01788C4.57661 1.04157 2.9937 1.04157 2.01739 2.01788C1.05869 2.97658 1.0414 4.5202 1.96552 5.5" }),
    /* @__PURE__ */ f("path", { d: "M5 5C4.02369 5.97631 4.02369 7.55922 5 8.53553L6.44197 9.97758C7.41828 10.9539 9.00119 10.9539 9.9775 9.97758C10.9347 9.02036 10.9534 7.48002 10.0336 6.5" })
  ] }),
  stop: /* @__PURE__ */ f(
    "path",
    {
      d: "M3.75 11C2.23122 11 1 9.76878 1 8.25V3.75C1 2.23122 2.23122 1 3.75 1L8.25 1C9.76878 1 11 2.23122 11 3.75V8.25C11 9.76878 9.76878 11 8.25 11H3.75Z",
      fill: "currentColor",
      stroke: "none"
    }
  ),
  chat: /* @__PURE__ */ f("path", { d: "m8.75,8.75h-4.75l-2.75,2.5V3.25c0-1.105.895-2,2-2h5.5c1.105,0,2,.895,2,2v3.5c0,1.105-.895,2-2,2Z" }),
  loader: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ f("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ f("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ f("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ f("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ f("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ f("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ f("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ f("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ f("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ f("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ f("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ f("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: ".75", fill: "currentColor" }),
    /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "4" }),
    /* @__PURE__ */ f("line", { x1: "6", y1: ".75", x2: "6", y2: "2" }),
    /* @__PURE__ */ f("line", { x1: "9.086", y1: "1.753", x2: "8.351", y2: "2.764" }),
    /* @__PURE__ */ f("line", { x1: "10.993", y1: "4.378", x2: "9.804", y2: "4.764" }),
    /* @__PURE__ */ f("line", { x1: "10.993", y1: "7.622", x2: "9.804", y2: "7.236" }),
    /* @__PURE__ */ f("line", { x1: "9.086", y1: "10.247", x2: "8.351", y2: "9.236" }),
    /* @__PURE__ */ f("line", { x1: "6", y1: "11.25", x2: "6", y2: "10" }),
    /* @__PURE__ */ f("line", { x1: "2.914", y1: "10.247", x2: "3.649", y2: "9.236" }),
    /* @__PURE__ */ f("line", { x1: "1.007", y1: "7.622", x2: "2.196", y2: "7.236" }),
    /* @__PURE__ */ f("line", { x1: "1.007", y1: "4.378", x2: "2.196", y2: "4.764" }),
    /* @__PURE__ */ f("line", { x1: "2.914", y1: "1.753", x2: "3.649", y2: "2.764" })
  ] }),
  user: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ f("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ f("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ f("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ f("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ f("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ f("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ f("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ f("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ f("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ f("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ f("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function J({ name: e, className: t, ...n }) {
  return /* @__PURE__ */ f(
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
      children: sg[e]
    }
  );
}
const ea = yn({});
function Fi(e) {
  const t = I(null);
  return t.current === null && (t.current = e()), t.current;
}
const ag = typeof window < "u", Mi = ag ? qe : O, Oi = /* @__PURE__ */ yn(null);
function ta(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function mn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const mt = (e, t, n) => n > t ? t : n < e ? e : n;
function is(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let wn = () => {
}, tt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (wn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(is(t, n));
}, tt = (e, t, n) => {
  if (!e)
    throw new Error(is(t, n));
});
const At = {}, na = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), ia = (e) => typeof e == "object" && e !== null, ra = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Ld(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const ft = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Bi = (...e) => e.reduce((t, n) => (i) => n(t(i))), Gn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Dr {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return ta(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    mn(this.subscriptions, t);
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
const Xe = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Je = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Rd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Al = /* @__PURE__ */ new Set();
function Zr(e, t, n) {
  e || Al.has(t) || (console.warn(is(t, n)), Al.add(t));
}
const lg = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Vd = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, cg = 1e-7, ug = 12;
function dg(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = Vd(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > cg && ++a < ug);
  return o;
}
// @__NO_SIDE_EFFECTS__
function zi(e, t, n, i) {
  if (e === t && n === i)
    return ft;
  const r = (s) => dg(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : Vd(r(s), t, i);
}
const Id = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, oa = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Fd = /* @__PURE__ */ zi(0.33, 1.53, 0.69, 0.99), sa = /* @__PURE__ */ oa(Fd), Od = /* @__PURE__ */ Id(sa), Bd = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * sa(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), aa = (e) => 1 - Math.sin(Math.acos(e)), zd = /* @__PURE__ */ oa(aa), $d = /* @__PURE__ */ Id(aa), fg = /* @__PURE__ */ zi(0.42, 0, 1, 1), hg = /* @__PURE__ */ zi(0, 0, 0.58, 1), jd = /* @__PURE__ */ zi(0.42, 0, 0.58, 1), Wd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function _d(e, t) {
  return /* @__PURE__ */ Wd(e) ? e[lg(0, e.length, t)] : e;
}
const Ud = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Cl = {
  linear: ft,
  easeIn: fg,
  easeInOut: jd,
  easeOut: hg,
  circIn: aa,
  circInOut: $d,
  circOut: zd,
  backIn: sa,
  backInOut: Od,
  backOut: Fd,
  anticipate: Bd
}, pg = (e) => typeof e == "string", Nl = (e) => {
  if (/* @__PURE__ */ Ud(e)) {
    tt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ zi(t, n, i, r);
  } else if (pg(e))
    return tt(Cl[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Cl[e];
  return e;
}, er = [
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
function mg(e) {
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
const gg = 40;
function Hd(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = er.reduce((w, M) => (w[M] = mg(s), w), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: h, render: m, postRender: p } = o, g = () => {
    const w = At.useManualTiming, M = w ? r.timestamp : performance.now();
    n = !1, w || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(M - r.timestamp, gg), 1)), r.timestamp = M, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, x = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: er.reduce((w, M) => {
    const A = o[M];
    return w[M] = (E, N = !1, P = !1) => (n || x(), A.schedule(E, N, P)), w;
  }, {}), cancel: (w) => {
    for (let M = 0; M < er.length; M++)
      o[er[M]].cancel(w);
  }, state: r, steps: o };
}
const { schedule: ie, cancel: Ct, state: ke, steps: xo } = /* @__PURE__ */ Hd(typeof requestAnimationFrame < "u" ? requestAnimationFrame : ft, !0);
let mr;
function yg() {
  mr = void 0;
}
const Be = {
  now: () => (mr === void 0 && Be.set(ke.isProcessing || At.useManualTiming ? ke.timestamp : performance.now()), mr),
  set: (e) => {
    mr = e, queueMicrotask(yg);
  }
}, jn = (e) => Math.round(e * 1e5) / 1e5, Gd = (e) => (t) => typeof t == "string" && t.startsWith(e), qd = /* @__PURE__ */ Gd("--"), xg = /* @__PURE__ */ Gd("var(--"), la = (e) => xg(e) ? bg.test(e.split("/*")[0].trim()) : !1, bg = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Pl(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Xn = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Ti = {
  ...Xn,
  transform: (e) => mt(0, 1, e)
}, tr = {
  ...Xn,
  default: 1
}, ca = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function wg(e) {
  return e == null;
}
const vg = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, ua = (e, t) => (n) => !!(typeof n == "string" && vg.test(n) && n.startsWith(e) || t && !wg(n) && Object.prototype.hasOwnProperty.call(n, t)), Kd = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(ca);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, kg = (e) => mt(0, 255, e), bo = {
  ...Xn,
  transform: (e) => Math.round(kg(e))
}, an = {
  test: /* @__PURE__ */ ua("rgb", "red"),
  parse: /* @__PURE__ */ Kd("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + bo.transform(e) + ", " + bo.transform(t) + ", " + bo.transform(n) + ", " + jn(Ti.transform(i)) + ")"
};
function Mg(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const rs = {
  test: /* @__PURE__ */ ua("#"),
  parse: Mg,
  transform: an.transform
}, $i = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), vt = /* @__PURE__ */ $i("deg"), xt = /* @__PURE__ */ $i("%"), B = /* @__PURE__ */ $i("px"), Tg = /* @__PURE__ */ $i("vh"), Sg = /* @__PURE__ */ $i("vw"), El = {
  ...xt,
  parse: (e) => xt.parse(e) / 100,
  transform: (e) => xt.transform(e * 100)
}, In = {
  test: /* @__PURE__ */ ua("hsl", "hue"),
  parse: /* @__PURE__ */ Kd("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + xt.transform(jn(t)) + ", " + xt.transform(jn(n)) + ", " + jn(Ti.transform(i)) + ")"
}, Me = {
  test: (e) => an.test(e) || rs.test(e) || In.test(e),
  parse: (e) => an.test(e) ? an.parse(e) : In.test(e) ? In.parse(e) : rs.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? an.transform(e) : In.transform(e),
  getAnimatableNone: (e) => {
    const t = Me.parse(e);
    return t.alpha = 0, Me.transform(t);
  }
}, Ag = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Yd = /* @__PURE__ */ new RegExp(ca.source), Xd = /* @__PURE__ */ new RegExp(Ag.source, "i");
function Cg(e) {
  return isNaN(e) && typeof e == "string" && (Yd.test(e) || Xd.test(e));
}
const Qd = "number", Zd = "color", Ng = "var", Pg = "var(", Dl = "${}", Eg = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Dg(e) {
  const t = e.toString();
  return Yd.test(t) || Xd.test(t);
}
function Si(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(Eg, (l) => (Me.test(l) ? (i.color.push(s), r.push(Zd), n.push(Me.parse(l))) : l.startsWith(Pg) ? (i.var.push(s), r.push(Ng), n.push(l)) : (i.number.push(s), r.push(Qd), n.push(parseFloat(l))), ++s, Dl)).split(Dl);
  return { values: n, split: a, indexes: i, types: r };
}
function Lg(e) {
  return Si(e).values;
}
function Jd({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === Qd ? r += jn(i[s]) : o === Zd ? r += Me.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function Rg(e) {
  return Jd(Si(e));
}
const Vg = (e) => typeof e == "number" ? 0 : Me.test(e) ? Me.getAnimatableNone(e) : e, Ig = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Vg(e);
function Fg(e) {
  const t = Si(e);
  return Jd(t)(t.values.map((i, r) => Ig(i, t.split[r])));
}
const et = {
  test: Cg,
  parse: Lg,
  createTransformer: Rg,
  getAnimatableNone: Fg
};
function wo(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Og({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = wo(l, a, e + 1 / 3), s = wo(l, a, e), o = wo(l, a, e - 1 / 3);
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
const re = (e, t, n) => e + (t - e) * n, vo = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Bg = [rs, an, In], zg = (e) => Bg.find((t) => t.test(e));
function Ll(e) {
  const t = zg(e);
  if (!t)
    return wn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === In && (n = Og(n)), n;
}
const Rl = (e, t) => {
  const n = Ll(e), i = Ll(t);
  if (!n || !i)
    return Lr(e, t);
  const r = { ...n };
  return (s) => (r.red = vo(n.red, i.red, s), r.green = vo(n.green, i.green, s), r.blue = vo(n.blue, i.blue, s), r.alpha = re(n.alpha, i.alpha, s), an.transform(r));
}, os = /* @__PURE__ */ new Set(["none", "hidden"]);
function $g(e, t) {
  return os.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function jg(e, t) {
  return (n) => re(e, t, n);
}
function da(e) {
  return typeof e == "number" ? jg : typeof e == "string" ? la(e) ? Lr : Me.test(e) ? Rl : Ug : Array.isArray(e) ? ef : typeof e == "object" ? Me.test(e) ? Rl : Wg : Lr;
}
function ef(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => da(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function Wg(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = da(e[r])(e[r], t[r]));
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
const Ug = (e, t) => {
  const n = et.createTransformer(t), i = Si(e), r = Si(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? os.has(e) && !r.values.length || os.has(t) && !i.values.length ? $g(e, t) : Bi(ef(_g(i, r), r.values), n) : (wn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Lr(e, t));
}, Vl = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Hg(e, t) {
  const n = Vl.exec(e);
  if (!n)
    return;
  const i = Vl.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => jn(re(s, o, a)) + r;
}
function fa(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return re(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Hg(e, t);
    if (r)
      return r;
  }
  return da(e)(e, t);
}
const Gg = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ie.update(t, n),
    stop: () => Ct(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ke.isProcessing ? ke.timestamp : Be.now()
  };
}, tf = (e, t, n = 10) => {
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
function nf(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(pa(i), ha);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ Je(r)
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
function ss(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const qg = 12;
function Kg(e, t, n) {
  let i = n;
  for (let r = 1; r < qg; r++)
    i = i - e(i) / t(i);
  return i;
}
const ko = 1e-3;
function Yg({ duration: e = de.duration, bounce: t = de.bounce, velocity: n = de.velocity, mass: i = de.mass }) {
  let r, s;
  wn(e <= /* @__PURE__ */ Xe(de.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = mt(de.minDamping, de.maxDamping, o), e = mt(de.minDuration, de.maxDuration, /* @__PURE__ */ Je(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, h = u - n, m = ss(c, o), p = Math.exp(-d);
    return ko - h / m * p;
  }, s = (c) => {
    const d = c * o * e, h = d * n + n, m = o * o * c * c * e, p = Math.exp(-d), g = ss(c * c, o);
    return (-r(c) + ko > 0 ? -1 : 1) * ((h - m) * p) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -ko + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = Kg(r, s, a);
  if (e = /* @__PURE__ */ Xe(e), isNaN(l))
    return {
      stiffness: de.stiffness,
      damping: de.damping,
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
const rf = ["duration", "bounce"], of = ["stiffness", "damping", "mass"];
function Rr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Xg(e) {
  let t = {
    velocity: de.velocity,
    stiffness: de.stiffness,
    damping: de.damping,
    mass: de.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Rr(e, of) && Rr(e, rf))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * mt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: de.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = Yg({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: de.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Ai(e = de.visualDuration, t = de.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = Xg({
    ...n,
    velocity: -/* @__PURE__ */ Je(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(o * l)), m = /* @__PURE__ */ Je(Math.sqrt(o / l)), p = h * m, g = {
    target: r,
    delta: r - i,
    velocity: u || 0,
    restSpeed: 0,
    restDelta: 0
  }, x = () => {
    const N = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (N ? de.restSpeed.granular : de.restSpeed.default), g.restDelta = n.restDelta || (N ? de.restDelta.granular : de.restDelta.default);
  };
  x();
  let b, v, w;
  if (h < 1) {
    const N = ss(m, h), P = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    w = () => {
      P.A = (g.velocity + p * g.delta) / N, P.sinC = p * P.A + g.delta * N, P.cosC = p * g.delta - P.A * N;
    };
    const S = (T) => {
      T !== P.t && (P.t = T, P.env = Math.exp(-p * T), P.sin = Math.sin(N * T), P.cos = Math.cos(N * T));
    };
    b = (T) => (S(T), g.target - P.env * (P.A * P.sin + g.delta * P.cos)), v = (T) => (S(T), P.env * (P.sinC * P.sin + P.cosC * P.cos));
  } else if (h === 1) {
    b = (P) => g.target - Math.exp(-m * P) * (g.delta + (g.velocity + m * g.delta) * P);
    const N = { C: 0 };
    w = () => {
      N.C = g.velocity + m * g.delta;
    }, v = (P) => Math.exp(-m * P) * (m * N.C * P - g.velocity);
  } else {
    const N = m * Math.sqrt(h * h - 1);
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
  const M = !Rr(n, of) && Rr(n, rf), A = d && c || null, E = {
    calculatedDuration: A,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (N, P) => {
      g.target = N[N.length - 1], g.delta = g.target - N[0], g.velocity = M ? 0 : -/* @__PURE__ */ Je(P), n.restSpeed && n.restDelta || x(), E.calculatedDuration = A, s.done = !1, w();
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
      const N = Math.min(pa(E), ha), P = tf((S) => E.next(N * S).value, N, 30);
      return N + "ms " + P;
    },
    toTransition: () => {
    }
  };
  return E;
}
Ai.applyToOptions = (e) => {
  const t = nf(e, 100, Ai);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Xe(t.duration), e.type = "keyframes", e;
};
function as({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
  const d = e[0], h = {
    done: !1,
    value: d
  }, m = (N) => N < a || N > l, p = (N) => a === void 0 ? l : l === void 0 || Math.abs(a - N) < Math.abs(l - N) ? a : l;
  let g = n * t;
  const x = d + g, b = o === void 0 ? x : o(x);
  b !== x && (g = b - d);
  const v = (N) => -g * Math.exp(-N / i), w = (N) => {
    const P = v(N);
    h.done = Math.abs(P) <= c, h.value = h.done ? b : b + P;
  };
  let M, A;
  const E = (N) => {
    m(h.value) && (M = N, A = Ai({
      keyframes: [h.value, p(h.value)],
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
      return !A && M === void 0 && (P = !0, w(N), E(N)), M !== void 0 && N >= M ? A.next(N - M) : (!P && w(N), h);
    }
  };
}
function Qg(e, t, n) {
  const i = [], r = n || At.mix || fa, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || ft : t;
      a = Bi(l, a);
    }
    i.push(a);
  }
  return i;
}
function sf(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (tt(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Qg(t, i, r), l = a.length, c = (u) => {
    if (o && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const h = /* @__PURE__ */ Gn(e[d], e[d + 1], u);
    return a[d](h);
  };
  return n ? (u) => c(mt(e[0], e[s - 1], u)) : c;
}
function af(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Gn(0, t, i);
    e.push(re(n, 1, r));
  }
}
function lf(e) {
  const t = [0];
  return af(t, e.length - 1), t;
}
function Zg(e, t) {
  return e.map((n) => n * t);
}
function Jg(e, t) {
  return e.map(() => t || jd).splice(0, e.length - 1);
}
function Fn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Wd(i) ? i.map(Nl) : Nl(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (At.mix || fa)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? mt(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = Zg(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : lf(t),
    e
  ), a = sf(o, t, {
    ease: Array.isArray(r) ? r : Jg(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const e0 = 5;
function t0(e, t, n) {
  const i = Math.max(t - e0, 0);
  return /* @__PURE__ */ Rd(n - e(i), t - i);
}
function n0(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : t0((i) => e.next(i).value, t, e.next(t).value);
}
const i0 = (e) => e !== null;
function Jr(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(i0), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const r0 = {
  decay: as,
  inertia: as,
  tween: Fn,
  keyframes: Fn,
  spring: Ai
};
function cf(e) {
  typeof e.type == "string" && (e.type = r0[e.type]);
}
function uf(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Be.now(),
    frameTimestamp: ke.timestamp,
    frameIsProcessing: ke.isProcessing
  };
}
function df(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...uf("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function o0(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...uf("layout-animation-start", e),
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
const s0 = (e) => e / 100;
class Vr extends ma {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Be.now() && this.tick(Be.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), df(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    cf(t);
    const { type: n = Fn, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Fn;
    process.env.NODE_ENV !== "production" && l !== Fn && tt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Fn && typeof a[0] != "number" && (this.mixKeyframes = Bi(s0, fa(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = pa(c));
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
    const { delay: c = 0, keyframes: u, repeat: d, repeatType: h, repeatDelay: m, type: p, onUpdate: g, finalKeyframe: x } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), v = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let w = this.currentTime, M = i;
    if (d) {
      const P = Math.min(this.currentTime, r) / a;
      let S = Math.floor(P), T = P % 1;
      !T && P >= 1 && (T = 1), T === 1 && S--, S = Math.min(S, d + 1), S % 2 && (h === "reverse" ? (T = 1 - T, m && (T -= m / a)) : h === "mirror" && (M = o)), w = mt(0, 1, T) * a;
    }
    let A;
    v ? (this.delayState.value = u[0], A = this.delayState) : A = M.next(w), s && !v && (A.value = s(A.value));
    let { done: E } = A;
    !v && l !== null && (E = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const N = this.holdTime === null && (this.state === "finished" || this.state === "running" && E);
    return N && p !== as && (A.value = Jr(u, this.options, x, this.speed)), g && g(A.value), N && this.finish(), A;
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
    return n0(this.generator, this.currentTime, this.options.velocity);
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
    const { driver: t = Gg, startTime: n } = this.options;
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
const a0 = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function l0(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(ca) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = a0.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const c0 = /\b([a-z-]*)\(.*?\)/gu, ls = {
  ...et,
  getAnimatableNone: (e) => {
    const t = e.match(c0);
    return t ? t.map(l0).join(" ") : e;
  }
}, cs = {
  ...et,
  getAnimatableNone: (e) => {
    const t = et.parse(e);
    return et.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Il = {
  ...Xn,
  transform: Math.round
}, us = {
  rotate: vt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: vt,
  rotateX: vt,
  rotateY: vt,
  rotateZ: vt,
  scale: tr,
  scaleX: tr,
  scaleY: tr,
  scaleZ: tr,
  skew: vt,
  skewX: vt,
  skewY: vt,
  distance: B,
  translateX: B,
  translateY: B,
  translateZ: B,
  x: B,
  y: B,
  z: B,
  perspective: B,
  transformPerspective: B,
  opacity: Ti,
  originX: El,
  originY: El,
  originZ: B
}, bt = {
  // Border props
  borderWidth: B,
  borderTopWidth: B,
  borderRightWidth: B,
  borderBottomWidth: B,
  borderLeftWidth: B,
  borderRadius: B,
  borderTopLeftRadius: B,
  borderTopRightRadius: B,
  borderBottomRightRadius: B,
  borderBottomLeftRadius: B,
  // Positioning props
  width: B,
  maxWidth: B,
  height: B,
  maxHeight: B,
  top: B,
  right: B,
  bottom: B,
  left: B,
  inset: B,
  insetBlock: B,
  insetBlockStart: B,
  insetBlockEnd: B,
  insetInline: B,
  insetInlineStart: B,
  insetInlineEnd: B,
  // Spacing props
  padding: B,
  paddingTop: B,
  paddingRight: B,
  paddingBottom: B,
  paddingLeft: B,
  paddingBlock: B,
  paddingBlockStart: B,
  paddingBlockEnd: B,
  paddingInline: B,
  paddingInlineStart: B,
  paddingInlineEnd: B,
  margin: B,
  marginTop: B,
  marginRight: B,
  marginBottom: B,
  marginLeft: B,
  marginBlock: B,
  marginBlockStart: B,
  marginBlockEnd: B,
  marginInline: B,
  marginInlineStart: B,
  marginInlineEnd: B,
  // Typography
  fontSize: B,
  // Misc
  backgroundPositionX: B,
  backgroundPositionY: B,
  ...us,
  zIndex: Il,
  // SVG
  fillOpacity: Ti,
  strokeOpacity: Ti,
  numOctaves: Il
}, u0 = {
  ...bt,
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
  filter: ls,
  WebkitFilter: ls,
  mask: cs,
  WebkitMask: cs
}, ff = (e) => u0[e], d0 = /* @__PURE__ */ new Set([ls, cs]);
function ga(e, t) {
  let n = ff(e);
  return d0.has(n) || (n = et), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function f0(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const ln = (e) => e * 180 / Math.PI, ds = (e) => {
  const t = ln(Math.atan2(e[1], e[0]));
  return fs(t);
}, h0 = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: ds,
  rotateZ: ds,
  skewX: (e) => ln(Math.atan(e[1])),
  skewY: (e) => ln(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, fs = (e) => (e = e % 360, e < 0 && (e += 360), e), Fl = ds, Ol = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Bl = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), p0 = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Ol,
  scaleY: Bl,
  scale: (e) => (Ol(e) + Bl(e)) / 2,
  rotateX: (e) => fs(ln(Math.atan2(e[6], e[5]))),
  rotateY: (e) => fs(ln(Math.atan2(-e[2], e[0]))),
  rotateZ: Fl,
  rotate: Fl,
  skewX: (e) => ln(Math.atan(e[4])),
  skewY: (e) => ln(Math.atan(e[1])),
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
    i = p0, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = h0, r = a;
  }
  if (!r)
    return hs(t);
  const s = i[t], o = r[1].split(",").map(m0);
  return typeof s == "function" ? s(o) : o[s];
}
const hf = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ps(n, t);
};
function m0(e) {
  return parseFloat(e.trim());
}
const Ut = [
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
], Et = /* @__PURE__ */ new Set([...Ut, "pathRotation"]), zl = (e) => e === Xn || e === B, g0 = /* @__PURE__ */ new Set(["x", "y", "z"]), y0 = Ut.filter((e) => !g0.has(e));
function x0(e) {
  const t = [];
  return y0.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const b0 = /* @__PURE__ */ new Set(["bottom", "right"]);
function $l(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const un = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => $l(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => $l(e, r, "y", t, n, i),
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
un.translateX = un.x;
un.translateY = un.y;
const dn = /* @__PURE__ */ new Set();
let ms = !1, gs = !1, ys = !1;
function pf() {
  if (gs) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    dn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), b0.has(r.name) && n.add(r.element));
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
  gs = !1, ms = !1, dn.forEach((e) => e.complete(ys)), dn.clear();
}
function mf() {
  dn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (gs = !0);
  });
}
function w0() {
  ys = !0, mf(), pf(), ys = !1;
}
function v0(e, t, n) {
  if (typeof e == "string") {
    if (na(e) || ra(e))
      return parseFloat(e);
    if (!et.test(e) && et.test(n))
      return ga(t, n);
  }
  return e ?? void 0;
}
class ya {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (dn.add(this), ms || (ms = !0, ie.read(mf), ie.resolveKeyframes(pf))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = v0(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    f0(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), dn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (dn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const xa = (e) => e.startsWith("--");
function gf(e, t, n) {
  xa(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const k0 = {};
function yf(e, t) {
  const n = /* @__PURE__ */ Ld(e);
  return () => k0[t] ?? n();
}
const M0 = /* @__PURE__ */ yf(() => window.ScrollTimeline !== void 0, "scrollTimeline"), xf = /* @__PURE__ */ yf(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), hi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, jl = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ hi([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ hi([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ hi([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ hi([0.33, 1.53, 0.69, 0.99])
};
function bf(e, t) {
  if (e)
    return typeof e == "function" ? xf() ? tf(e, t) : "ease-out" : /* @__PURE__ */ Ud(e) ? hi(e) : Array.isArray(e) ? e.map((n) => bf(n, t) || jl.easeOut) : jl[e];
}
function T0(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = bf(a, r);
  Array.isArray(d) && (u.easing = d);
  const h = {
    delay: i,
    duration: r,
    easing: Array.isArray(d) ? "linear" : d,
    fill: "both",
    iterations: s + 1,
    direction: o === "reverse" ? "alternate" : "normal"
  };
  return c && (h.pseudoElement = c), e.animate(u, h);
}
function ba(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function S0({ type: e, ...t }) {
  return ba(e) && xf() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class wf extends ma {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, tt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = S0(t);
    this.animation = T0(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = Jr(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), gf(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, df(this, t, c);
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && M0() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), ft) : r(this);
  }
}
const vf = {
  anticipate: Bd,
  backInOut: Od,
  circInOut: $d
};
function A0(e) {
  return e in vf;
}
function C0(e) {
  typeof e.ease == "string" && A0(e.ease) && (e.ease = vf[e.ease]);
}
const Mo = 10;
class N0 extends wf {
  constructor(t) {
    C0(t), cf(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    }), l = Math.max(Mo, Be.now() - this.startTime), c = mt(0, Mo, l - Mo), u = a.sample(l).value, { name: d } = this.options;
    s && d && gf(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const Wl = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(et.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function P0(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function E0(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = Wl(r, t), a = Wl(s, t);
  return !o || !a ? (o !== a && wn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : P0(e) || (n === "spring" || ba(n)) && i;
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
]), D0 = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function L0(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && D0.test(e[t]))
      return !0;
  return !1;
}
const _l = /* @__PURE__ */ new Set([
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
]), R0 = /* @__PURE__ */ Ld(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function V0(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(bs.has(n) || _l.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return R0() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (bs.has(n) || _l.has(n) && L0(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const I0 = 40;
class F0 extends ma {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Be.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || ya;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, o, !u), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = Be.now();
    let d = !0;
    E0(t, s, o, a) || (d = !1, (At.instantAnimations || !l) && u?.(Jr(t, i, n)), t[0] = t[t.length - 1], xs(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > I0 ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = d && !c && V0(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new N0(i);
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
    return this._animation || (this.keyframeResolver?.resume(), w0()), this._animation;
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
class O0 {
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
class B0 extends O0 {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function kf(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const Hl = 30, z0 = (e) => !isNaN(parseFloat(e)), mi = {
  current: void 0
};
class gi {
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
    this.current = t, this.updatedAt = Be.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = z0(this.current));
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
    return process.env.NODE_ENV !== "production" && Zr(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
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
    return mi.current && mi.current.push(this), this.current;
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
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Hl)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Hl);
    return /* @__PURE__ */ Rd(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Nt(e, t) {
  return new gi(e, t);
}
function Mf(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function wa(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Mf(n, e) : n;
}
const $0 = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, j0 = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), W0 = {
  type: "keyframes",
  duration: 0.8
}, _0 = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, U0 = (e, { keyframes: t }) => t.length > 2 ? W0 : Et.has(e) ? e.startsWith("scale") ? j0(t[1]) : $0 : _0, H0 = /* @__PURE__ */ new Set([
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
function G0(e) {
  for (const t in e)
    if (!H0.has(t))
      return !0;
  return !1;
}
const eo = (e, t, n, i = {}, r, s) => (o) => {
  const a = wa(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Xe(l);
  const u = {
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
  G0(a) || Object.assign(u, U0(e, u)), u.duration && (u.duration = /* @__PURE__ */ Xe(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ Xe(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (xs(u), u.delay === 0 && (d = !0)), (At.instantAnimations || At.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, xs(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const h = Jr(u.keyframes, a);
    if (h !== void 0) {
      ie.update(() => {
        u.onUpdate(h), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Vr(u) : new F0(u);
}, q0 = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function K0(e) {
  const t = q0.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Y0 = 4;
function Tf(e, t, n = 1) {
  tt(n <= Y0, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = K0(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return na(o) ? parseFloat(o) : o;
  }
  return la(r) ? Tf(r, t, n + 1) : r;
}
function Gl(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function va(e, t, n, i) {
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
function fn(e, t, n) {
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
  ...Ut
]), ws = (e) => Array.isArray(e);
function X0(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Nt(n));
}
function Q0(e) {
  return ws(e) ? e[e.length - 1] || 0 : e;
}
function Z0(e, t) {
  const n = fn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = Q0(s[o]);
    X0(e, o, a);
  }
}
const Se = (e) => !!(e && e.getVelocity);
function J0(e) {
  return !!(Se(e) && e.add);
}
function vs(e, t) {
  const n = e.getValue("willChange");
  if (J0(n))
    return n.add(t);
  if (!n && At.WillChange) {
    const i = new At.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function ji(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const e1 = "framerAppearId", Sf = "data-" + ji(e1);
function Af(e) {
  return e.props[Sf];
}
const t1 = typeof window < "u";
function n1({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Cf(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Mf(s, l) : l;
  const c = s?.reduceMotion, u = s?.skipAnimations;
  i && (s = i);
  const d = [], h = r && e.animationState && e.animationState.getState()[r], m = s?.path;
  m && m.animateVisualElement(e, a, s, n, d);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), x = a[p];
    if (x === void 0 || h && n1(h, p))
      continue;
    const b = {
      delay: n,
      ...wa(s || {}, p)
    };
    u && (b.skipAnimations = !0);
    const v = g.get();
    if (v !== void 0 && !g.isAnimating() && !Array.isArray(x) && x === v && !b.velocity) {
      ie.update(() => g.set(x));
      continue;
    }
    let w = !1;
    if (t1 && window.MotionHandoffAnimation) {
      const E = Af(e);
      if (E) {
        const N = window.MotionHandoffAnimation(E, p, ie);
        N !== null && (b.startTime = N, w = !0);
      }
    }
    vs(e, p);
    const M = c ?? e.shouldReduceMotion;
    g.start(eo(p, g, x, M && ka.has(p) ? { type: !1 } : b, e, w));
    const A = g.animation;
    A && d.push(A);
  }
  if (o) {
    const p = () => ie.update(() => {
      o && Z0(e, o);
    });
    d.length ? Promise.all(d).then(p) : p();
  }
  return d;
}
function ks(e, t, n = {}) {
  const i = fn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(Cf(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return i1(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function i1(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(ks(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + kf(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function r1(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => ks(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = ks(e, t, n);
  else {
    const r = typeof t == "function" ? fn(e, t, n.custom) : t;
    i = Promise.all(Cf(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const o1 = {
  test: (e) => e === "auto",
  parse: (e) => e
}, s1 = (e) => (t) => t.test(e), a1 = [Xn, B, xt, vt, Sg, Tg, o1], ql = (e) => a1.find(s1(e));
function l1(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ra(e) : !0;
}
const c1 = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function u1(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !c1.has(s) && Dg(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = ga(n, r));
}
class Nf extends ya {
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
      if (typeof d == "string" && (d = d.trim(), la(d))) {
        const h = Tf(d, n.current);
        h !== void 0 && (t[u] = h), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !ka.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = ql(r), a = ql(s), l = Pl(r), c = Pl(s);
    if (l !== c && un[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (zl(o) && zl(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else un[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || l1(t[r])) && i.push(r);
    i.length && u1(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return un[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Ma = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Ta = [];
function d1(e) {
  tt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Pf(e), Ta.unshift(e);
}
function Pf(e) {
  mn(Ta, e);
}
function f1(e) {
  return Ta.find((t) => t.test(e));
}
function Ef(e, t, n = {}, i) {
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
    u.start(eo(l, u, c, o && ka.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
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
function Df(e, t, n, i, r) {
  return Ef((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = h1(l) ?? e.read(t, s, l), tt(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Nt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function h1(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Wn(e) {
  return ia(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Qn(e) {
  return ia(e) && "ownerSVGElement" in e;
}
const Pt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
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
class p1 {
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
function Aa(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new p1(t);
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
const m1 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Kl = {};
function g1(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Kl[o] || (Kl[o] = (m1[o] || o) + "(")) + Pt(a, us[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Pt(r, us.pathRotation) + ")"), t || "none";
}
const y1 = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), To = (e, t) => Pt(e.get(t)?.get(), bt[t]), Ca = (e, t, n, i) => {
  let r, s;
  if (Et.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => Ut.indexOf(a) - Ut.indexOf(l)));
    }
    t.get("transform") || (!Wn(e) && !t.get("transformBox") && Ca(e, t, "transformBox", new gi("fill-box")), t.set("transform", new gi("none"), () => {
      e.style.transform = g1(t);
    })), s = t.get("transform");
  } else y1.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new gi(""), () => {
    const o = To(t, "originX") ?? "50%", a = To(t, "originY") ?? "50%", l = To(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : xa(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Pt(i.get(), bt[n]);
  };
  return t.set(n, i, r, s);
}, x1 = (e) => Wn(e) || Qn(e), Lf = (e, t) => {
  if (Et.has(t))
    return hf(e, t);
  const n = getComputedStyle(e), i = xa(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, b1 = /* @__PURE__ */ Aa(Ca, {
  test: x1,
  read: Lf
}), w1 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, v1 = Ut.length;
function k1(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < v1; o++) {
    const a = Ut[o], l = e[a];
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
      const u = Pt(l, bt[a]);
      if (!c) {
        r = !1;
        const d = w1[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Pt(s, bt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Na(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Et.has(l)) {
      o = !0;
      continue;
    } else if (qd(l)) {
      r[l] = c;
      continue;
    } else {
      const u = Pt(c, bt[l]);
      l.startsWith("origin") ? (a = !0, s[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (o || n ? i.transform = k1(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = s;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const M1 = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, T1 = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function S1(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? M1 : T1;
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
function Rf(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if (Na(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: h } = e;
  for (const m of Pa)
    d[m] !== void 0 && (h[m] = d[m], delete d[m]);
  (h.transform || d.transformOrigin) && (h.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), h.transform && (h.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && S1(d, r, s, o, !1);
}
function A1(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Yl = (e, t, n, i, r = n) => {
  const s = A1(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = ji(r));
  const o = bt[n] || bt[r], a = s ? () => {
    e[r] = Pt(i.get(), bt[n]);
  } : () => {
    const l = Pt(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function C1(e, t, n, i) {
  return ie.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new gi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const N1 = (e, t, n, i) => n.startsWith("path") ? C1(e, t, n, i) : n.startsWith("attr") ? Yl(e, t, n, i, Vf(n)) : (n in e.style ? Ca : Yl)(e, t, n, i), P1 = (e, t) => Et.has(t) ? bt[t]?.default || 0 : Pa.includes(t) ? Lf(e, t) : (t = Vf(t), e.getAttribute(ji(t)) ?? e.getAttribute(t) ?? void 0), E1 = /* @__PURE__ */ Aa(N1, {
  test: Qn,
  read: P1
});
function Vf(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function If({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function D1({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function L1(e, t) {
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
function So(e) {
  return e === void 0 || e === 1;
}
function Ms({ scale: e, scaleX: t, scaleY: n }) {
  return !So(e) || !So(t) || !So(n);
}
function nn(e) {
  return Ms(e) || Ff(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Ff(e) {
  return Xl(e.x) || Xl(e.y);
}
function Xl(e) {
  return e && e !== "0%";
}
function Ir(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Ql(e, t, n, i, r) {
  return r !== void 0 && (e = Ir(e, r, i)), Ir(e, n, i) + t;
}
function Ts(e, t = 0, n = 1, i, r) {
  e.min = Ql(e.min, t, n, i, r), e.max = Ql(e.max, t, n, i, r);
}
function Of(e, { x: t, y: n }) {
  Ts(e.x, t.translate, t.scale, t.originPoint), Ts(e.y, n.translate, n.scale, n.originPoint);
}
const Zl = 0.999999999999, Jl = 1.0000000000001;
function R1(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (yt(e.x, -s.scroll.offset.x), yt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, Of(e, o)), i && nn(s.latestValues) && gr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < Jl && t.x > Zl && (t.x = 1), t.y < Jl && t.y > Zl && (t.y = 1);
}
function yt(e, t) {
  e.min += t, e.max += t;
}
function ec(e, t, n, i, r = 0.5) {
  const s = re(e.min, e.max, r);
  Ts(e, t, n, s, i);
}
function tc(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function gr(e, t, n) {
  const i = n ?? e;
  ec(e.x, tc(t.x, i.x), t.scaleX, t.scale, t.originX), ec(e.y, tc(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ea(e, t) {
  return If(L1(e.getBoundingClientRect(), t));
}
function V1(e, t, n) {
  const i = Ea(e, n), { scroll: r } = t;
  return r && (yt(i.x, r.offset.x), yt(i.y, r.offset.y)), i;
}
const I1 = {}, F1 = (e) => Qn(e) ? E1 : b1;
class O1 {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Nf;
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
    return I1;
  }
}
function B1(e, t, n, i) {
  if (i)
    return Ef((s) => i.getValue(s, null), t, n, i);
  const r = F1(e);
  return Df(r, e, t, n, new O1(r, e));
}
const z1 = /* @__PURE__ */ Aa((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => ia(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Da } = /* @__PURE__ */ Hd(queueMicrotask, !1), lt = {
  x: !1,
  y: !1
};
function Bf() {
  return lt.x || lt.y;
}
function $1(e) {
  return e === "x" || e === "y" ? lt[e] ? null : (lt[e] = !0, () => {
    lt[e] = !1;
  }) : lt.x || lt.y ? null : (lt.x = lt.y = !0, () => {
    lt.x = lt.y = !1;
  });
}
function zf(e, t) {
  const n = Sa(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function j1(e) {
  return !(e.pointerType === "touch" || Bf());
}
function W1(e, t, n = {}) {
  const [i, r, s] = zf(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const u = () => {
      o.removeEventListener("pointerleave", p);
    }, d = (x) => {
      c && (c(x), c = void 0), u();
    }, h = (x) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, d(x));
    }, m = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, p = (x) => {
      if (x.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        d(x);
      }
    }, g = (x) => {
      if (!j1(x))
        return;
      l = !1;
      const b = t(o, x);
      typeof b == "function" && (c = b, o.addEventListener("pointerleave", p, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", m, r);
  }), s;
}
const $f = (e, t) => t ? e === t ? !0 : $f(e, t.parentElement) : !1, La = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, _1 = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function U1(e) {
  return _1.has(e.tagName) || e.isContentEditable === !0;
}
const H1 = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function G1(e) {
  return H1.has(e.tagName) || e.isContentEditable === !0;
}
const yr = /* @__PURE__ */ new WeakSet();
function nc(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Ao(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const q1 = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = nc(() => {
    if (yr.has(n))
      return;
    Ao(n, "down");
    const r = nc(() => {
      Ao(n, "up");
    }), s = () => Ao(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function ic(e) {
  return La(e) && !Bf();
}
const rc = /* @__PURE__ */ new WeakSet();
function K1(e, t, n = {}) {
  const [i, r, s] = zf(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!ic(a) || rc.has(a))
      return;
    yr.add(l), n.stopPropagation && rc.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (p, g) => {
      window.removeEventListener("pointerup", h, u), window.removeEventListener("pointercancel", m, u), yr.has(l) && yr.delete(l), ic(p) && typeof c == "function" && c(p, { success: g });
    }, h = (p) => {
      d(p, l === window || l === document || n.useGlobalTarget || $f(l, p.target));
    }, m = (p) => {
      d(p, !1);
    };
    window.addEventListener("pointerup", h, u), window.addEventListener("pointercancel", m, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), Wn(a) && (a.addEventListener("focus", (c) => q1(c, r)), !U1(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const xr = /* @__PURE__ */ new WeakMap();
let br;
const jf = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Qn(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Y1 = /* @__PURE__ */ jf("inline", "width", "offsetWidth"), X1 = /* @__PURE__ */ jf("block", "height", "offsetHeight");
function Q1({ target: e, borderBoxSize: t }) {
  xr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Y1(e, t);
      },
      get height() {
        return X1(e, t);
      }
    });
  });
}
function Z1(e) {
  e.forEach(Q1);
}
function J1() {
  typeof ResizeObserver > "u" || (br = new ResizeObserver(Z1));
}
function ey(e, t) {
  br || J1();
  const n = Sa(e);
  return n.forEach((i) => {
    let r = xr.get(i);
    r || (r = /* @__PURE__ */ new Set(), xr.set(i, r)), r.add(t), br?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = xr.get(i);
      r?.delete(t), r?.size || br?.unobserve(i);
    });
  };
}
const wr = /* @__PURE__ */ new Set();
let On;
function ty() {
  On = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    wr.forEach((t) => t(e));
  }, window.addEventListener("resize", On);
}
function ny(e) {
  return wr.add(e), On || ty(), () => {
    wr.delete(e), !wr.size && typeof On == "function" && (window.removeEventListener("resize", On), On = void 0);
  };
}
function oc(e, t) {
  return typeof e == "function" ? ny(e) : ey(e, t);
}
function iy(e) {
  return Qn(e) && e.tagName === "svg";
}
function ry(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = sf(r, s, o);
  return t ? a(i) : a;
}
const sc = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Bn = () => ({
  x: sc(),
  y: sc()
}), ac = () => ({ min: 0, max: 0 }), ve = () => ({
  x: ac(),
  y: ac()
}), Wf = /* @__PURE__ */ new WeakMap();
function to(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Ci(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Ra = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Fr = ["initial", ...Ra];
function no(e) {
  if (to(e.animate))
    return !0;
  for (let t = 0; t < Fr.length; t++)
    if (Ci(e[Fr[t]]))
      return !0;
  return !1;
}
function _f(e) {
  return !!(no(e) || e.variants);
}
function oy(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Se(r))
      e.addValue(i, r);
    else if (Se(s))
      e.addValue(i, Nt(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, Nt(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Or = { current: null }, Va = { current: !1 }, sy = typeof window < "u";
function Uf() {
  if (Va.current = !0, !!sy)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Or.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Or.current = !1;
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
let Br = {};
function Hf(e) {
  Br = e;
}
function ay() {
  return Br;
}
class ly {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = ya, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = Be.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, ie.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = no(n), this.isVariantNode = _f(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const m in h) {
      const p = h[m];
      c[m] !== void 0 && Se(p) && p.set(c[m]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Wf.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Va.current || Uf(), this.shouldReduceMotion = Or.current), process.env.NODE_ENV !== "production" && Zr(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Ct(this.notifyUpdate), Ct(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new wf({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Xe(u)
      }), h = o(d);
      this.valueSubscriptions.set(t, () => {
        h(), d.cancel();
      });
      return;
    }
    const i = Et.has(t);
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
    for (let i = 0; i < lc.length; i++) {
      const r = lc[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = oy(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Nt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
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
      typeof i != "number" && !et.test(i) && et.test(n) && (i = ga(t, n))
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
      const s = va(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Se(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Dr()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Da.render(this.render);
  }
}
class Gf extends ly {
  constructor() {
    super(...arguments), this.KeyframeResolver = Nf;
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
class Gt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function qf(e, { style: t, vars: n }, i, r) {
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
const ci = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (B.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = cc(e, t.target.x), i = cc(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, cy = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = et.parse(e);
    if (r.length > 5)
      return i;
    const s = et.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = re(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, Ss = {
  borderRadius: {
    ...ci,
    applyTo: [...Ma]
  },
  borderTopLeftRadius: ci,
  borderTopRightRadius: ci,
  borderBottomLeftRadius: ci,
  borderBottomRightRadius: ci,
  boxShadow: cy
};
function Kf(e, { layout: t, layoutId: n }) {
  return Et.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Ss[e] || e === "opacity");
}
function Ia(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Se(i[o]) || r && Se(r[o]) || Kf(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function uy(e) {
  return window.getComputedStyle(e);
}
class dy extends Gf {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = qf;
  }
  mount(t) {
    tt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Et.has(n))
      return this.projection?.isProjecting ? hs(n) : hf(t, n);
    {
      const i = uy(t), r = (qd(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Ea(t, n);
  }
  build(t, n, i) {
    Na(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Ia(t, n, i);
  }
}
const Yf = /* @__PURE__ */ new Set([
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
]), Xf = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function fy(e, t, n, i) {
  qf(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Yf.has(r) ? r : ji(r), t.attrs[r]);
}
function Qf(e, t, n) {
  const i = Ia(e, t, n);
  for (const r in e)
    if (Se(e[r]) || Se(t[r])) {
      const s = Ut.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class hy extends Gf {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ve;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Et.has(n)) {
      const i = ff(n);
      return i && i.default || 0;
    }
    if (Pa.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Yf.has(n) ? n : ji(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Qf(t, n, i);
  }
  build(t, n, i) {
    Rf(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    fy(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Xf(t.tagName), super.mount(t);
  }
}
const py = Fr.length;
function Zf(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Zf(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < py; n++) {
    const i = Fr[n], r = e.props[i];
    (Ci(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Jf(e, t) {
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
const my = [...Ra].reverse(), gy = Ra.length;
function yy(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => r1(e, n, i)));
}
function xy(e) {
  let t = yy(e), n = uc(), i = !0, r = !1;
  const s = (c) => (u, d) => {
    const h = fn(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: m, transitionEnd: p, ...g } = h;
      u = { ...u, ...g, ...p };
    }
    return u;
  };
  function o(c) {
    t = c(e);
  }
  function a(c) {
    const { props: u } = e, d = Zf(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let b = 0; b < gy; b++) {
      const v = my[b], w = n[v], M = u[v] !== void 0 ? u[v] : d[v], A = Ci(M), E = v === c ? w.isActive : null;
      E === !1 && (g = b);
      let N = M === d[v] && M !== u[v] && A;
      if (N && (i || r) && e.manuallyAnimateOnMount && (N = !1), w.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !w.isActive && E === null || // If we didn't and don't have any defined prop for this animation type
      !M && !w.prevProp || // Or if the prop doesn't define an animation
      to(M) || typeof M == "boolean")
        continue;
      if (v === "exit" && w.isActive && E !== !0) {
        w.prevResolvedValues && (p = {
          ...p,
          ...w.prevResolvedValues
        });
        continue;
      }
      const P = by(w.prevProp, M);
      let S = P || // If we're making this variant active, we want to always make it active
      v === c && w.isActive && !N && A || // If we removed a higher-priority variant (i is in reverse order)
      b > g && A, T = !1;
      const V = Array.isArray(M) ? M : [M];
      let j = V.reduce(s(v), {});
      E === !1 && (j = {});
      const { prevResolvedValues: U = {} } = w, ae = {
        ...U,
        ...j
      }, z = (_) => {
        S = !0, m.has(_) && (T = !0, m.delete(_)), w.needsAnimating[_] = !0;
        const H = e.getValue(_);
        H && (H.liveStyle = !1);
      };
      for (const _ in ae) {
        const H = j[_], ge = U[_];
        if (p.hasOwnProperty(_))
          continue;
        let Ne = !1;
        ws(H) && ws(ge) ? Ne = !Jf(H, ge) || P : Ne = H !== ge, Ne ? H != null ? z(_) : m.add(_) : H !== void 0 && m.has(_) ? z(_) : w.protectedKeys[_] = !0;
      }
      w.prevProp = M, w.prevResolvedValues = j, w.isActive && (p = { ...p, ...j }), (i || r) && e.blockInitialAnimation && (S = !1);
      const ee = N && P;
      S && (!ee || T) && h.push(...V.map((_) => {
        const H = { type: v };
        if (typeof _ == "string" && (i || r) && !ee && e.manuallyAnimateOnMount && e.parent) {
          const { parent: ge } = e, Ne = fn(ge, _);
          if (ge.enteringChildren && Ne) {
            const { delayChildren: $e } = Ne.transition || {};
            H.delay = kf(ge.enteringChildren, e, $e);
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
        const v = fn(e, Array.isArray(u.initial) ? u.initial[0] : u.initial);
        v && v.transition && (b.transition = v.transition);
      }
      m.forEach((v) => {
        const w = e.getBaseTarget(v), M = e.getValue(v);
        M && (M.liveStyle = !0), b[v] = w ?? null;
      }), h.push({ animation: b });
    }
    let x = !!h.length;
    return i && (u.initial === !1 || u.initial === u.animate) && !e.manuallyAnimateOnMount && (x = !1), i = !1, r = !1, x ? t(h) : Promise.resolve();
  }
  function l(c, u) {
    if (n[c].isActive === u)
      return Promise.resolve();
    e.variantChildren?.forEach((h) => h.animationState?.setActive(c, u)), n[c].isActive = u;
    const d = a(c);
    for (const h in n)
      n[h].protectedKeys = {};
    return d;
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
function by(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Jf(t, e) : !1;
}
function Zt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function uc() {
  return {
    animate: Zt(!0),
    whileInView: Zt(),
    whileHover: Zt(),
    whileTap: Zt(),
    whileDrag: Zt(),
    whileFocus: Zt(),
    exit: Zt()
  };
}
function As(e, t) {
  e.min = t.min, e.max = t.max;
}
function at(e, t) {
  As(e.x, t.x), As(e.y, t.y);
}
function dc(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const eh = 1e-4, wy = 1 - eh, vy = 1 + eh, th = 0.01, ky = 0 - th, My = 0 + th;
function We(e) {
  return e.max - e.min;
}
function Ty(e, t, n) {
  return Math.abs(e - t) <= n;
}
function fc(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = re(t.min, t.max, e.origin), e.scale = We(n) / We(t), e.translate = re(n.min, n.max, e.origin) - e.originPoint, (e.scale >= wy && e.scale <= vy || isNaN(e.scale)) && (e.scale = 1), (e.translate >= ky && e.translate <= My || isNaN(e.translate)) && (e.translate = 0);
}
function yi(e, t, n, i) {
  fc(e.x, t.x, n.x, i ? i.originX : void 0), fc(e.y, t.y, n.y, i ? i.originY : void 0);
}
function hc(e, t, n, i = 0) {
  const r = i ? re(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + We(t);
}
function Sy(e, t, n, i) {
  hc(e.x, t.x, n.x, i?.x), hc(e.y, t.y, n.y, i?.y);
}
function pc(e, t, n, i = 0) {
  const r = i ? re(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + We(t);
}
function zr(e, t, n, i) {
  pc(e.x, t.x, n.x, i?.x), pc(e.y, t.y, n.y, i?.y);
}
function mc(e, t, n, i, r) {
  return e -= t, e = Ir(e, 1 / n, i), r !== void 0 && (e = Ir(e, 1 / r, i)), e;
}
function Ay(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (xt.test(t) && (t = parseFloat(t), t = re(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = re(s.min, s.max, i);
  e === s && (a -= t), e.min = mc(e.min, t, n, a, r), e.max = mc(e.max, t, n, a, r);
}
function gc(e, t, [n, i, r], s, o) {
  Ay(e, t[n], t[i], t[r], t.scale, s, o);
}
const Cy = ["x", "scaleX", "originX"], Ny = ["y", "scaleY", "originY"];
function yc(e, t, n, i) {
  gc(e.x, t, Cy, n ? n.x : void 0, i ? i.x : void 0), gc(e.y, t, Ny, n ? n.y : void 0, i ? i.y : void 0);
}
function xc(e) {
  return e.translate === 0 && e.scale === 1;
}
function nh(e) {
  return xc(e.x) && xc(e.y);
}
function bc(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Py(e, t) {
  return bc(e.x, t.x) && bc(e.y, t.y);
}
function wc(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function ih(e, t) {
  return wc(e.x, t.x) && wc(e.y, t.y);
}
function vc(e) {
  return We(e.x) / We(e.y);
}
function kc(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function gt(e) {
  return [e("x"), e("y")];
}
function Ey(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: h, rotateY: m, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), h && (i += `rotateX(${h}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Dy = Ma.length, Mc = (e) => typeof e == "string" ? parseFloat(e) : e, Tc = (e) => typeof e == "number" || B.test(e);
function Ly(e, t, n, i, r, s) {
  r ? (e.opacity = re(0, n.opacity ?? 1, Ry(i)), e.opacityExit = re(t.opacity ?? 1, 0, Vy(i))) : s && (e.opacity = re(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < Dy; o++) {
    const a = Ma[o];
    let l = Sc(t, a), c = Sc(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Tc(l) === Tc(c) ? (e[a] = Math.max(re(Mc(l), Mc(c), i), 0), (xt.test(c) || xt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = re(t.rotate || 0, n.rotate || 0, i));
}
function Sc(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Ry = /* @__PURE__ */ rh(0, 0.5, zd), Vy = /* @__PURE__ */ rh(0.5, 0.95, ft);
function rh(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Gn(e, t, i));
}
function oh(e, t, n) {
  const i = Se(e) ? e : Nt(e);
  return i.start(eo("", i, t, n)), i.animation;
}
function Ni(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Iy = (e, t) => e.depth - t.depth;
class Fy {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    ta(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    mn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Iy), this.isDirty = !1, this.children.forEach(t);
  }
}
function Oy(e, t) {
  const n = Be.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (Ct(i), e(s - t));
  };
  return ie.setup(i, !0), () => Ct(i);
}
function vr(e) {
  return Se(e) ? e.get() : e;
}
class By {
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
      (!r || r.isConnected === !1) && !i.snapshot && (mn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (mn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const kr = {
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
}, Co = ["", "X", "Y", "Z"], zy = 1e3;
let $y = 0;
function No(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function sh(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Af(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ie, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && sh(i);
}
function ah({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = $y++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(_y), this.nodes.forEach(Yy), this.nodes.forEach(Xy), this.nodes.forEach(Uy);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Fy());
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
      this.isSVG = Qn(o) && !iy(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ie.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const m = window.innerWidth;
          m !== d && (d = m, this.root.updateBlockedByResize = !0, u && u(), u = Oy(h, 250), kr.hasAnimatedSinceResize && (kr.hasAnimatedSinceResize = !1, this.nodes.forEach(Nc)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || tx, { onLayoutAnimationStart: g, onLayoutAnimationComplete: x } = c.getProps(), b = !this.targetLayout || !ih(this.targetLayout, m), v = !d && h;
        if (this.options.layoutRoot || this.resumeFrom || v || d && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const w = {
            ...wa(p, "layout"),
            onPlay: g,
            onComplete: x
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (w.delay = 0, w.type = !1), this.startAnimation(w), this.setAnimationOrigin(u, v, w.path);
        } else
          d || Nc(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Ct(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Qy), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && sh(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Gy), this.nodes.forEach(Ac);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Cc);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(qy), this.nodes.forEach(Ky), this.nodes.forEach(jy), this.nodes.forEach(Wy)) : this.nodes.forEach(Cc), this.clearAllSnapshots();
      const a = Be.now();
      ke.delta = mt(0, 1e3 / 60, a - ke.timestamp), ke.timestamp = a, ke.isProcessing = !0, xo.update.process(ke), xo.preRender.process(ke), xo.render.process(ke), ke.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Da.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Hy), this.sharedNodes.forEach(Zy);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !nh(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || nn(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), nx(l), {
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
      if (!(this.scroll?.wasRoot || this.path.some(ix))) {
        const { scroll: c } = this.root;
        c && (yt(a.x, c.offset.x), yt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = ve();
      if (at(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && at(a, o), yt(a.x, u.offset.x), yt(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || ve();
      at(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (yt(c.x, -d.scroll.offset.x), yt(c.y, -d.scroll.offset.y)), nn(d.latestValues) && gr(c, d.latestValues, d.layout?.layoutBox);
      }
      return nn(this.latestValues) && gr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = ve();
      at(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!nn(c.latestValues))
          continue;
        let u;
        c.instance && (Ms(c.latestValues) && c.updateSnapshot(), u = ve(), at(u, c.measurePageBox())), yc(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return nn(this.latestValues) && yc(a, this.latestValues), a;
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
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ve(), this.targetWithTransforms = ve()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Sy(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : at(this.target, this.layout.layoutBox), Of(this.target, this.targetDelta)) : at(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Ms(this.parent.latestValues) || Ff(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ve(), this.relativeTargetOrigin = ve(), zr(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), at(this.relativeTarget, this.relativeTargetOrigin);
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
      at(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, h = this.treeScale.y;
      R1(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = ve());
      const { target: m } = o;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (dc(this.prevProjectionDelta.x, this.projectionDelta.x), dc(this.prevProjectionDelta.y, this.projectionDelta.y)), yi(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== h || !kc(this.projectionDelta.x, this.prevProjectionDelta.x) || !kc(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      this.prevProjectionDelta = Bn(), this.projectionDelta = Bn(), this.projectionDeltaWithTransform = Bn();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, h = Bn();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const m = ve(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, x = p !== g, b = this.getStack(), v = !b || b.members.length <= 1, w = !!(x && !v && this.options.crossfade === !0 && !this.path.some(ex));
      this.animationProgress = 0;
      let M;
      const A = l?.interpolateProjection(o);
      this.mixTargetDelta = (E) => {
        const N = E / 1e3, P = A?.(N);
        P ? (h.x.translate = P.x, h.x.scale = re(o.x.scale, 1, N), h.x.origin = o.x.origin, h.x.originPoint = o.x.originPoint, h.y.translate = P.y, h.y.scale = re(o.y.scale, 1, N), h.y.origin = o.y.origin, h.y.originPoint = o.y.originPoint) : (Pc(h.x, o.x, N), Pc(h.y, o.y, N)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (zr(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Jy(this.relativeTarget, this.relativeTargetOrigin, m, N), M && Py(this.relativeTarget, M) && (this.isProjectionDirty = !1), M || (M = ve()), at(M, this.relativeTarget)), x && (this.animationValues = d, Ly(d, u, this.latestValues, N, w, v)), P && P.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = P.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = N;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Ct(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ie.update(() => {
        kr.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Nt(0)), this.motionValue.jump(0, !1), this.currentAnimation = oh(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), o0(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(zy), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: u } = o;
      if (!(!a || !u || !l)) {
        if (this !== o && this.layout && l && lh(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || ve();
          const d = We(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const h = We(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + h;
        }
        at(a, u), gr(a, c), yi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new By()), this.sharedNodes.get(o).add(a);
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
      l.z && No("z", o, c, this.animationValues);
      for (let u = 0; u < Co.length; u++)
        No(`rotate${Co[u]}`, o, c, this.animationValues), No(`skew${Co[u]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = vr(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = vr(a?.pointerEvents) || ""), this.hasProjected && !nn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = Ey(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: h, y: m } = this.projectionDelta;
      o.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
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
      this.options.layoutId && (o.pointerEvents = c === this ? vr(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(Ac), this.root.sharedNodes.clear();
    }
  };
}
function jy(e) {
  e.updateLayout();
}
function Wy(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      gt((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], h = We(d);
        d.min = n[u].min, d.max = d.min + h;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      As(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else lh(r, t.layoutBox, n) && gt((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], h = We(n[u]);
      d.max = d.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + h);
    });
    const o = Bn();
    yi(o, n, t.layoutBox);
    const a = Bn();
    s ? yi(a, e.applyTransform(i, !0), t.measuredBox) : yi(a, n, t.layoutBox);
    const l = !nh(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: h } = u;
        if (d && h) {
          const m = e.options.layoutAnchor || void 0, p = ve();
          zr(p, t.layoutBox, d.layoutBox, m);
          const g = ve();
          zr(g, n, h.layoutBox, m), ih(p, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = u);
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
function _y(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Uy(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Hy(e) {
  e.clearSnapshot();
}
function Ac(e) {
  e.clearMeasurements();
}
function Gy(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Cc(e) {
  e.isLayoutDirty = !1;
}
function qy(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Ky(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Nc(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Yy(e) {
  e.resolveTargetDelta();
}
function Xy(e) {
  e.calcProjection();
}
function Qy(e) {
  e.resetSkewAndRotation();
}
function Zy(e) {
  e.removeLeadSnapshot();
}
function Pc(e, t, n) {
  e.translate = re(t.translate, 0, n), e.scale = re(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Ec(e, t, n, i) {
  e.min = re(t.min, n.min, i), e.max = re(t.max, n.max, i);
}
function Jy(e, t, n, i) {
  Ec(e.x, t.x, n.x, i), Ec(e.y, t.y, n.y, i);
}
function ex(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const tx = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Dc = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Lc = Dc("applewebkit/") && !Dc("chrome/") ? Math.round : ft;
function Rc(e) {
  e.min = Lc(e.min), e.max = Lc(e.max);
}
function nx(e) {
  Rc(e.x), Rc(e.y);
}
function lh(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Ty(vc(t), vc(n), 0.2);
}
function ix(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const rx = ah({
  attachResizeListener: (e, t) => Ni(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Po = {
  current: void 0
}, ch = ah({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Po.current) {
      const e = new rx({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Po.current = e;
    }
    return Po.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), io = yn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Vc(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function ox(...e) {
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
function sx(...e) {
  return Xr.useCallback(ox(...e), e);
}
class ax extends Xr.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Wn(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Wn(i) && i.offsetWidth || 0, s = Wn(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function lx({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = rt(), a = I(null), l = I({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Te(io), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = sx(a, u);
  return Hs(() => {
    const { width: h, height: m, top: p, left: g, right: x, bottom: b, direction: v } = l.current;
    if (t || s === !1 || !a.current || !h || !m)
      return;
    const w = v === "rtl", M = n === "left" ? w ? `right: ${x}` : `left: ${g}` : w ? `left: ${g}` : `right: ${x}`, A = i === "bottom" ? `bottom: ${b}` : `top: ${p}`;
    a.current.dataset.motionPopId = o;
    const E = document.createElement("style");
    c && (E.nonce = c);
    const N = r ?? document.head;
    return N.appendChild(E), E.sheet && E.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${M}px !important;
            ${A}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), N.contains(E) && N.removeChild(E);
    };
  }, [t]), f(ax, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : Xr.cloneElement(e, { ref: d }) });
}
const cx = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = Fi(ux), d = rt(), h = I(n), m = I(i);
  Mi(() => {
    h.current = n, m.current = i;
  });
  let p = !0, g = ht(() => (p = !1, {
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
      u.delete(x), !h.current && !u.size && m.current?.();
    })
  }), [n, u, i]);
  return s && p && (g = { ...g }), ht(() => {
    u.forEach((x, b) => u.set(b, !1));
  }, [n]), Xr.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = f(lx, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), f(Oi.Provider, { value: g, children: e });
};
function ux() {
  return /* @__PURE__ */ new Map();
}
function Fa(e = !0) {
  const t = Te(Oi);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = rt();
  O(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = be(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function dx() {
  return fx(Te(Oi));
}
function fx(e) {
  return e === null ? !0 : e.isPresent;
}
const nr = (e) => e.key || "";
function Ic(e) {
  const t = [];
  return fm.forEach(e, (n) => {
    hm(n) && t.push(n);
  }), t;
}
const _e = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = Fa(o), h = ht(() => Ic(e), [e]), m = o && !u ? [] : h.map(nr), p = I(!0), g = I(h), x = Fi(() => /* @__PURE__ */ new Map()), b = I(/* @__PURE__ */ new Set()), [v, w] = F(h), [M, A] = F(h);
  Mi(() => {
    o && !u && !M.length && d?.();
  }, [u, o, M.length, d]), Mi(() => {
    p.current = !1, g.current = h;
    for (let P = 0; P < M.length; P++) {
      const S = nr(M[P]);
      m.includes(S) ? (x.delete(S), b.current.delete(S)) : x.get(S) !== !0 && x.set(S, !1);
    }
  }, [M, m.length, m.join("-")]);
  const E = [];
  if (h !== v) {
    let P = [...h], S = 0;
    for (const T of M) {
      const V = m.indexOf(nr(T));
      V === -1 ? (P.splice(S++, 0, T), E.push(T)) : S = V + E.length + 1;
    }
    return s === "wait" && E.length && (P = E), A(Ic(P)), w(h), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && M.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: N } = Te(ea);
  return f(K, { children: M.map((P) => {
    const S = nr(P), T = o && !u ? !1 : h === M || m.includes(S), V = () => {
      if (b.current.has(S))
        return;
      if (x.has(S))
        b.current.add(S), x.set(S, !0);
      else
        return;
      let j = !0;
      x.forEach((U) => {
        U || (j = !1);
      }), j && (N?.(), A(g.current), o && d?.(), i && i());
    };
    return f(cx, { isPresent: T, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: T ? void 0 : V, anchorX: a, anchorY: l, children: P }, S);
  }) });
}, uh = yn({ strict: !1 }), Fc = {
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
function hx() {
  if (Oc)
    return;
  const e = {};
  for (const t in Fc)
    e[t] = {
      isEnabled: (n) => Fc[t].some((i) => !!n[i])
    };
  Hf(e), Oc = !0;
}
function dh() {
  return hx(), ay();
}
function px(e) {
  const t = dh();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Hf(t);
}
const ro = /* @__PURE__ */ yn({});
function mx(e, t) {
  if (no(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Ci(n) ? n : void 0,
      animate: Ci(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function gx(e) {
  const { initial: t, animate: n } = mx(e, Te(ro));
  return ht(() => ({ initial: t, animate: n }), [Bc(t), Bc(n)]);
}
function Bc(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Oa = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function fh(e, t, n) {
  for (const i in t)
    !Se(t[i]) && !Kf(i, n) && (e[i] = t[i]);
}
function yx({ transformTemplate: e }, t) {
  return ht(() => {
    const n = Oa();
    return Na(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function xx(e, t) {
  const n = e.style || {}, i = {};
  return fh(i, n, e), Object.assign(i, yx(e, t)), i;
}
function bx(e, t) {
  const n = {}, i = xx(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const hh = () => ({
  ...Oa(),
  attrs: {}
});
function wx(e, t, n, i) {
  const r = ht(() => {
    const s = hh();
    return Rf(s, t, Xf(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    fh(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const vx = /* @__PURE__ */ new Set([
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
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || vx.has(e);
}
function kx(e, t) {
  return e.startsWith("on") ? !$r(e) : t?.(e) ?? !$r(e);
}
function Mx(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Se(e[s]) || (kx(s, i) || n === !0 && $r(s) || !t && !$r(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const Tx = [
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
function Ba(e) {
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
      !!(Tx.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Sx(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? Ba(e) ? wx : bx)(t, i, r, e), u = Mx(t, typeof e == "string", s, a), d = e !== Gs ? { ...u, ...c, ref: n } : {}, { children: h } = t, m = ht(() => Se(h) ? h.get() : h, [h]);
  return pm(e, {
    ...d,
    children: m
  });
}
function Ax({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Cx(n, i, r, e),
    renderState: t()
  };
}
function Cx(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const h in s)
    r[h] = vr(s[h]);
  let { initial: o, animate: a } = e;
  const l = no(e), c = _f(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !to(d)) {
    const h = Array.isArray(d) ? d : [d];
    for (let m = 0; m < h.length; m++) {
      const p = va(e, h[m]);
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
const ph = (e) => (t, n) => {
  const i = Te(ro), r = Te(Oi), s = () => Ax(e, t, i, r);
  return n ? s() : Fi(s);
}, Nx = /* @__PURE__ */ ph({
  scrapeMotionValuesFromProps: Ia,
  createRenderState: Oa
}), Px = /* @__PURE__ */ ph({
  scrapeMotionValuesFromProps: Qf,
  createRenderState: hh
}), Ex = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Dx(e, t, n) {
  const i = I(n);
  Hs(() => {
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
const mh = yn({});
function En(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function Lx(e, t, n, i, r, s) {
  const { visualElement: o } = Te(ro), a = Te(uh), l = Te(Oi), c = Te(io), u = c.reducedMotion, d = c.skipAnimations, h = I(null), m = I(!1);
  i = i || a.renderer, !h.current && i && (h.current = i(e, {
    visualState: t,
    parent: o,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: u,
    skipAnimations: d,
    isSVG: s
  }), m.current && h.current && (h.current.manuallyAnimateOnMount = !0));
  const p = h.current, g = Te(mh);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && Rx(h.current, n, r, g);
  const x = I(!1);
  Hs(() => {
    p && x.current && p.update(n, l);
  });
  const b = n[Sf], v = I(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return Mi(() => {
    m.current = !0, p && (x.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), v.current && p.animationState && p.animationState.animateChanges());
  }), O(() => {
    p && (!v.current && p.animationState && p.animationState.animateChanges(), v.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), v.current = !1), p.enteringChildren = void 0);
  }), p;
}
function Rx(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : gh(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && En(a),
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
function gh(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : gh(e.parent);
}
function Eo(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && px(i);
  const s = n ? n === "svg" : Ba(e), o = s ? Px : Nx;
  function a(c, u) {
    let d;
    const h = {
      ...Te(io),
      ...c,
      layoutId: Vx(c)
    }, { isStatic: m, isValidProp: p } = h, g = gx(c), x = o(c, m);
    if (!m && typeof window < "u") {
      Ix(h, i);
      const b = Fx(h);
      d = b.MeasureLayout, g.visualElement = Lx(e, x, h, r, b.ProjectionNode, s);
    }
    return k(ro.Provider, { value: g, children: [d && g.visualElement ? f(d, { visualElement: g.visualElement, ...h }) : null, Sx(e, c, Dx(x, g.visualElement, u), x, m, t, s, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = qs(a);
  return l[Ex] = e, l;
}
function Vx({ layoutId: e }) {
  const t = Te(ea).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Ix(e, t) {
  const n = Te(uh).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? wn(!1, i, "lazy-strict-mode") : tt(!1, i, "lazy-strict-mode");
  }
}
function Fx(e) {
  const t = dh(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function Ox(e, t) {
  if (typeof Proxy > "u")
    return Eo;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => Eo(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && Zr(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, Eo(o, void 0, e, t)), n.get(o))
  });
}
const Bx = (e, t) => t.isSVG ?? Ba(e) ? new hy(t) : new dy(t, {
  allowProjection: e !== Gs
});
class zx extends Gt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = xy(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    to(t) && (this.unmountControls = t.subscribe(this.node));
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
let $x = 0;
class jx extends Gt {
  constructor() {
    super(...arguments), this.id = $x++, this.isExitComplete = !1;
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
          const a = fn(this.node, s, o);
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
const Wx = {
  animation: {
    Feature: zx
  },
  exit: {
    Feature: jx
  }
};
function Wi(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const _x = (e) => (t) => La(t) && e(t, Wi(t));
function xi(e, t, n, i) {
  return Ni(e, t, _x(n), i);
}
const yh = ({ current: e }) => e ? e.ownerDocument.defaultView : null, zc = (e, t) => Math.abs(e - t);
function Ux(e, t) {
  const n = zc(e.x, t.x), i = zc(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const $c = /* @__PURE__ */ new Set(["auto", "scroll"]);
class xh {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = ir(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = Do(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, x = Ux(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !x)
        return;
      const { point: b } = p, { timestamp: v } = ke;
      this.history.push({ ...b, timestamp: v });
      const { onStart: w, onMove: M } = this.handlers;
      g || (w && w(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), M && M(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = ir(g, this.transformPagePoint), ie.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: x, onSessionEnd: b, resumeAnimation: v } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && v && v(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const w = Do(p.type === "pointercancel" ? this.lastMoveEventInfo : ir(g, this.transformPagePoint), this.history);
      this.startEvent && x && x(p, w), b && b(p, w);
    }, !La(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = Wi(t), c = ir(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = ke;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: h } = n;
    h && h(t, Do(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = Bi(xi(this.contextWindow, "pointermove", this.handlePointerMove, m), xi(this.contextWindow, "pointerup", this.handlePointerUp, m), xi(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      ($c.has(i.overflowX) || $c.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Ct(this.updatePoint);
  }
}
function ir(e, t) {
  return t ? { point: t(e.point) } : e;
}
function jc(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Do({ point: e }, t) {
  return {
    point: e,
    delta: jc(e, bh(t)),
    offset: jc(e, Hx(t)),
    velocity: Gx(t, 0.1)
  };
}
function Hx(e) {
  return e[0];
}
function bh(e) {
  return e[e.length - 1];
}
function Gx(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = bh(e);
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
function qx(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? re(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? re(n, e, i.max) : Math.min(e, n)), e;
}
function Wc(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Kx(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Wc(e.x, n, r),
    y: Wc(e.y, t, i)
  };
}
function _c(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Yx(e, t) {
  return {
    x: _c(e.x, t.x),
    y: _c(e.y, t.y)
  };
}
function Xx(e, t) {
  let n = 0.5;
  const i = We(e), r = We(t);
  return r > i ? n = /* @__PURE__ */ Gn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Gn(e.min, e.max - r, t.min)), mt(0, 1, n);
}
function Qx(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Cs = 0.35;
function Zx(e = Cs) {
  return e === !1 ? e = 0 : e === !0 && (e = Cs), {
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
const Jx = /* @__PURE__ */ new WeakMap();
class eb {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ve(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (d) => {
      n && this.snapToCursor(Wi(d).point), this.stopAnimation();
    }, o = (d, h) => {
      const { drag: m, dragPropagation: p, onDragStart: g } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = $1(m), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), gt((b) => {
        let v = this.getAxisMotionValue(b).get() || 0;
        if (xt.test(v)) {
          const { projection: w } = this.visualElement;
          if (w && w.layout) {
            const M = w.layout.layoutBox[b];
            M && (v = We(M) * (parseFloat(v) / 100));
          }
        }
        this.originPoint[b] = v;
      }), g && ie.update(() => g(d, h), !1, !0), vs(this.visualElement, "transform");
      const { animationState: x } = this.visualElement;
      x && x.setActive("whileDrag", !0);
    }, a = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: g, onDrag: x } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: b } = h;
      if (p && this.currentDirection === null) {
        this.currentDirection = nb(b), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, b), this.updateAxis("y", h.point, b), this.visualElement.render(), x && ie.update(() => x(d, h), !1, !0);
    }, l = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h, this.stop(d, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new xh(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: yh(this.visualElement),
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
    if (!i || !rr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = qx(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && En(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Kx(i.layoutBox, t) : this.constraints = !1, this.elastic = Zx(n), r !== this.constraints && !En(t) && i && this.constraints && !this.hasMutatedConstraints && gt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = Qx(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !En(t))
      return !1;
    const i = t.current;
    tt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = V1(i, r.root, this.visualElement.getTransformPagePoint());
    let o = Yx(r.layout.layoutBox, s);
    if (n) {
      const a = n(D1(o));
      this.hasMutatedConstraints = !!a, a && (o = If(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = gt((u) => {
      if (!rr(u, n, this.currentDirection))
        return;
      let d = l && l[u] || {};
      (o === !0 || o === u) && (d = { min: 0, max: 0 });
      const h = r ? 200 : 1e6, m = r ? 40 : 1e7, p = {
        type: "inertia",
        velocity: i ? t[u] : 0,
        bounceStiffness: h,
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
    return vs(this.visualElement, t), i.start(eo(t, i, 0, n, this.visualElement, !1));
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
      if (!rr(n, i, this.currentDirection))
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
    if (!En(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    gt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = Xx({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), gt((o) => {
      if (!rr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(re(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Jx.set(this.visualElement, this);
    const t = this.visualElement.current, n = xi(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), h = c.target, m = h !== t && G1(h);
      u && d && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      En(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = tb(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ie.read(r);
    const a = Ni(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (gt((d) => {
        const h = this.getAxisMotionValue(d);
        h && (this.originPoint[d] += c[d].translate, h.set(h.get() + c[d].translate));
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
function tb(e, t, n) {
  const i = oc(e, Gc(n)), r = oc(t, Gc(n));
  return () => {
    i(), r();
  };
}
function rr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function nb(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class ib extends Gt {
  constructor(t) {
    super(t), this.removeGroupControls = ft, this.removeListeners = ft, this.controls = new eb(t);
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
const Lo = (e) => (t, n) => {
  e && ie.update(() => e(t, n), !1, !0);
};
class rb extends Gt {
  constructor() {
    super(...arguments), this.removePointerDownListener = ft;
  }
  onPointerDown(t) {
    this.session = new xh(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: yh(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Lo(t),
      onStart: Lo(n),
      onMove: Lo(i),
      onEnd: (s, o) => {
        delete this.session, r && ie.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = xi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Ro = !1;
class ob extends mm {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), Ro && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), kr.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), Ro = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || ie.postRender(() => {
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
    Ro = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function wh(e) {
  const [t, n] = Fa(), i = Te(ea);
  return f(ob, { ...e, layoutGroup: i, switchLayoutGroup: Te(mh), isPresent: t, safeToRemove: n });
}
const sb = {
  pan: {
    Feature: rb
  },
  drag: {
    Feature: ib,
    ProjectionNode: ch,
    MeasureLayout: wh
  }
};
function qc(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ie.postRender(() => s(t, Wi(t)));
}
class ab extends Gt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = W1(t, (n, i) => (qc(this.node, i, "Start"), (r) => qc(this.node, r, "End"))));
  }
  unmount() {
  }
}
class lb extends Gt {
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
    this.unmount = Bi(Ni(this.node.current, "focus", () => this.onFocus()), Ni(this.node.current, "blur", () => this.onBlur()));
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
  s && ie.postRender(() => s(t, Wi(t)));
}
class cb extends Gt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = K1(t, (r, s) => (Kc(this.node, s, "Start"), (o, { success: a }) => Kc(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Ns = /* @__PURE__ */ new WeakMap(), Vo = /* @__PURE__ */ new WeakMap(), ub = (e) => {
  const t = Ns.get(e.target);
  t && t(e);
}, db = (e) => {
  e.forEach(ub);
};
function fb({ root: e, ...t }) {
  const n = e || document;
  Vo.has(n) || Vo.set(n, {});
  const i = Vo.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(db, { root: e, ...t })), i[r];
}
function hb(e, t, n) {
  const i = fb(t);
  return Ns.set(e, n), i.observe(e), () => {
    Ns.delete(e), i.unobserve(e);
  };
}
const pb = {
  some: 0,
  all: 1
};
class mb extends Gt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : pb[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), h = c ? u : d;
      h && h(l);
    };
    this.stopObserver = hb(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(gb(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function gb({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const yb = {
  inView: {
    Feature: mb
  },
  tap: {
    Feature: cb
  },
  focus: {
    Feature: lb
  },
  hover: {
    Feature: ab
  }
}, xb = {
  layout: {
    ProjectionNode: ch,
    MeasureLayout: wh
  }
}, bb = {
  ...Wx,
  ...yb,
  ...sb,
  ...xb
}, wb = /* @__PURE__ */ Ox(bb, Bx);
function jr(e) {
  const t = Fi(() => Nt(e)), { isStatic: n } = Te(io);
  if (n) {
    const [, i] = F(e);
    O(() => t.on("change", i), []);
  }
  return t;
}
function vh(e, t) {
  const n = jr(t()), i = () => n.set(t());
  return i(), Mi(() => {
    const r = () => ie.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), Ct(i);
    };
  }), n;
}
function vb(e) {
  mi.current = [], e();
  const t = vh(mi.current, e);
  return mi.current = void 0, t;
}
function Mr(e, t, n, i) {
  if (typeof e == "function")
    return vb(e);
  const s = typeof t == "function" ? t : ry(t, n, i), o = Array.isArray(e) ? Yc(e, s) : Yc([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function Yc(e, t) {
  const n = Fi(() => []);
  return vh(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function me() {
  !Va.current && Uf();
  const [e] = F(Or.current);
  return process.env.NODE_ENV !== "production" && Zr(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function za(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function kh(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && za(t) ? Sa(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function kb(e, t, n) {
  return e * (t + 1) + n * t;
}
function Xc(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function Mb(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (mn(e, r), i--);
  }
}
function Tb(e, t, n, i, r, s) {
  Mb(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: re(r, s, i[o]),
      easing: /* @__PURE__ */ _d(n, o)
    });
}
function Sb(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Ab(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Cb = "easeInOut", Io = 20;
function Nb(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, h = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, d);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, Xc(d, p.at, u, c));
      continue;
    }
    let [g, x, b = {}] = p;
    b.at !== void 0 && (d = Xc(d, b.at, u, c));
    let v = 0;
    const w = (M, A, E, N = 0, P = 0) => {
      const S = Pb(M), { delay: T = 0, times: V = lf(S), type: j = t.type || "keyframes", repeat: U, repeatType: ae, repeatDelay: z = 0, ...ee } = A;
      let { ease: Y = t.ease || "easeOut", duration: _ } = A;
      const H = typeof T == "function" ? T(N, P) : T, ge = S.length, Ne = ba(j) ? j : r?.[j || "keyframes"];
      if (ge <= 2 && Ne) {
        let ot = 100;
        if (ge === 2 && Lb(S)) {
          const Vt = S[1] - S[0];
          ot = Math.abs(Vt);
        }
        const Rt = {
          ...t,
          ...ee
        };
        _ !== void 0 && (Rt.duration = /* @__PURE__ */ Xe(_));
        const vn = nf(Rt, ot, Ne);
        Y = vn.ease, _ = vn.duration;
      }
      _ ?? (_ = s);
      const $e = d + H;
      V.length === 1 && V[0] === 0 && (V[1] = 1);
      const Lt = V.length - S.length;
      if (Lt > 0 && af(V, Lt), S.length === 1 && S.unshift(null), U && wn(U < Io, `Sequence segments can't repeat ${U} times — ignoring repeat option. Use a value below ${Io} or apply repeat at the sequence level instead.`), U && U < Io) {
        const ot = _ > 0 ? z / _ : 0;
        _ = kb(_, U, z);
        const Rt = [...S], vn = [...V];
        Y = Array.isArray(Y) ? [...Y] : [Y];
        const Vt = [...Y], kn = ae === "reverse" || ae === "mirror";
        let Mn = Rt, ni = Vt;
        kn && (Mn = [...Rt].reverse(), ae === "reverse" && (ni = [...Vt].reverse().map((st) => typeof st == "function" ? /* @__PURE__ */ oa(st) : st)));
        for (let st = 0; st < U; st++) {
          const ii = kn && st % 2 === 0, qi = ii ? Mn : Rt, Ki = ii ? ni : Vt, Yi = (st + 1) * (1 + ot);
          ot > 0 && (S.push(S[S.length - 1]), V.push(Yi), Y.push("linear")), S.push(...qi);
          for (let qt = 0; qt < qi.length; qt++)
            V.push(vn[qt] + Yi), Y.push(qt === 0 ? "linear" : /* @__PURE__ */ _d(Ki, qt - 1));
        }
        Sb(V, U, ot);
      }
      const ti = $e + _;
      Tb(E, S, Y, V, $e, ti), v = Math.max(H + _, v), h = Math.max(ti, h);
    };
    if (Se(g)) {
      const M = Qc(g, a);
      w(x, b, Zc("default", M));
    } else {
      const M = kh(g, x, i, l), A = M.length;
      for (let E = 0; E < A; E++) {
        x = x, b = b;
        const N = M[E], P = Qc(N, a);
        for (const S in x)
          w(x[S], Eb(b, S), Zc(S, P), E, A);
      }
    }
    u = d, d += v;
  }
  return a.forEach((m, p) => {
    for (const g in m) {
      const x = m[g];
      x.sort(Ab);
      const b = [], v = [], w = [];
      for (let N = 0; N < x.length; N++) {
        const { at: P, value: S, easing: T } = x[N];
        b.push(S), v.push(/* @__PURE__ */ Gn(0, h, P)), w.push(T || "easeOut");
      }
      v[0] !== 0 && (v.unshift(0), b.unshift(b[0]), w.unshift(Cb)), v[v.length - 1] !== 1 && (v.push(1), b.push(null)), o.has(p) || o.set(p, {
        keyframes: {},
        transition: {}
      });
      const M = o.get(p);
      M.keyframes[g] = b;
      const { type: A, ...E } = t;
      M.transition[g] = {
        ...E,
        duration: h,
        ease: w,
        times: v,
        ...n
      };
    }
  }), o;
}
function Qc(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Zc(e, t) {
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
const Db = (e) => typeof e == "number", Lb = (e) => e.every(Db);
function Rb(e, t) {
  return Se(e) || typeof e == "number" || typeof e == "string" && !za(t);
}
function Mh(e, t, n, i) {
  const r = [];
  if (Rb(e, t))
    r.push(oh(e, za(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = kh(e, t, i), o = s.length;
    tt(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...B1(l, t, c, Wf.get(l))) : r.push(...Df(f1(l) ?? z1, l, t, c));
    }
  }
  return r;
}
function Vb(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Nt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return Nb(r, t, n, { spring: Ai }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Mh(l, o, a));
  }), i;
}
function Ib(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function Fb(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), Ib(s)) {
      const { onComplete: h, ...m } = o || {};
      typeof h == "function" && (c = h), l = Vb(s, { ...u, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = Mh(s, o, { ...u, ...m }, t);
    }
    const d = new B0(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      mn(t.animations, d);
    })), d;
  }
  return r;
}
const _n = Object.assign(Fb(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: d1,
  removeEffect: Pf
}), G = wb;
function $a(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function c6(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Th(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Zn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Th(t);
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
function ja(e, t = !1) {
  if (e < 0) return `-${ja(-e, t)}`;
  const n = e / 25.4, i = [16, 64].find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < 1.6 ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function Ah(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => ja(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function u6(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Ze(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const Ob = typeof window > "u" ? O : qe, Bb = se.out;
function Wa(e) {
  const t = I(null), [n, i] = F(0), [r, s] = F(!1), [o, a] = F(e), l = I(e);
  l.current !== e && (l.current = e, o && a(!1)), Ob(() => {
    const u = t.current;
    if (!u) return;
    const d = () => {
      const m = u.getBoundingClientRect().height;
      i((p) => Math.abs(p - m) < 0.5 ? p : m);
    };
    if (d(), s(!0), typeof ResizeObserver > "u") return;
    const h = new ResizeObserver(d);
    return h.observe(u), () => h.disconnect();
  }, []);
  const c = me();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Q.settle, ease: Bb },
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
function Wr(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function $b({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  O(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ f("span", { "aria-hidden": "true", className: t, children: Zn(r) });
}
function Ch({ open: e }) {
  const t = me() === !0;
  return /* @__PURE__ */ f(
    G.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: se.out },
      children: /* @__PURE__ */ f(J, { name: "chevron-down" })
    }
  );
}
function Nh({ open: e, id: t, className: n, children: i }) {
  const r = Wa(e);
  return /* @__PURE__ */ f(G.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ f("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function jb(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Wr(e, Date.now()))} seconds`;
  const n = Wr(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Ph({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  O(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = rt(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: q("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ f(J, { name: zb[e.status] }) }),
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: q("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ f($b, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Zn(Wr(e, Date.now())) }),
          c ? /* @__PURE__ */ f(Ch, { open: n }) : null,
          /* @__PURE__ */ f("span", { className: "sr-only", children: jb(e) })
        ]
      }
    ),
    /* @__PURE__ */ k(Nh, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ f("span", { className: "text-label text-muted", children: "Input" }),
        /* @__PURE__ */ f("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ f("span", { className: "text-label text-muted", children: "Output" }),
        /* @__PURE__ */ f("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function Wb(e) {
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
function _b({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = rt();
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
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ f(J, { name: "dots" }) }),
          /* @__PURE__ */ k("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ k("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ f("span", { "aria-hidden": "true", children: "· " }),
            Zn(s)
          ] }),
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ f(Ch, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ f(Nh, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ f(Ph, { step: o }, o.id)) })
  ] });
}
function Ub({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ f("div", { className: "flex flex-col gap-[2px]", children: Wb(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ f(_b, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ f(Ph, { step: n.step }, n.step.id)
  ) });
}
function Hb({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ k("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ k("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ f("span", { className: "text-pass", children: /* @__PURE__ */ f(J, { name: "check" }) }),
      /* @__PURE__ */ f("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ k("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ f("span", { className: "text-fail", children: /* @__PURE__ */ f(J, { name: "xmark" }) }),
      /* @__PURE__ */ k("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ k("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ f("span", { className: q("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ f(J, { name: "warning" }) }),
      /* @__PURE__ */ f("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ f("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function Gb({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return O(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ f(K, { children: Zn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function d6({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? $a(e.revision) : null,
    n ? /* @__PURE__ */ f(Gb, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Th(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ k("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ f("span", { className: "text-pass", children: /* @__PURE__ */ f(J, { name: "check" }) }) : n ? null : /* @__PURE__ */ f("span", { className: "text-fail", children: /* @__PURE__ */ f(J, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ f("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ k("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ k("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ f(Ub, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ f(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ f(Hb, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ f("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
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
const Pi = so(/[A-Za-z]/), _a = so(/[\dA-Za-z]/);
function qb(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function zn(e) {
  return e !== null && e < -2;
}
function Qe(e) {
  return e !== null && (e < 0 || e === 32);
}
function kt(e) {
  return e === -2 || e === -1 || e === 32;
}
const oo = so(new RegExp("\\p{P}|\\p{S}", "u")), gn = so(/\s/);
function so(e) {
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
const ao = (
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
      return Zb;
    if (typeof e == "function")
      return lo(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Yb(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        Xb(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return Qb(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Yb(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = ao(e[n]);
  return lo(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function Xb(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return lo(n);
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
function Qb(e) {
  return lo(t);
  function t(n) {
    return n && n.type === e;
  }
}
function lo(e) {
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
function Zb() {
  return !0;
}
function Jb(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Eh = [], e2 = !0, bi = !1, Ps = "skip";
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
  const c = ao(s), u = r ? 1 : -1;
  d(e, void 0, [])();
  function d(h, m, p) {
    const g = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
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
        value: "node (" + (h.type + (b ? "<" + b + ">" : "")) + ")"
      });
    }
    return x;
    function x() {
      const b = !s || c(h, m, p[p.length - 1] || void 0);
      let v = Eh;
      if (a && b && (v = eu(a(h, p, m)), v[0] === bi))
        return v;
      if ("children" in h && h.children) {
        const w = (
          /** @type {UnistParent} */
          h
        );
        if (w.children && v[0] !== Ps) {
          let M = (r ? -1 : w.children.length) + u;
          const A = [...p, w];
          for (; M > -1 && M < w.children.length; ) {
            const E = w.children[M], N = d(E, M, A)();
            if (N[0] === bi)
              return N;
            M = typeof N[1] == "number" ? N[1] : M + u;
          }
        }
      }
      if (l && b) {
        const w = eu(l(h, p, m));
        if (w[0] === Ps)
          throw new Error(
            "Unexpected value `" + w[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (w[0] === bi || typeof w[1] == "number")
          return w;
      }
      return v;
    }
  }
}
function eu(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [e2, e] : e == null ? Eh : [e];
}
function t2(e, t, n) {
  const r = ao((n || {}).ignore || []), s = n2(t);
  let o = -1;
  for (; ++o < s.length; )
    Dh(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return Ps;
  }
  function l(c, u, d) {
    const h = u[u.length - 1], m = s[o][0], p = s[o][1];
    let g = 0, x = !1, b = [];
    m.lastIndex = 0;
    let v = m.exec(c.value);
    for (; v; ) {
      const M = v.index, A = {
        index: v.index,
        input: v.input,
        stack: [...u, c]
      };
      let E = p(...v, A);
      if (typeof E == "string" && (E = E.length > 0 ? { type: "text", value: E } : void 0), E === !1)
        m.lastIndex = M + 1;
      else {
        if (g !== M && w({ type: "text", value: c.value.slice(g, M) }), Array.isArray(E))
          for (const N of E) w(N);
        else E && w(E);
        g = M + v[0].length, x = !0;
      }
      if (!m.global)
        break;
      v = m.exec(c.value);
    }
    return x ? (g < c.value.length && w({ type: "text", value: c.value.slice(g) }), h.children.splice(d, 1, ...b)) : b = [c], d + b.length;
    function w(M) {
      const A = b[b.length - 1];
      A && A.type === "text" && M.type === "text" ? A.value += M.value : b.push(M);
    }
  }
}
function n2(e) {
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
    t.push([i2(r[0]), r2(r[1])]);
  }
  return t;
}
function i2(e) {
  return typeof e == "string" ? new RegExp(Kb(e), "g") : e;
}
function r2(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Fo = "phrasing", Oo = ["autolink", "link", "image", "label"];
function o2() {
  return {
    transforms: [f2],
    enter: {
      literalAutolink: a2,
      literalAutolinkEmail: Bo,
      literalAutolinkHttp: Bo,
      literalAutolinkWww: Bo
    },
    exit: {
      literalAutolink: d2,
      literalAutolinkEmail: u2,
      literalAutolinkHttp: l2,
      literalAutolinkWww: c2
    }
  };
}
function s2() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Fo,
        notInConstruct: Oo
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Fo,
        notInConstruct: Oo
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Fo,
        notInConstruct: Oo
      }
    ]
  };
}
function a2(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Bo(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function l2(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function c2(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function u2(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function d2(e) {
  this.exit(e);
}
function f2(e) {
  t2(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, h2],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, p2]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function h2(e, t, n, i, r) {
  let s = "";
  if (!Lh(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !m2(n)))
    return !1;
  const o = g2(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function p2(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Lh(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function m2(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function g2(e) {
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
function Lh(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || gn(n) || oo(n)) && (!t || n !== 47);
}
function _i(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Rh.peek = S2;
function y2() {
  this.buffer();
}
function x2(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function b2() {
  this.buffer();
}
function w2(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function v2(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = _i(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function k2(e) {
  this.exit(e);
}
function M2(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = _i(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function T2(e) {
  this.exit(e);
}
function S2() {
  return "[";
}
function Rh(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function A2() {
  return {
    enter: {
      gfmFootnoteCallString: y2,
      gfmFootnoteCall: x2,
      gfmFootnoteDefinitionLabelString: b2,
      gfmFootnoteDefinition: w2
    },
    exit: {
      gfmFootnoteCallString: v2,
      gfmFootnoteCall: k2,
      gfmFootnoteDefinitionLabelString: M2,
      gfmFootnoteDefinition: T2
    }
  };
}
function C2(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Rh },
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
        t ? Vh : N2
      )
    )), c(), l;
  }
}
function N2(e, t, n) {
  return t === 0 ? e : Vh(e, t, n);
}
function Vh(e, t, n) {
  return (n ? "" : "    ") + e;
}
const P2 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Ua.attention = V2;
Ua.peek = I2;
function E2() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: L2 },
    exit: { strikethrough: R2 }
  };
}
function D2() {
  return {
    handlers: { delete: Ua },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: P2
      }
    ]
  };
}
function L2(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function R2(e) {
  this.exit(e);
}
function Ua(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function V2() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function I2() {
  return "~";
}
function F2(e) {
  return e.length;
}
function O2(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || F2, s = [], o = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const g = [], x = [];
    let b = -1;
    for (e[u].length > c && (c = e[u].length); ++b < e[u].length; ) {
      const v = B2(e[u][b]);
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
      s[d] = tu(i[d]);
  else {
    const g = tu(i);
    for (; ++d < c; )
      s[d] = g;
  }
  d = -1;
  const h = [], m = [];
  for (; ++d < c; ) {
    const g = s[d];
    let x = "", b = "";
    g === 99 ? (x = ":", b = ":") : g === 108 ? x = ":" : g === 114 && (b = ":");
    let v = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - x.length - b.length
    );
    const w = x + "-".repeat(v) + b;
    n.alignDelimiters !== !1 && (v = x.length + v + b.length, v > l[d] && (l[d] = v), m[d] = v), h[d] = w;
  }
  o.splice(1, 0, h), a.splice(1, 0, m), u = -1;
  const p = [];
  for (; ++u < o.length; ) {
    const g = o[u], x = a[u], b = n.fillRows === !1 ? Math.max(1, o[u === 1 ? 0 : u].length) : c;
    d = -1;
    const v = [];
    for (; ++d < b; ) {
      const w = g[d] || "";
      let M = "", A = "";
      if (n.alignDelimiters !== !1) {
        const E = l[d] - (x[d] || 0), N = s[d];
        if (N === 114)
          M = " ".repeat(E);
        else if (N === 99) {
          const P = E / 2;
          E % 2 ? (M = " ".repeat(P + 0.5), A = " ".repeat(P - 0.5)) : (M = " ".repeat(P), A = M);
        } else
          A = " ".repeat(E);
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
function B2(e) {
  return e == null ? "" : String(e);
}
function tu(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function z2(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    $2
  );
  return r(), o;
}
function $2(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function j2(e, t) {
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
` && j2(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function W2(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function _2(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function U2(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function H2(e, t, n, i) {
  const r = U2(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (_2(e, n)) {
    const d = n.enter("codeIndented"), h = n.indentLines(s, G2);
    return d(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(W2(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function G2(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Ha(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function q2(e, t, n, i) {
  const r = Ha(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function K2(e) {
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
  if (e === null || Qe(e) || gn(e))
    return 1;
  if (oo(e))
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
Ih.peek = Y2;
function Ih(e, t, n, i) {
  const r = K2(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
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
  const d = l.charCodeAt(l.length - 1), h = Ur(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + Ei(d));
  const m = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: u.outside
  }, a + l + m;
}
function Y2(e, t, n) {
  return n.options.emphasis || "*";
}
function Fh(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), Dh(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const X2 = {};
function Ga(e, t) {
  const n = X2, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Oh(e, i, r);
}
function Oh(e, t, n) {
  if (Q2(e)) {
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
function Q2(e) {
  return !!(e && typeof e == "object");
}
function Z2(e, t) {
  let n = !1;
  return Fh(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, bi;
  }), !!((!e.depth || e.depth < 3) && Ga(e) && (t.options.setext || n));
}
function J2(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (Z2(e, n)) {
    const u = n.enter("headingSetext"), d = n.enter("phrasing"), h = n.containerPhrasing(e, {
      ...s.current(),
      before: `
`,
      after: `
`
    });
    return d(), u(), h + `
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
Bh.peek = ew;
function Bh(e) {
  return e.value || "";
}
function ew() {
  return "<";
}
zh.peek = tw;
function zh(e, t, n, i) {
  const r = Ha(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function tw() {
  return "!";
}
$h.peek = nw;
function $h(e, t, n, i) {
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
function nw() {
  return "!";
}
jh.peek = iw;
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
function iw() {
  return "`";
}
function Wh(e, t) {
  const n = Ga(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
_h.peek = rw;
function _h(e, t, n, i) {
  const r = Ha(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (Wh(e, n)) {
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
function rw(e, t, n) {
  return Wh(e, n) ? "<" : "[";
}
Uh.peek = ow;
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
  const u = n.stack;
  n.stack = [], o = n.enter("reference");
  const d = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return o(), n.stack = u, s(), r === "full" || !c || c !== d ? l += a.move(d + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function ow() {
  return "[";
}
function qa(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function sw(e) {
  const t = qa(e), n = e.options.bulletOther;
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
function aw(e) {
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
function lw(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? aw(n) : qa(n);
  const a = e.ordered ? o === "." ? ")" : "." : sw(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Hh(n) === o && u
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
  l && (o = a), n.bulletCurrent = o;
  const c = n.containerFlow(e, i);
  return n.bulletLastUsed = o, n.bulletCurrent = s, r(), c;
}
function cw(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function uw(e, t, n, i) {
  const r = cw(n);
  let s = n.bulletCurrent || qa(n);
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
  function u(d, h, m) {
    return h ? (m ? "" : " ".repeat(o)) + d : (m ? s : s + " ".repeat(o - s.length)) + d;
  }
}
function dw(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const fw = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  ao([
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
function hw(e, t, n, i) {
  return (e.children.some(function(o) {
    return fw(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function pw(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Gh.peek = mw;
function Gh(e, t, n, i) {
  const r = pw(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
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
  const d = l.charCodeAt(l.length - 1), h = Ur(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + Ei(d));
  const m = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: u.outside
  }, a + l + m;
}
function mw(e, t, n) {
  return n.options.strong || "*";
}
function gw(e, t, n, i) {
  return n.safe(e.value, i);
}
function yw(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function xw(e, t, n) {
  const i = (Hh(n) + (n.options.ruleSpaces ? " " : "")).repeat(yw(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Es = {
  blockquote: z2,
  break: iu,
  code: H2,
  definition: q2,
  emphasis: Ih,
  hardBreak: iu,
  heading: J2,
  html: Bh,
  image: zh,
  imageReference: $h,
  inlineCode: jh,
  link: _h,
  linkReference: Uh,
  list: lw,
  listItem: uw,
  paragraph: dw,
  root: hw,
  strong: Gh,
  text: gw,
  thematicBreak: xw
};
function bw() {
  return {
    enter: {
      table: ww,
      tableData: ou,
      tableHeader: ou,
      tableRow: kw
    },
    exit: {
      codeText: Mw,
      table: vw,
      tableData: zo,
      tableHeader: zo,
      tableRow: zo
    }
  };
}
function ww(e) {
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
function vw(e) {
  this.exit(e), this.data.inTable = void 0;
}
function kw(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function zo(e) {
  this.exit(e);
}
function ou(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Mw(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Tw));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Tw(e, t) {
  return t === "|" ? t : e;
}
function Sw(e) {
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
    join: [Aw],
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
    return O2(m, {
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
  function h(m, p, g) {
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
function Aw(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Cw(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Cw(e, t) {
  let n = !1;
  return Fh(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, bi;
  }), !!((!e.depth || e.depth < 3) && Ga(e) && (t.options.setext || n));
}
function Nw() {
  return {
    exit: {
      taskListCheckValueChecked: su,
      taskListCheckValueUnchecked: su,
      paragraph: Ew
    }
  };
}
function Pw() {
  return {
    handlers: { paragraph: Dw },
    join: [Lw]
  };
}
function su(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Ew(e) {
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
function Dw(e, t, n, i) {
  if (!t || t.type !== "listItem" || qh(t) !== e)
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
function Lw(e, t, n) {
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
function Rw() {
  return [
    o2(),
    A2(),
    E2(),
    bw(),
    Nw()
  ];
}
function Vw(e) {
  return {
    extensions: [
      s2(),
      C2(e),
      D2(),
      Sw(e),
      Pw()
    ]
  };
}
function Tr(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const au = {}.hasOwnProperty;
function Iw(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Fw(t, e[n]);
  return t;
}
function Fw(e, t) {
  let n;
  for (n in t) {
    const r = (au.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        au.call(r, o) || (r[o] = []);
        const a = s[o];
        Ow(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function Ow(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Tr(e, 0, 0, i);
}
const Bw = {
  tokenize: Uw,
  partial: !0
}, Kh = {
  tokenize: Hw,
  partial: !0
}, Yh = {
  tokenize: Gw,
  partial: !0
}, Xh = {
  tokenize: qw,
  partial: !0
}, zw = {
  tokenize: Kw,
  partial: !0
}, Qh = {
  name: "wwwAutolink",
  tokenize: Ww,
  previous: Jh
}, Zh = {
  name: "protocolAutolink",
  tokenize: _w,
  previous: ep
}, Dt = {
  name: "emailAutolink",
  tokenize: jw,
  previous: tp
}, wt = {};
function $w() {
  return {
    text: wt
  };
}
let Jt = 48;
for (; Jt < 123; )
  wt[Jt] = Dt, Jt++, Jt === 58 ? Jt = 65 : Jt === 91 && (Jt = 97);
wt[43] = Dt;
wt[45] = Dt;
wt[46] = Dt;
wt[95] = Dt;
wt[72] = [Dt, Zh];
wt[104] = [Dt, Zh];
wt[87] = [Dt, Qh];
wt[119] = [Dt, Qh];
function jw(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !Ds(d) || !tp.call(i, i.previous) || Ka(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return Ds(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(zw, u, c)(d) : d === 45 || d === 95 || _a(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && Pi(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function Ww(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !Jh.call(i, i.previous) || Ka(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Bw, e.attempt(Kh, e.attempt(Yh, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function _w(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(d) {
    return (d === 72 || d === 104) && ep.call(i, i.previous) && !Ka(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (Pi(d) && r.length < 5)
      return r += String.fromCodePoint(d), e.consume(d), a;
    if (d === 58) {
      const h = r.toLowerCase();
      if (h === "http" || h === "https")
        return e.consume(d), l;
    }
    return n(d);
  }
  function l(d) {
    return d === 47 ? (e.consume(d), s ? c : (s = !0, l)) : n(d);
  }
  function c(d) {
    return d === null || qb(d) || Qe(d) || gn(d) || oo(d) ? n(d) : e.attempt(Kh, e.attempt(Yh, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function Uw(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function Hw(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(Xh, l, a)(c) : c === null || Qe(c) || gn(c) || c !== 45 && oo(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function Gw(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(Xh, t, s)(o) : o === null || Qe(o) || gn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function qw(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Qe(a) || gn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Qe(a) || gn(a) ? t(a) : i(a);
  }
  function s(a) {
    return Pi(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : Pi(a) ? (e.consume(a), o) : n(a);
  }
}
function Kw(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return _a(s) ? n(s) : t(s);
  }
}
function Jh(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Qe(e);
}
function ep(e) {
  return !Pi(e);
}
function tp(e) {
  return !(e === 47 || Ds(e));
}
function Ds(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || _a(e);
}
function Ka(e) {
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
function Yw(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function Mt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return kt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return kt(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Xw = {
  partial: !0,
  tokenize: Qw
};
function Qw(e, t, n) {
  return i;
  function i(s) {
    return kt(s) ? Mt(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || zn(s) ? t(s) : n(s);
  }
}
const Zw = {
  tokenize: sv,
  partial: !0
};
function Jw() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: iv,
        continuation: {
          tokenize: rv
        },
        exit: ov
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: nv
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: ev,
        resolveTo: tv
      }
    }
  };
}
function ev(e, t, n) {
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
function tv(e, t) {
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
function nv(e, t, n) {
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
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(_i(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return Qe(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), s++, c) : c(d);
  }
}
function iv(e, t, n) {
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
      return s = _i(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Qe(p) || (a = !0), o++, e.consume(p), p === 92 ? d : u;
  }
  function d(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), o++, u) : u(p);
  }
  function h(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(s) || r.push(s), Mt(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function rv(e, t, n) {
  return e.check(Xw, t, e.attempt(Zw, t, n));
}
function ov(e) {
  e.exit("gfmFootnoteDefinition");
}
function sv(e, t, n) {
  const i = this;
  return Mt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function av(e) {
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
            }, h = [["enter", u, a], ["enter", o[c][1], a], ["exit", o[c][1], a], ["enter", d, a]], m = a.parser.constructs.insideSpan.null;
            m && Tr(h, h.length, 0, Yw(m, o.slice(c + 1, l), a)), Tr(h, h.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), Tr(o, c - 1, l - c + 3, h), l = c + h.length - 2;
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
    return h;
    function h(p) {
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
class lv {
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
    cv(this, t, n, i);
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
function cv(e, t, n, i) {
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
function uv(e, t) {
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
function dv() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: fv,
        resolveAll: hv
      }
    }
  };
}
function fv(e, t, n) {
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
    const j = V > -1 ? i.events[V][1].type : null, U = j === "tableHead" || j === "tableRow" ? E : l;
    return U === E && i.parser.lazy[i.now().line] ? n(T) : U(T);
  }
  function l(T) {
    return e.enter("tableHead"), e.enter("tableRow"), c(T);
  }
  function c(T) {
    return T === 124 || (o = !0, s += 1), u(T);
  }
  function u(T) {
    return T === null ? n(T) : zn(T) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(T), e.exit("lineEnding"), m) : n(T) : kt(T) ? Mt(e, u, "whitespace")(T) : (s += 1, o && (o = !1, r += 1), T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(T)));
  }
  function d(T) {
    return T === null || T === 124 || Qe(T) ? (e.exit("data"), u(T)) : (e.consume(T), T === 92 ? h : d);
  }
  function h(T) {
    return T === 92 || T === 124 ? (e.consume(T), d) : d(T);
  }
  function m(T) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(T) : (e.enter("tableDelimiterRow"), o = !1, kt(T) ? Mt(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(T) : p(T));
  }
  function p(T) {
    return T === 45 || T === 58 ? x(T) : T === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), g) : A(T);
  }
  function g(T) {
    return kt(T) ? Mt(e, x, "whitespace")(T) : x(T);
  }
  function x(T) {
    return T === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), b) : T === 45 ? (s += 1, b(T)) : T === null || zn(T) ? M(T) : A(T);
  }
  function b(T) {
    return T === 45 ? (e.enter("tableDelimiterFiller"), v(T)) : A(T);
  }
  function v(T) {
    return T === 45 ? (e.consume(T), v) : T === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), w) : (e.exit("tableDelimiterFiller"), w(T));
  }
  function w(T) {
    return kt(T) ? Mt(e, M, "whitespace")(T) : M(T);
  }
  function M(T) {
    return T === 124 ? p(T) : T === null || zn(T) ? !o || r !== s ? A(T) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(T)) : A(T);
  }
  function A(T) {
    return n(T);
  }
  function E(T) {
    return e.enter("tableRow"), N(T);
  }
  function N(T) {
    return T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), N) : T === null || zn(T) ? (e.exit("tableRow"), t(T)) : kt(T) ? Mt(e, N, "whitespace")(T) : (e.enter("data"), P(T));
  }
  function P(T) {
    return T === null || T === 124 || Qe(T) ? (e.exit("data"), N(T)) : (e.consume(T), T === 92 ? S : P);
  }
  function S(T) {
    return T === 92 || T === 124 ? (e.consume(T), P) : P(T);
  }
}
function hv(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const h = new lv();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (lu(h, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, d = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", u, t]])), r = p.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], d = or(h, t, s, r, void 0, d), s = [0, 0, 0, 0]), o[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], d = or(h, t, s, r, void 0, d)), s = o, o = [s[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], d = or(h, t, s, r, n, d)) : o[1] !== 0 && (d = or(h, t, o, r, n, d)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && lu(h, t, l, c, u), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = uv(t.events, n));
  }
  return e;
}
function or(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, Dn(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = Dn(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = Dn(t.events, n[2]), u = Dn(t.events, n[3]), d = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, u)
    };
    if (e.add(n[2], 0, [["enter", d, t]]), i !== 2) {
      const h = t.events[n[2]], m = t.events[n[3]];
      if (h[1].end = Object.assign({}, m[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const p = n[2] + 1, g = n[3] - n[2] - 1;
        e.add(p, g, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", d, t]]);
  }
  return r !== void 0 && (s.end = Object.assign({}, Dn(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function lu(e, t, n, i, r) {
  const s = [], o = Dn(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function Dn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const pv = {
  name: "tasklistCheck",
  tokenize: gv
};
function mv() {
  return {
    text: {
      91: pv
    }
  };
}
function gv(e, t, n) {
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
    return zn(l) ? t(l) : kt(l) ? e.check({
      tokenize: yv
    }, t, n)(l) : n(l);
  }
}
function yv(e, t, n) {
  return Mt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function xv(e) {
  return Iw([
    $w(),
    Jw(),
    av(e),
    dv(),
    mv()
  ]);
}
const bv = {};
function wv(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || bv, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(xv(n)), s.push(Rw()), o.push(Vw(n));
}
const vv = ["img"], kv = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ f("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ f("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ f("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ f("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ f("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ f("code", { className: q("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ f("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ f("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ f("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ f("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ f("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, Mv = [wv];
function f6({ content: e, streaming: t = !1 }) {
  const n = ht(
    () => /* @__PURE__ */ f(
      gm,
      {
        skipHtml: !0,
        remarkPlugins: Mv,
        disallowedElements: vv,
        components: kv,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ f("div", { className: q(t && "md-streaming"), children: n });
}
const Tv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Sv(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Av({ children: e }) {
  return /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ f("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ f("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function h6({ spec: e }) {
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ f("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ k("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ f(J, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ k("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ f("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ f("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ k("div", { children: [
          /* @__PURE__ */ k("dt", { className: "sr-only", children: [
            Ze(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ f("dd", { children: /* @__PURE__ */ k("details", { className: "group", children: [
            /* @__PURE__ */ k("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ f("span", { className: "min-w-0 flex-1 break-words", children: Ze(t.name) }),
              /* @__PURE__ */ k("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ k("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ f(J, { name: "chevron-down" }) })
              ] })
            ] }),
            /* @__PURE__ */ k("figure", { className: "flex flex-col gap-1.5 py-1", children: [
              n.preview && /* @__PURE__ */ f(
                "img",
                {
                  className: "max-h-40 w-full rounded-control border border-line-soft bg-white object-contain",
                  src: `data:image/jpeg;base64,${n.preview}`,
                  alt: `Drawing detail on page ${n.page}, ${n.leader} leader`
                }
              ),
              /* @__PURE__ */ k("figcaption", { className: "text-xs leading-4 text-ink-soft", children: [
                Ze(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = Sv(t);
        return /* @__PURE__ */ k(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ f("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Ze(t.name) }),
              /* @__PURE__ */ k("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ f("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: Tv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ f(Av, { children: "Done when" }),
        /* @__PURE__ */ f("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ f("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null
    ] })
  ] });
}
function Cv(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function p6({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((u) => t.includes(u)) : o, l = Cv(e), c = e.provisional && n;
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ k("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ f(J, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ f("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ k("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ f("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Ze(e.name) }),
        l ? /* @__PURE__ */ k("span", { className: "mono-value text-muted line-through", children: [
          e.previous_value_mm,
          " mm"
        ] }) : null,
        /* @__PURE__ */ k("span", { className: "mono-value text-ink", children: [
          e.value_mm,
          " mm"
        ] })
      ] }),
      /* @__PURE__ */ f("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      c || i ? /* @__PURE__ */ k("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
        c ? /* @__PURE__ */ f(
          "button",
          {
            type: "button",
            onClick: () => n(e.name),
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft",
            children: "Accept"
          }
        ) : null,
        i ? /* @__PURE__ */ f(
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
        /* @__PURE__ */ f("span", { className: "size-1.5 shrink-0 rounded-full bg-warn" }),
        /* @__PURE__ */ f("span", { className: "text-caption min-w-0 flex-1 truncate text-warn", children: a.length === 1 ? `${a[0]} is stale` : `${a.length} parts stale · ${a.join(", ")}` }),
        r ? /* @__PURE__ */ f(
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
function m6(e) {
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
function g6({ designs: e, onChoose: t }) {
  return /* @__PURE__ */ k("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ f("div", { className: "chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ f("span", { className: "text-label text-ink", children: t ? "Choose a design" : "Two designs" }) }),
    /* @__PURE__ */ f("div", { className: "grid grid-cols-2 divide-x divide-line-soft", children: e.map((n, i) => /* @__PURE__ */ k("div", { className: "flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3", children: [
      /* @__PURE__ */ f(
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
      /* @__PURE__ */ f("p", { className: "flex-1 text-xs leading-4 text-muted", children: n.tradeoff }),
      t ? /* @__PURE__ */ f(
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
const Nv = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Pv = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, we = qs(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ k(
    "button",
    {
      ref: c,
      type: a,
      className: q(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        Nv[t],
        t !== "accent" && "disabled:opacity-50",
        Pv[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ f(J, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ f(J, { name: r }) : null
      ]
    }
  );
});
function co({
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
        /* @__PURE__ */ f(J, { name: e }),
        /* @__PURE__ */ f("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const Ev = se.out;
function Ls({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  className: s
}) {
  const o = rt(), a = me(), l = I([]), [c, u] = F(null), d = e.findIndex((x) => x.value === n), h = d < 0 && n ? 0 : d, m = c ?? Math.max(h, 0), p = (x) => {
    const b = (x + e.length) % e.length;
    l.current[b]?.focus();
  }, g = (x) => {
    x !== n && (Hn("toggle"), i(x));
  };
  return /* @__PURE__ */ f(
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
          "aria-checked": b === h,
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
            b === h ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            b === h ? /* @__PURE__ */ f(
              G.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: a ? 0 : Q.settle, ease: Ev },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ f("span", { className: "relative", children: x.label })
          ]
        },
        x.value
      ))
    }
  );
}
const Dv = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Lv = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function y6(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function x6({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, s] = F(""), [o, a] = F(null), [l, c] = F(""), [u, d] = F(null), [h, m] = F(null), p = e.filter((E) => E.state !== "open"), g = e.find((E) => E.state === "open"), [x, b] = F(g?.id);
  if (g && x !== g.id && (b(g.id), s(""), d(null)), !g) return null;
  const v = o ?? g.unit, w = h === g.id || !!i, M = async (E) => {
    if (!(!t || w)) {
      m(g.id), d(null);
      try {
        await t(g, E);
      } catch (N) {
        d(N instanceof Error ? N.message : String(N));
      } finally {
        m(null);
      }
    }
  }, A = (E) => {
    E.preventDefault(), r.trim() && M({ size: r.trim(), unit: v, how: l || void 0 });
  };
  return /* @__PURE__ */ k("section", { "aria-label": `Size needed: ${Ze(g.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ f("dl", { className: "flex flex-col gap-1.5", children: p.map((E) => /* @__PURE__ */ k("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ f("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Ze(E.name) }),
      /* @__PURE__ */ k("dd", { className: "mono-value text-ink", children: [
        E.state === "guessed" ? "~" : "",
        E.value_mm,
        " mm"
      ] })
    ] }, E.id)) }) : null,
    /* @__PURE__ */ k("form", { onSubmit: A, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ f("span", { className: "text-label truncate text-ink", children: Ze(g.name) }),
        /* @__PURE__ */ k("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ k("span", { className: "text-caption text-muted", children: [
            p.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ f(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${Ze(g.name)}`,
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
          g.diagram ? /* @__PURE__ */ f("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${g.diagram}`, alt: `Where to measure ${Ze(g.name)}` }) : null,
          /* @__PURE__ */ f("p", { className: "text-chat text-ink", children: g.measure }),
          /* @__PURE__ */ f("p", { className: "text-xs leading-[17px] text-muted", children: g.why })
        ] }),
        t ? /* @__PURE__ */ k(K, { children: [
          /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ k("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ f(
                "input",
                {
                  "aria-label": `${Ze(g.name)} in ${v === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": u ? !0 : void 0,
                  "aria-describedby": u ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: v === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (E) => {
                    s(E.target.value), d(null);
                  },
                  className: q(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    u ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ f(Ls, { label: "Unit", options: Dv, value: v, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            u ? /* @__PURE__ */ f("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: u }) : null
          ] }),
          /* @__PURE__ */ f(Ls, { label: "Measured with", options: Lv, value: l, onValueChange: c }),
          /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ f(we, { type: "submit", variant: "accent", size: "md", disabled: w || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ k("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ k(we, { className: "grow whitespace-nowrap", disabled: w, onClick: () => {
                M({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ f(we, { className: "grow whitespace-nowrap", disabled: w, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ f("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ f("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
const b6 = "3D printer";
function w6(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const $o = 1e4, cu = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), uu = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function Rv(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(cn.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = cu(n.count);
  for (let A = 0; A < n.count; A++) {
    const E = a[A] = Math.round(n.getX(A) * $o), N = l[A] = Math.round(n.getY(A) * $o), P = c[A] = Math.round(n.getZ(A) * $o);
    let S = uu(E, N, P) & u.length - 1;
    for (; u[S] >= 0; S = S + 1 & u.length - 1) {
      const T = u[S];
      if (a[T] === E && l[T] === N && c[T] === P) break;
    }
    u[S] < 0 && (u[S] = A), o[A] = u[S];
  }
  const d = cu(r), h = new Int32Array(r), m = new Int32Array(r), p = new Float64Array(r * 3), g = new Uint8Array(r);
  let x = 0;
  const b = (A, E) => {
    let N = uu(o[A], o[E], 0) & d.length - 1;
    for (; d[N] >= 0; N = N + 1 & d.length - 1) {
      const P = d[N];
      if (o[h[P]] === o[A] && o[m[P]] === o[E]) break;
    }
    return N;
  }, v = [], w = (A, E) => v.push(n.getX(A), n.getY(A), n.getZ(A), n.getX(E), n.getY(E), n.getZ(E)), M = [0, 0, 0];
  for (let A = 0; A + 2 < r; A += 3) {
    for (let H = 0; H < 3; H++) M[H] = i ? i.getX(A + H) : A + H;
    const [E, N, P] = M;
    if (o[E] === o[N] || o[N] === o[P] || o[P] === o[E]) continue;
    const [S, T, V] = [n.getX(P) - n.getX(N), n.getY(P) - n.getY(N), n.getZ(P) - n.getZ(N)], [j, U, ae] = [n.getX(E) - n.getX(N), n.getY(E) - n.getY(N), n.getZ(E) - n.getZ(N)];
    let [z, ee, Y] = [T * ae - V * U, V * j - S * ae, S * U - T * j];
    const _ = Math.sqrt(z * z + ee * ee + Y * Y);
    _ > 0 && ([z, ee, Y] = [z / _, ee / _, Y / _]);
    for (let H = 0; H < 3; H++) {
      const [ge, Ne] = [M[H], M[(H + 1) % 3]], $e = d[b(Ne, ge)];
      if ($e >= 0 && g[$e]) {
        z * p[$e * 3] + ee * p[$e * 3 + 1] + Y * p[$e * 3 + 2] <= s && w(ge, Ne), g[$e] = 0;
        continue;
      }
      const Lt = b(ge, Ne);
      d[Lt] >= 0 || (d[Lt] = x, h[x] = ge, m[x] = Ne, p.set([z, ee, Y], x * 3), g[x++] = 1);
    }
  }
  for (let A = 0; A < x; A++) g[A] && w(h[A], m[A]);
  return new Float32Array(v);
}
const Di = 256, Vv = Di * 8, du = /* @__PURE__ */ new WeakMap();
function Iv(e) {
  const t = du.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (Di * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + Di * 3, i.count); o < c; o++) {
      const u = i.getX(o);
      for (let d = 0; d < 3; d++) {
        const h = n.getComponent(u, d);
        h < a[d] && (a[d] = h), h > l[d] && (l[d] = h);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return du.set(e, r), r;
}
function fu(e, t, { origin: n, direction: i }) {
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
function Fv(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < Vv * 3) return pe.prototype.raycast.call(this, e, t);
  const r = Iv(n), s = new ym().copy(e.ray).applyMatrix4(new Un().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!fu(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && fu(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * Di * 3, count: (l / 6 + 1 - c) * Di * 3 }, pe.prototype.raycast.call(this, e, t);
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
}, Rs = [Ce.part, 15131096, 5212803, 9202334, 5991296, 12159594], Li = () => pn() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Ce.stage, gridMinor: Ce.gridMinor, gridMajor: Ce.gridMajor, gridBorder: Ce.gridBorder }, Ov = { fail: 0.4, warn: 0.38 }, Bv = 0.62, zv = 25, np = (e, t) => e === "fail" ? t.fail : t.warn, pi = (e, t) => {
  const n = new bn();
  return n.setAttribute("position", new Ht(new Float32Array(e), 3)), new ki(n, t);
};
function $v([e, t], n = 10) {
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
  ], d = Li(), h = new he();
  return h.add(
    pi(a, new Tt({ color: d.gridMinor, toneMapped: !1 })),
    pi(l, new Tt({ color: d.gridMajor, toneMapped: !1 })),
    pi(u, new Tt({ color: d.gridBorder, toneMapped: !1 })),
    pi(c, new Tt({ color: Ce.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), h;
}
function jv(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = Li(), a = new he(), l = [new St(o.gridMinor), new St(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: h, shades: m } = l[u % 5 === 0 ? 1 : 0], p = u * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const x = [g * s, (g + 1) * s], b = x.map((v) => cn.clamp((i - Math.hypot(p, v)) / (i - n), 0, 1));
      if (!(!b[0] && !b[1])) {
        h.push(p, x[0], 0, p, x[1], 0, x[0], p, 0, x[1], p, 0);
        for (const v of [...b, ...b]) m.push(d.r, d.g, d.b, v);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const h = pi(u, new Tt({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    h.geometry.setAttribute("color", new Ht(new Float32Array(d), 4)), a.add(h);
  }
  return a;
}
function Wv(e) {
  const t = new he(), n = new ze({ color: Li().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new pe(new Qr(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
const sr = 1.2;
function _v(e) {
  const t = new pe(
    new Md(1, sr, sr),
    new ze({ color: Ce.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + sr * 2, sr / 2), t;
}
const ip = (e) => {
  const t = e.getSize(new R());
  return Math.max(t.x, t.y, t.z) || 10;
}, hu = [0.8, 0.64], Uv = new R(0.7, -0.75, 0.6), Hv = new R(-0.375, -0.927, 0.364), pu = [0.9, 0.84];
function Gv(e, t, n, i) {
  qn(e, t, i, Hv), e.updateMatrixWorld();
  const r = [];
  for (const M of n.children) {
    if (!M.isMesh || !M.visible || M.name === "target") continue;
    const A = M.geometry.getAttribute("position"), E = Math.ceil(A.count / 600);
    for (let N = 0; N < A.count; N += E) r.push(M.localToWorld(new R().fromBufferAttribute(A, N)));
  }
  if (!r.length) return;
  const [s, o, a] = [0, 1, 2].map((M) => new R().setFromMatrixColumn(e.matrixWorld, M)), l = Math.tan(e.fov * Math.PI / 180 / 2), [c, u] = [l * e.aspect * pu[0], l * pu[1]], d = (M, A, E) => Math.max(...r.map((N) => E * N.dot(M) + A * N.dot(a))), [h, m, p, g] = [d(s, c, 1), d(s, c, -1), d(o, u, 1), d(o, u, -1)], x = (h - m) / 2, b = (p - g) / 2, v = Math.max((h + m) / 2 / c, (p + g) / 2 / u), w = i.getCenter(new R()).dot(a);
  t.target.set(0, 0, 0).addScaledVector(s, x).addScaledVector(o, b).addScaledVector(a, w), e.position.copy(t.target).addScaledVector(a, v - w), t.update();
}
function qn(e, t, n, i = Uv) {
  const r = n.getCenter(new R()), s = ip(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new R().setFromMatrixColumn(e.matrixWorld, 0), l = new R().setFromMatrixColumn(e.matrixWorld, 1), c = new R().setFromMatrixColumn(e.matrixWorld, 2);
  let u = s / 2;
  const d = new R();
  for (let h = 0; h < 8; h++) {
    d.set(h & 1 ? n.max.x : n.min.x, h & 2 ? n.max.y : n.min.y, h & 4 ? n.max.z : n.min.z).sub(r);
    const m = d.dot(c);
    u = Math.max(
      u,
      m + Math.abs(d.dot(a)) / (o * e.aspect * hu[0]),
      m + Math.abs(d.dot(l)) / (o * hu[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function qv(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function rp(e, t, n) {
  const i = ip(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function op(e, t) {
  return e.updateMatrixWorld(), new km().setFromProjectionMatrix(
    new Un().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const Kv = /^color-([0-9a-f]{6})-/, Yv = /^piece-\d+-1$/, Xv = /^hardware-(brass|steel|rubber|bulb)$/, Ya = (e) => Xv.test(e), Ke = (e) => e === "context" || Ya(e);
function sp(e) {
  const t = Kv.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Qv = /^body-\d+-(\d+)$/, Vs = (e) => e.userData.color;
function Zv(e) {
  const t = e.filter(({ paint: o }) => !Ke(o)), n = /* @__PURE__ */ new Map(), i = ({ part: o, index: a }) => o || `#${a}`, r = t.flatMap(({ piece: o }) => o ?? []).sort((o, a) => o.index - a.index);
  for (const o of r) n.has(i(o)) || n.set(i(o), n.size);
  const s = t.some(({ paint: o }) => sp(o) !== null);
  return e.map(({ paint: o, piece: a }) => {
    if (s || o === "text" || Ke(o)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % Rs.length : a.index % 2;
    const l = Qv.exec(o);
    return l ? Number(l[1]) % Rs.length : null;
  });
}
const Jv = 1.15, e5 = (e) => new hn().setPositions(Rv(e, zv)), ap = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, Mm).l < 0.2, t5 = 0.42;
function Sr(e, t = t5) {
  const n = new St(e);
  return ap(n) ? n.lerp(new St(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function n5(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) } };
  }), s = Zv(r), o = new he(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], h = c.geometry;
    h.attributes.normal || h.computeVertexNormals();
    const m = new kd({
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
    const p = new pe(h, m);
    p.raycast = Fv;
    for (const x of [].concat(c.material)) x.dispose();
    p.name = u, c.updateWorldMatrix(!0, !1), p.applyMatrix4(c.matrixWorld), d && (p.userData.piece = d), typeof c.userData.body == "number" && (p.userData.body = c.userData.body), o.add(p);
    const g = (x) => {
      a.has(h) || a.set(h, e5(h)), p.add(new dt(a.get(h), new _t({ color: x, linewidth: Jv, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (Ya(u)) {
      const x = u === "hardware-bulb", b = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : x ? n.bulb : n.steel;
      m.color.setHex(b), m.roughness = u === "hardware-rubber" ? 0.8 : 0.45, x ? (m.transparent = !0, m.opacity = 0.45, m.depthWrite = !1, m.emissive.setHex(n.bulb), m.emissiveIntensity = 0.4) : p.castShadow = p.receiveShadow = !0, g(Sr(b));
      const v = new pe(
        h,
        new ze({ color: b, transparent: !0, opacity: 0.35, depthFunc: xm, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      v.renderOrder = 2, p.add(v);
    } else if (u === "context") {
      const x = wi(c);
      x?.color ? m.color.set(x.color) : m.color.setHex(n.context), x && (p.userData.look = x), !x || x.clear ? (m.transparent = !0, m.opacity = x ? mu : r5) : p.castShadow = p.receiveShadow = !0, x?.clear && gu(p), x && g(Sr(m.color.getHex(), x.clear ? o5 : s5)), m.side = xn;
    } else {
      const x = s[l], b = sp(u) ?? (u === "text" ? n.text : Yv.test(u) ? n.pieceAlt : x !== null ? Rs[x] : n.part);
      p.userData.color = b, m.color.setHex(b), p.castShadow = p.receiveShadow = !0, c.userData.sculpted || g(Sr(b)), wi(c)?.clear && (p.userData.look = wi(c), m.transparent = !0, m.opacity = mu, gu(p));
    }
  }
  return o;
}
const wi = (e) => e.userData.look, i5 = (e) => e.children.some((t) => t.name === "context" && !!wi(t)), r5 = 0.9, mu = 0.4, o5 = 0.3, s5 = 0.25;
function gu(e) {
  e.material.depthWrite = !1, e.material.roughness = 0.2, e.castShadow = e.receiveShadow = !1, e.renderOrder = 3;
}
const a5 = 0.16;
function yu(e, t) {
  for (const n of Hi(e)) {
    const { material: i } = n;
    i.transparent === t || wi(n)?.clear || (i.transparent = t, i.opacity = t ? a5 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Ui = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !Ke(t.name));
function l5(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Ui(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function c5(e, t) {
  for (const n of Ui(e)) n.visible = !t.includes(n.userData.piece.index);
}
const lp = (e, t) => Ui(e).filter((n) => n.visible && n.userData.piece.index === t), u5 = 0.06, d5 = 0.25, ar = 1e-3;
function f5(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new R();
  for (const r of e) {
    r.geometry.boundingBox || r.geometry.computeBoundingBox();
    const { min: s, max: o } = r.geometry.boundingBox, a = r.userData.piece.index, l = n.get(a) ?? { lo: [1 / 0, 1 / 0, 1 / 0], hi: [-1 / 0, -1 / 0, -1 / 0] };
    for (let c = 0; c < 8; c++)
      i.set(c & 1 ? o.x : s.x, c & 2 ? o.y : s.y, c & 4 ? o.z : s.z), t.forEach((u, d) => {
        const h = i.dot(u);
        l.lo[d] = Math.min(l.lo[d], h), l.hi[d] = Math.max(l.hi[d], h);
      });
    n.set(a, l);
  }
  return n;
}
const h5 = (e, t) => e.lo[0] < t.hi[0] - ar && t.lo[0] < e.hi[0] - ar && e.lo[1] < t.hi[1] - ar && t.lo[1] < e.hi[1] - ar, xu = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function cp(e, t, n = [0, 0, 1]) {
  const i = Ui(e), r = new R(...n).normalize(), s = new R().crossVectors(r, Math.abs(r.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), o = [s, new R().crossVectors(r, s), r], a = f5(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((x) => x.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((x) => x.hi[g]))), d = u5 * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), h = [...a].sort(
    ([g, x], [b, v]) => x.lo[2] - v.lo[2] || xu(v) - xu(x) || g - b
  ), m = /* @__PURE__ */ new Map();
  for (const [g, x] of h) {
    let b = 0;
    for (const [v, w] of m) {
      const M = a.get(v);
      h5(x, M) && (b = Math.max(b, M.hi[2] + w + d - x.lo[2]));
    }
    m.set(g, b);
  }
  const p = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const g of i) {
    const x = g.userData.piece.index, b = a.get(x), v = [0, 1].map((w) => ((b.lo[w] + b.hi[w]) / 2 - p[w]) * d5);
    g.position.copy(o[0]).multiplyScalar(v[0]).addScaledVector(o[1], v[1]).addScaledVector(r, m.get(x)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function bu(e, t, n, i) {
  const s = t.intersectObjects(Hi(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const p5 = 5592405, m5 = 0.75;
function g5(e, t) {
  for (const n of Ui(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? p5 : 0);
    for (const r of n.children) r instanceof dt && r.material.color.copy(Sr(Vs(n), i ? m5 : void 0));
  }
}
const Hi = (e) => e.children.filter((t) => t.isMesh && !Ke(t.name) && t.name !== "target");
function y5(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new pt();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new pt();
  for (const a of Hi(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new R()), s = new R(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Pr()) : new Pr();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function Hr(e, t = !1) {
  const n = new pt(), i = new R();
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
const wu = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: wm
};
function x5(e, t) {
  const n = new ze({
    ...wu,
    clippingPlanes: [t],
    side: bm,
    stencilFail: po,
    stencilZFail: po,
    stencilZPass: po
  }), i = new ze({
    ...wu,
    clippingPlanes: [t],
    side: vm,
    stencilFail: mo,
    stencilZFail: mo,
    stencilZPass: mo
  });
  return [n, i].map((r) => new pe(e.geometry, r));
}
function b5(e, t, n, i) {
  const r = new bn();
  r.setAttribute("position", new Ht(new Float32Array(e), 3));
  const s = new ze({
    color: np(t, i),
    transparent: !0,
    opacity: Ov[t],
    side: xn,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new pe(r, s);
}
function w5(e, t, n) {
  const i = new bn();
  i.setAttribute("position", new Ht(new Float32Array(e), 3));
  const r = new ki(
    new Ks(i, 1),
    new Tt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function v5(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new bn();
  o.setAttribute("position", new Ht(new Float32Array(s), 3));
  const a = new he(), l = new ki(o, new Tt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new ki(
    o,
    new Tt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new pe(new Ii(1, 12, 8), new ze({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const jo = { color: Ce.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function k5(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new pe(new Ii(1, 12, 8), new ze({ ...jo, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new dt(new hn().setPositions(l), new _t({ ...jo, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new bn();
  o.setAttribute("position", new Ht(e.slice(), 3));
  const a = new pe(o, new ze({ ...jo, opacity: s, side: xn, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function M5(e, t, n) {
  const i = new he(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new dt(new hn().setPositions(a), new _t({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, pn() ? 10135221 : 4871523, 1.75, 1), r(o, Ce.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Xa(e[a].toArray(), "fail", n, Ce));
  return i;
}
function T5(e, t, n, i) {
  const r = new he();
  if (e.length === 0) return r;
  const s = new Ii(1, 12, 8), o = new ze({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new pe(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new bn();
    c.setAttribute("position", new Ht(new Float32Array([...a, ...l]), 3));
    const u = new ki(
      c,
      new Tt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function Xa(e, t, n, i) {
  const r = new ze({ color: np(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new pe(new Ii(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const S5 = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function fe(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), S5(n.material));
  });
}
function Is(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function up(e, t, n, i = new Un()) {
  if ("axis" in e) {
    const r = new R(...e.origin);
    return i.makeRotationAxis(new R(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function A5(e, t) {
  const n = new Un();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? Is(t.track, i) : -1;
    t && r >= 0 ? up(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function uo(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function C5(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(uo) ? "mm" : "°";
}
function N5(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && uo(a)) {
    const l = a[0], c = a[a.length - 1], u = new R(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), h = n.clone().project(r), m = new ut((d.x - h.x) * s / 2, (h.y - d.y) * o / 2);
    if (m.length() > 2) return m.setLength(Math.max(48, m.length()));
  }
  return new ut(Math.min(260, s * 0.45), 0);
}
function P5(e, t) {
  const n = vu(e, t.children.filter((i) => !Ke(i.name)));
  return n.path.length ? n : vu(e, t.children);
}
function vu(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((m) => "axis" in e ? Is(e, m) >= 0 : Is(e, m) === o), l = a.flatMap((m) => {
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
      uo(m) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((x) => x.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((x, b) => b.distanceTo(c) > x.distanceTo(c) ? b : x)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((m, p) => u.clone().applyMatrix4(up(e, p, o))), h = d.reduce((m, p, g) => g ? m + p.distanceTo(d[g - 1]) : 0, 0);
    (!r || h > r.far) && (r = { path: d, far: h, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function E5(e, t, n, i) {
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
const D5 = (e) => "matrices" in e && e.matrices.every(uo);
function L5({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = I({ handle: null, tag: null }), o = I(null), a = I(!1), [l, c] = F(!1), u = () => {
    o.current = null, c(!1);
  }, d = (x) => (b) => {
    s.current[x] = b, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, h = D5(t), m = C5(t), p = t.positions[n] !== t.at, g = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
  return /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f(
      "button",
      {
        ref: d("handle"),
        type: "button",
        tabIndex: -1,
        "aria-hidden": "true",
        "data-motion": t.name,
        title: h ? "Drag to slide it" : "Drag to swing it",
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
          const w = E5(i(), b.frame, x.clientX - v.left + b.dx, x.clientY - v.top + b.dy);
          w !== b.frame && (b.frame = w, a.current = !0, r(w));
        },
        onPointerUp: (x) => {
          a.current && x.stopPropagation(), u();
        },
        onWheel: (x) => x.currentTarget.parentElement?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", x.nativeEvent)),
        onLostPointerCapture: u,
        onPointerCancel: u,
        children: /* @__PURE__ */ f("span", { className: "grid size-[18px] place-items-center rounded-full border border-panel-edge bg-ground text-ink-soft shadow-[var(--shadow-control)] transition-colors group-hover:border-ink group-hover:text-ink group-active:border-ink group-active:text-ink pointer-coarse:size-6", children: /* @__PURE__ */ f("svg", { width: "12", height: "12", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ f("path", { d: h ? "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" : "M2.6 12.6C5.6 7.2 14.4 7.2 17.4 12.6M2.2 8.6L2.6 12.6L6.5 12M17.8 8.6L17.4 12.6L13.5 12" }) }) })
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
const Qa = 5e3, Wo = 1e4, _o = /* @__PURE__ */ new WeakMap();
function Jn(e) {
  if (_o.has(e)) return _o.get(e);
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
  return _o.set(e, n), n;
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
function dp(e) {
  const t = e.length, n = e.reduce((p, g) => p + g[0], 0) / t, i = e.reduce((p, g) => p + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [p, g] of e) {
    const [x, b] = [p - n, g - i], v = x * x + b * b;
    r += x * x, s += x * b, o += b * b, a += x * v, l += b * v;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [u, d] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], h = Math.sqrt(u * u + d * d + (r + o) / t), m = Math.max(...e.map(([p, g]) => Math.abs(Math.hypot(p - n - u, g - i - d) - h)));
  return { x: u + n, y: d + i, r: h, off: m };
}
function R5(e) {
  const t = e.length / 9;
  if (t > Qa) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let M = 0; M < t; M++) {
    const [A, E, N] = [je(e, M * 3), je(e, M * 3 + 1), je(e, M * 3 + 2)], P = E.sub(A).cross(N.sub(A));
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
  let [d, h] = [1 / 0, -1 / 0];
  for (let M = 0; M < t * 3; M++) {
    const A = je(e, M);
    u.push([A.dot(l), A.dot(c)]), d = Math.min(d, A.dot(o)), h = Math.max(h, A.dot(o));
  }
  const m = dp(u);
  if (!m || m.off > 5e-3 + m.r * 5e-4) return null;
  const p = [...new Set(u.map(([M, A]) => Math.round(Math.atan2(A - m.y, M - m.x) * 18e3 / Math.PI) / 100))].sort((M, A) => M - A);
  if (p.length < 4) return null;
  const g = p.map((M, A) => (p[(A + 1) % p.length] - M + 360) % 360 || 360).sort((M, A) => A - M), x = g[0] < 60 && g[0] < g[1] * 1.8, b = je(e, 0).add(je(e, 1)).add(je(e, 2)).divideScalar(3), v = l.clone().multiplyScalar(m.x).addScaledVector(c, m.y), w = b.sub(v);
  return w.addScaledVector(o, -w.dot(o)), { axis: o, foot: v, radius: m.r, hollow: n[0].dot(w) < 0, lo: d, hi: h, turn: x ? 360 : 360 - g[0], step: x ? g[0] : g[1] };
}
function Yn(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Qa ? null : R5(Kn(e, t.faces[n]))), t.round.get(n);
}
const fp = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, Ye = (e) => [e.x, e.y, e.z], ct = (e) => `${Math.round(e.x * Wo)},${Math.round(e.y * Wo)},${Math.round(e.z * Wo)}`;
function hp(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [je(e, n * 3), je(e, n * 3 + 1), je(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(ct);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function Fs([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function V5(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const h of e) for (const m of h) n.set(ct(m), [...n.get(ct(m)) ?? [], h]);
  const i = (h, m) => {
    const p = (n.get(ct(h)) ?? []).filter((b) => b !== m);
    if (p.length !== 1) return null;
    const [g, x] = p[0];
    return ct(g) === ct(h) ? [g, x] : [x, g];
  }, r = ([h, m]) => m.clone().sub(h).normalize(), s = (h, m) => Math.acos(Math.max(-1, Math.min(1, r(h).dot(r(m))))) * 180 / Math.PI, o = ([h, m]) => h.distanceTo(m), a = ([h, m]) => [m, h], l = [t, a(t)].some((h) => {
    const m = i(h[1], t);
    return !!m && s(h, m) > 0.3 && s(h, m) < 25 && o(m) < o(h) * 3 && o(h) < o(m) * 3;
  }), c = (h) => {
    const m = [];
    let p = t, g = h;
    for (let x = 0; x < e.length; x++) {
      const b = (n.get(ct(g[1])) ?? []).filter((M) => M !== p), v = i(g[1], p);
      if (!v || b[0] === t) break;
      const w = s(g, v);
      if (l ? w > 25 || o(v) > o(g) * 3 : w > 0.5) break;
      m.push(v[1]), p = b[0], g = v;
    }
    return m;
  }, u = c(t);
  return { points: l && u.length > 0 && ct(u[u.length - 1]) === ct(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const Ln = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...Ye(e[n]), ...Ye(t), ...Ye(t)]) : [0, 1, 2].flatMap(() => Ye(e[0]))), ku = (e) => e[0].distanceTo(e[e.length - 1]);
function Ri(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: Ye(n.clone().applyMatrix4(e.matrix)), normal: Ye(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (b) => Ye(b.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: Ln([n]) }), h = Jn(o);
  if (!h) return d();
  const m = h.of[t];
  if (m === void 0 || h.faces[m].length > Qa) return d();
  const p = Kn(o, h.faces[m]);
  if (r > 0) {
    let b = null;
    h.border.has(m) || h.border.set(m, hp(p));
    const v = h.border.get(m);
    for (const w of v) {
      const M = Fs(w, n).distanceTo(n);
      M <= r && (!b || M < b.far) && (b = { line: w, far: M });
    }
    if (b) {
      const { points: w, curved: M } = V5(v, b.line), A = [w[0], w[w.length - 1]].find((Y) => Y.distanceTo(n) <= r), E = ct(w[0]) === ct(w[w.length - 1]);
      if (A && !E && ku(w) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(A) }, mesh: e, shape: Ln([A]) };
      if (!M) return { feature: { ...c, kind: "edge", length: ku(w) }, mesh: e, shape: Ln(w) };
      const [N, P, S] = [w[0], w[Math.floor(w.length / 3)], w[Math.floor(w.length * 2 / 3)]], T = P.clone().sub(N).cross(S.clone().sub(N)).normalize(), V = P.clone().sub(N).normalize(), j = new R().crossVectors(T, V), U = T.lengthSq() ? dp(w.map((Y) => [Y.dot(V), Y.dot(j)])) : null, ae = w.every((Y) => Math.abs(Y.clone().sub(N).dot(T)) < 0.01), z = Math.max(...w.slice(1).map((Y, _) => Y.distanceTo(w[_]))), ee = w.slice(1).reduce((Y, _, H) => Y + _.distanceTo(w[H]), 0);
      if (U && ae && U.off < 5e-3 + U.r * 5e-4) {
        const Y = V.clone().multiplyScalar(U.x).addScaledVector(j, U.y).addScaledVector(T, N.dot(T)), _ = U.r - Math.sqrt(Math.max(0, U.r ** 2 - (z / 2) ** 2));
        return {
          feature: { ...c, kind: E ? "rim" : "arc", across: U.r * 2, axis: Ye(T.transformDirection(e.matrix)), center: u(Y), slack: _ },
          mesh: e,
          shape: Ln(w)
        };
      }
      return { feature: { ...c, kind: "arc", length: ee, slack: z / 8 }, mesh: e, shape: Ln(w) };
    }
  }
  const g = Yn(o, h, m);
  if (g) {
    const b = h.faces.flatMap((E, N) => {
      const P = Yn(o, h, N);
      return P && fp(g, P) && P.lo < g.hi - 0.01 && P.hi > g.lo + 0.01 ? [{ i: N, other: P }] : [];
    }), w = Math.min(360, b.reduce((E, N) => E + N.other.turn, 0)) > 350, [M, A] = [Math.min(...b.map((E) => E.other.lo)), Math.max(...b.map((E) => E.other.hi))];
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
      shape: b.length > 1 ? Kn(o, b.flatMap((E) => h.faces[E.i])) : p
    };
  }
  let x = !0;
  for (let b = 0; x && b < p.length / 3; b++) x = Math.abs(je(p, b).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: x ? "face" : "curved", slack: x ? 0 : 0.1 }, mesh: e, shape: p };
}
function I5({ feature: e, mesh: t }) {
  const n = new R(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: Ln([n]) };
}
function F5(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = Jn(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = Yn(o.geometry, l, u);
      if (!d?.hollow) return;
      const h = a.direction.dot(d.axis);
      if (Math.abs(h) < 0.05) return;
      const m = h < 0 ? d.hi : d.lo, p = (m - a.origin.dot(d.axis)) / h;
      if (p <= 0 || n && p >= n.far) return;
      a.at(p, new R()).sub(d.foot).addScaledVector(d.axis, -m).length() < d.radius && (n = { mesh: o, triangle: c[0], far: p });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new R()).applyMatrix4(i.mesh.matrix.clone().invert()), s = Ri(i.mesh, i.triangle, r, new R(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: Ye(e.direction.clone().negate()) } }, far: i.far } : null;
}
function O5(e, t) {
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
      const h = Kn(o.geometry, c.slice(0, 1)), m = je(h, 0).add(je(h, 1)).add(je(h, 2)).divideScalar(3), p = Ri(o, c[0], m, new R(0, 0, 1), 0);
      a.faces.forEach((x, b) => {
        const v = Yn(o.geometry, a, b);
        v && fp(d, v) && v.lo < d.hi - 0.01 && v.hi > d.lo + 0.01 && l.add(b);
      });
      const g = Math.max(p.feature.length, r) < Math.min(p.feature.length, r) * 1.5;
      p.feature.kind === n && g && s.push(p);
    });
  }
  return s.length ? s : [e];
}
const B5 = new R(), z5 = new R();
function $5(e, t, n, i) {
  const r = t.clone().sub(e), s = i.clone().sub(n), o = e.clone().sub(n), [a, l, c] = [r.lengthSq(), s.lengthSq(), s.dot(o)], u = (m) => Math.max(0, Math.min(1, m));
  let [d, h] = [0, 0];
  if (a < 1e-12) h = l < 1e-12 ? 0 : u(c / l);
  else {
    const m = r.dot(o);
    if (l < 1e-12) d = u(-m / a);
    else {
      const p = r.dot(s), g = a * l - p * p;
      d = g > 1e-12 ? u((p * c - m * l) / g) : 0, h = (p * d + c) / l, h < 0 ? (h = 0, d = u(-m / a)) : h > 1 && (h = 1, d = u((p - m) / a));
    }
  }
  return [r.multiplyScalar(d).add(e), s.multiplyScalar(h).add(n)];
}
function Mu(e, t, n) {
  const i = n.getNormal(new R());
  if (!i.lengthSq()) return null;
  const [r, s] = [B5.copy(e).sub(n.a).dot(i), z5.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function j5(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const u = l.distanceTo(c);
    u < (s?.far ?? n) && (s = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) o(...$5(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [Mu(i[l], i[(l + 1) % 3], t), Mu(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new R()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new R()), l);
  return s;
}
function Tu(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => je(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Td(r, s, o), lo: Ye(a), hi: Ye(l) };
  });
}
const Su = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function W5(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Tu(e.shape, e.mesh.matrix), Tu(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Su(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Su(a, c) >= o.far ** 2 || (o = j5(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: Ye(o.from), to: Ye(o.to) };
}
function _5(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new R(...i.at).distanceTo(new R(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = o ? { mm: s, from: i.at, to: r.at } : W5(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new R(...i.axis);
    if (Math.abs(c.dot(new R(...r.axis))) > 0.9999) {
      const u = new R(...r.center).sub(new R(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const U5 = 20, H5 = 40, Au = 1.8, G5 = 60, Uo = (e) => [e.x, e.y, e.z];
function Cu(e, t, n, i) {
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
function q5(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new R(), new R(), new R()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? Jn(t.geometry)?.of : void 0;
    for (let h = 0; h < c.count / 3; h++) {
      if (d && d[h] === d[n]) continue;
      a.forEach((v, w) => v.fromBufferAttribute(u, c.getX(h * 3 + w)));
      const m = a.filter((v) => !o(v, r) && !o(v, s));
      if (m.length !== 1) continue;
      const p = r.clone().add(s).multiplyScalar(0.5), g = Cu(t, n, i, p), x = Cu(l, h, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), p);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(x.normal)))) * 180 / Math.PI >= (g.sure && x.sure ? U5 : H5) && m[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function K5(e, t, n, i, r, s) {
  const o = Jn(t.geometry);
  if (!o) return null;
  const a = (p, g, x, b = !1) => ({
    found: x,
    spot: { id: `${t.uuid}:${x.shape.slice(0, 9).join()}`, kind: p, at: Uo(g), normal: Uo(r), shown: Uo(g.clone().applyMatrix4(t.matrix)), tight: b }
  }), l = Ri(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let p = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [x, b] = [0, 3].map((M) => new R().fromArray(l.shape, g + M)), v = Fs([x, b], i), w = v.distanceTo(i);
      (!p || w < p.far) && (p = { at: v, a: x, b, far: w });
    }
    if (p && q5(e, t, n, r, p.a, p.b)) return a("round", p.at, l);
  }
  const c = Ri(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = hp(Kn(t.geometry, u)), h = (p) => d.reduce((g, x) => Math.min(g, Fs(x, p).distanceTo(p)), 1 / 0);
  if (h(i) >= Au) return a("hole", i.clone(), c);
  const m = Math.ceil(u.length / G5);
  for (let p = 0; p < u.length; p += m) {
    const [g, x, b] = [0, 3, 6].map((v) => new R().fromArray(c.shape, p * 9 + v));
    if (h(g.add(x).add(b).divideScalar(3)) >= Au) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function v6(e, t, n) {
  const i = new Qo().setFromQuaternion(new Pr().setFromUnitVectors(new R(0, 0, 1), new R(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const Y5 = 2;
function X5(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new R(), new R(), new R()];
  for (const h of e) {
    h.updateMatrix();
    const m = h.geometry.getAttribute("position"), p = h.geometry.index, g = p ? p.count : m.count;
    for (let x = 0; x < g; x += 3) {
      let b = 0;
      for (let v = 0; v < 3; v++) {
        const w = l[v].fromBufferAttribute(m, p ? p.getX(x + v) : x + v).applyMatrix4(h.matrix).dot(r) - o;
        if (w > 0.02) return null;
        w > -0.02 && b++;
      }
      if (b === 3) for (const v of l) a.push(v.x, v.y, v.z);
    }
  }
  if (Q5(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let h = 0; h < a.length; h += 3) new R(a[h], a[h + 1], a[h + 2]).applyMatrix4(c).toArray(u, h);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function Q5(e, t) {
  if (!e.length) return !0;
  const n = new R().crossVectors(t, Math.abs(t.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), i = new R().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new R(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * s + u.dot(i) * o;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < Y5) return !0;
  }
  return !1;
}
function Nu(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function Z5(e, t, n) {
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
    const [g, x] = p.map(([v, w]) => ({ clientX: v * innerWidth, clientY: w * innerHeight }));
    if (m) {
      if (![g, x].every((v) => document.elementFromPoint(v.clientX, v.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const b = Nu(g, x);
    a && !m && l(a, b), a = b;
  }
  window.addEventListener("nurb-touch", c, r);
  function u(h) {
    if (!t.enabled || t.hasTouchPair()) return;
    const m = h.targetTouches;
    if (m.length !== 2) {
      s = null;
      return;
    }
    h.preventDefault(), n();
    const p = Nu(m[0], m[1]);
    s && h.type === "touchmove" && l(s, p), s = p;
  }
  function d(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: m, clientY: p, scale: g } = h, x = { x: m, y: p, span: g };
    h.type === "gesturechange" && o && !s && l(o, x), o = h.type === "gestureend" ? null : x;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, u, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, d, r);
  return () => i.abort();
}
class J5 extends $m {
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
const Pu = 0.9, Eu = 2.4, ek = 1.6, tk = 1.5, Du = 300, nk = 1e3, Rn = [], ik = [0, 0, 0, 0, 0, 0], pp = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let Ge = null, Za = -1 / 0, Lu = 0, mp = -1 / 0;
const Ja = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return Rn.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, el = () => performance.now() - mp < nk || !!document.querySelector("dialog[open], [aria-modal='true']");
function Ru(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (mp = performance.now());
}
function k6({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Lu;
  Lu = t, e.some((s) => s) && (Za = performance.now());
  const r = Ja();
  if (!r || el()) {
    Ge = null;
    return;
  }
  Ge = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** tk * n), steps: pp, at: performance.now() } : null, Ge && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function M6(e, t = 1) {
  Za = performance.now();
  const n = Ja();
  if (!n || el()) return;
  const i = (s) => (Ge?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  Ge = { axes: ik, steps: r, at: performance.now() }, n.wake();
}
function rk(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  Rn.length || window.addEventListener("keydown", Ru, !0), Rn.push(i);
  const s = (o) => {
    performance.now() - Za > Du || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!Ge && !r) return !1;
      const o = performance.now();
      if (Ge && (o - Ge.at > Du || el()) && (Ge = null), !Ge || !t.enabled || Ja() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , h], steps: m } = Ge;
      Ge = { ...Ge, steps: pp };
      const p = t.domElement.clientHeight;
      return t.push(
        (l * Pu * a + m.right) * p,
        (u * Pu * a + m.sink) * p,
        -(h * Eu * a + m.twist),
        d * Eu * a + m.tip,
        Math.exp(c * ek * a + m.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), Rn.splice(Rn.indexOf(i), 1), !Rn.length && (window.removeEventListener("keydown", Ru, !0), Ge = null);
    }
  };
}
const zt = 8;
function ok(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (m) => Math.max(zt, Math.min(m, n.width - zt - t.width)), a = e.top - s - zt, l = n.height - e.bottom - s - zt, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, h = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(zt, n.height - e.top + s) } : { top: Math.max(zt, e.bottom + s) },
    maxWidth: n.width - 2 * zt,
    maxHeight: Math.max(0, Math.min(h, n.height - 2 * zt))
  };
}
function gp(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  qe(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [h, m] = [d.maxWidth, d.maxHeight].map((x) => parseFloat(x) || 1 / 0), p = ok(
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
const sk = se.out;
function tl({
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
  onOpenChange: h,
  filter: m
}) {
  const [p, g] = F(!1), [x, b] = F(""), v = I(null), w = I(null), M = I(null), A = rt(), E = I(h);
  E.current = h, O(() => {
    E.current?.(p), p || b("");
  }, [p]);
  const N = x.trim().toLowerCase(), P = N ? t.filter((S) => typeof S.label == "string" && S.label.toLowerCase().includes(N)) : t;
  return gp(w, M, p, { align: n, above: i, gap: r }), qe(() => {
    const S = w.current, T = p && m ? S?.querySelector("[aria-checked=true]") : null;
    S && T && T.offsetTop + 3 * T.offsetHeight > S.clientHeight && (S.scrollTop = T.offsetTop - (S.clientHeight - T.offsetHeight) / 2);
  }, [p]), O(() => {
    if (!p) return;
    const S = (V) => {
      const j = V.target;
      !v.current?.contains(j) && !w.current?.contains(j) && g(!1);
    }, T = (V) => {
      V.key === "Escape" && (g(!1), M.current?.focus());
    };
    return document.addEventListener("pointerdown", S), document.addEventListener("keydown", T), () => {
      document.removeEventListener("pointerdown", S), document.removeEventListener("keydown", T);
    };
  }, [p]), /* @__PURE__ */ k("div", { ref: v, className: q("relative", s), children: [
    /* @__PURE__ */ f(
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
            const T = Vu(w.current)[0];
            if (!T) return;
            S.preventDefault(), T.focus({ preventScroll: !0 });
          }
        },
        className: q(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (a ? "rounded-full" : "size-5"),
          !a && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(p) : /* @__PURE__ */ f(J, { name: "dots" })
      }
    ),
    bp(
      /* @__PURE__ */ f(_e, { children: p ? /* @__PURE__ */ k(
        xp,
        {
          id: A,
          ref: w,
          onKeyDown: (S) => {
            const T = Vu(w.current);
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
              /* @__PURE__ */ f(J, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ f(
                "input",
                {
                  ref: ak,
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
            m && P.length === 0 ? /* @__PURE__ */ f("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ f(
              Os,
              {
                items: P,
                onPick: (S) => {
                  S.onSelect(), S.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ f("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ f(
              Os,
              {
                items: c,
                onPick: (S) => {
                  S.onSelect(), g(!1);
                }
              }
            ) }) : null,
            l ? /* @__PURE__ */ f("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-raised px-3 py-2 text-caption text-muted", children: l }) : null
          ]
        }
      ) : null })
    )
  ] });
}
function yp() {
  const [e, t] = F(null), [n, i] = F(), r = I(null), s = rt();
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
  }, a = bp(
    /* @__PURE__ */ f(_e, { children: e ? /* @__PURE__ */ f(
      xp,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ f(
          Os,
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
function Os({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ f(K, { children: e.map((i, r) => /* @__PURE__ */ k(Gs, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ k(K, { children: [
      r > 0 ? /* @__PURE__ */ f("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ f("div", { className: "flex h-6 items-center px-3 text-caption font-medium text-faint", children: i.section })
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
          n ? /* @__PURE__ */ f("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ f(J, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ f(J, { name: i.icon }) : null,
          /* @__PURE__ */ f("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ f("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function xp({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = dx();
  return /* @__PURE__ */ f(
    G.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Q.tick, ease: sk },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function ak(e) {
  e?.focus({ preventScroll: !0 });
}
const Vu = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function bp(e) {
  return typeof document < "u" ? Cd(e, document.body) : e;
}
const Oe = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, wp = Object.keys(Oe);
function Nn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = Oe[e].map((d, h) => d + a * n[h] + l * i[h]), u = wp.filter((d) => Oe[d].some((h, m) => h && h === c[m])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const lk = [
  Nn("Front", "rotateY(0deg)", Oe.Right, Oe.Top),
  Nn("Right", "rotateY(90deg)", Oe.Back, Oe.Top),
  Nn("Back", "rotateY(180deg)", Oe.Left, Oe.Top),
  Nn("Left", "rotateY(-90deg)", Oe.Front, Oe.Top),
  Nn("Top", "rotateX(90deg)", Oe.Right, Oe.Back),
  Nn("Bottom", "rotateX(-90deg)", Oe.Right, Oe.Front)
];
function ck(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function uk({ onSave: e, onClose: t }) {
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
        /* @__PURE__ */ f("label", { htmlFor: "view-name", className: "text-caption text-muted", children: "Name this view" }),
        /* @__PURE__ */ f(
          "input",
          {
            id: "view-name",
            ref: dk,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ f("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ k("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ f(we, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ f(we, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const dk = (e) => e?.focus({ preventScroll: !0 });
function fk({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = F(""), [c, u] = F(!1), d = n.find((h) => h.name === i);
  return /* @__PURE__ */ k(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (h) => h.stopPropagation(),
      onPointerUp: (h) => h.stopPropagation(),
      onPointerMove: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ f("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ f("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: lk.map(({ name: h, rotation: m, cells: p }) => /* @__PURE__ */ f(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${m} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: p.map(({ label: g, direction: x, center: b }) => /* @__PURE__ */ f(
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
                children: b && /* @__PURE__ */ f("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: h })
              },
              g
            ))
          },
          h
        )) }) }),
        /* @__PURE__ */ k("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ f("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ f(
            tl,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ f(J, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64",
              items: [
                ...n.map((h) => ({ label: h.name, section: "Saved views", checked: h === d, onSelect: () => r?.(h) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => u(!0) }] : [],
                ...d && o ? [{ label: `Remove ${d.name}`, onSelect: () => {
                  o(d.name);
                } }] : [],
                ...wp.map((h, m) => ({ label: h, separated: m === 0 && (n.length > 0 || !!s), onSelect: () => t(Oe[h]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ f(uk, { onSave: s, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const hk = (e, t) => Math.min(e / 5, t / 110);
function pk(e, t, n) {
  const i = e.diameter / 2, r = hk(i, n);
  return [-1, 1].map((s) => {
    const o = new R().setComponent(e.axis, s), a = new pe(
      new Tm(i - r / 2, i + r / 2, 96),
      new ze({
        toneMapped: !1,
        color: 1517367,
        side: xn,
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
const mk = 5088255, Bs = () => pn() ? 7189503 : 2847945, zs = 9226495, Iu = 1.5, en = Math.PI / 180, gk = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function yk({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Ii(t / 2, 24, 16);
  if (e === "cylinder") return new Sm(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new ut(c, u));
    return new Am(l, 40).rotateX(Math.PI / 2);
  }
  return new Md(t, n, i);
}
function vp(e) {
  let t = [new R()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new R(...i), o)));
  return t;
}
function $s(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new he(), r = new he(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new ze({ color: mk, opacity: n, ...s }), a = new _t({ color: t ? zs : Bs(), linewidth: Iu, ...s }), l = new _t({ color: t ? zs : Bs(), linewidth: Iu, ...s, opacity: 0.4 }), { motion: c } = e, u = new he();
  if (c?.kind === "hinge") {
    const d = new Pr().setFromAxisAngle(new R(...gk[c.axis]), c.angle * en), h = new R(...c.at);
    u.quaternion.copy(d), u.position.copy(h).sub(h.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], m = new Un().makeRotationFromEuler(new Qo(d.rotate[0] * en, d.rotate[1] * en, d.rotate[2] * en, "XYZ")).multiply(new Un().makeRotationFromEuler(new Qo(h[0] * en, h[1] * en, h[2] * en))).setPosition(...d.at), p = yk(d).applyMatrix4(m), g = new hn().fromEdgesGeometry(new Ks(p, 25));
    for (const x of vp(d)) {
      const b = new pe(p, o), v = new dt(g, a);
      if (b.position.copy(x), v.position.copy(x), b.renderOrder = 3, v.renderOrder = 4, r.add(b, v), c?.moves.includes(d.label)) {
        const w = new dt(g, l);
        w.position.copy(x), w.renderOrder = 4, u.add(w);
      }
    }
  }
  return i.add(r, u), i;
}
function Gr(e) {
  return e.updateWorldMatrix(!0, !0), new pt().setFromObject(e.children[0]);
}
function xk(e) {
  e.traverse((t) => {
    t instanceof dt && t.material.color.getHex() !== zs && t.material.color.setHex(Bs());
  });
}
function bk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => vp(o).map((a) => a.add(new R(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new R()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const wk = ["x", "y", "z"], vk = 0.25;
function kp(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new R());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function kk(e, t) {
  const n = [], i = new Td(), r = new R();
  for (const s of e.children) {
    if (!s.isMesh || Ke(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const u = (h) => a ? a.getX(c + h) : c + h;
      i.setFromAttributeAndIndices(o.position, u(0), u(1), u(2));
      const d = [i.a, i.b, i.c];
      if (!d.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of d) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new bn().setAttribute("position", new Ht(new Float32Array(n), 3)) : null;
}
function Mk(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = kp(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new R()).toArray(),
      at: l.getCenter(new R()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: wk[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new he().add(
    $s({ shapes: i, motion: null }, !1, vk),
    $s({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = kk(t, l);
    if (!u) continue;
    const d = new pe(u, new ze({ color: 5088255, opacity: 0.45, side: xn, ...a })), h = new dt(
      new hn().fromEdgesGeometry(new Ks(u)),
      new _t({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, h.renderOrder = 4;
    for (const m of [d, h]) m.position.setComponent(l.axis, c * l.travel);
    o.add(d, h);
  }
  return o;
}
const Fu = 2.25;
class Tk {
  constructor() {
    this.mask = new Cm(1, 1, { samples: 4 }), this.flat = new ze({ color: 16777215 }), this.pieces = new Zo(), this.screen = new Zo(), this.eye = new Nm(-1, 1, 1, -1, 0, 1), this.ink = new Sd({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new ut() }, color: { value: new St() } },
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
    }), this.screen.add(new pe(new Qr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new ut());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(Fu * t.getPixelRatio() / s.x, Fu * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const o of i) {
      const a = new pe(o.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(o.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const Sk = 0.42, Ak = 1.75, Ck = new R(0.4, -0.9, 2.9).normalize();
class Nk {
  constructor(t) {
    this.scene = t, this.lamp = new Pm(16777215, Ak), this.ground = new pe(
      new Qr(1, 1),
      new Em({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = Sk, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = Dm, t.shadowMap.enabled = !0, t.shadowMap.type = Lm, t.shadowMap.autoUpdate = !1;
    const n = new Rm(t), i = new jm();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new R()), r = n.getSize(new R()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(Ck, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(pn() ? 0 : 2046556), this.ground.material.opacity = pn() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let qr = null;
function Pk() {
  const e = qr;
  if (qr = null, e && !e.getContext().isContextLost()) return e;
  e && Mp(e);
  const t = document.createElement("canvas");
  t.addEventListener("webglcontextrestored", (i) => {
    n.getContext().isContextLost() && i.stopImmediatePropagation();
  });
  const n = new Vm({ canvas: t, antialias: !0, stencil: !0 });
  return n;
}
function Ek(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), qr ? Mp(e) : qr = e;
}
function Mp(e) {
  e.forceContextLoss(), e.dispose();
}
const Ou = { x: new R(1, 0, 0), y: new R(0, 1, 0), z: new R(0, 0, 1) }, Dk = 0.07, Lk = 0.32, Bu = 2e-3;
function Rk(e, t, n) {
  const i = new St(e), r = ap(i), s = new pe(
    new Qr(1, 1),
    new Sd({
      side: xn,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new St(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: Im,
      stencilFail: go,
      stencilZFail: go,
      stencilZPass: go
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class Vk {
  constructor(t) {
    this.plane = t, this.group = new he(), this.on = !1, this.away = new Ad(), this.caps = [], this.drawn = [], this.frame = new dt(new hn(), new _t({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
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
        for (const d of x5(c, this.plane)) this.follow(d, c, r);
        this.follow(new pe(c.geometry, new ze({ color: o, opacity: Dk, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof dt);
        u && this.follow(new dt(u.geometry, new _t({ color: u.material.color, linewidth: 1, opacity: Lk, ...i })), c, 3);
      }
      const l = Rk(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - Bu, Math.max(Bu, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(Ou[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: h } of this.drawn) h.visible = d.visible;
    const l = n.getSize(new R()).length(), c = n.getCenter(new R());
    for (const d of this.caps)
      d.scale.set(l, l, 1), d.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, d.position), d.lookAt(d.position.clone().sub(this.plane.normal));
    const u = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new hn().setPositions(u.flatMap((d, h) => [...d.toArray(), ...u[(h + 1) % 4].toArray()]));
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
    const r = this.box.max[this.axis] - this.box.min[this.axis] || 1, s = (h) => {
      const m = h.clone().project(t);
      return { x: (m.x + 1) / 2 * n, y: (1 - m.y) / 2 * i, z: m.z };
    }, o = this.corners(), a = o.map((h, m) => h.clone().lerp(o[(m + 1) % 4], 0.5)).map((h) => ({ p: h, at: s(h) })).filter(({ at: h }) => h.z <= 1).sort((h, m) => m.at.x - m.at.y / 2 - (h.at.x - h.at.y / 2))[0];
    if (!a) return null;
    const l = s(a.p.clone().addScaledVector(Ou[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function Ik({ ref: e, section: t, onSection: n, spot: i }) {
  const r = I(null), s = () => {
    r.current = null;
  };
  return /* @__PURE__ */ f(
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
      children: /* @__PURE__ */ f("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ f("path", { d: "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" }) })
    }
  );
}
const Tp = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function Fk(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * Tp(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function Sp(e, t, n) {
  const i = new R(...e.at), r = new R(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Tp(n))), target: t.localToWorld(i) };
}
const Ap = 1e6, zu = 10, Ok = 42, Bk = 4e3, zk = Math.PI / 12, $u = 1.8, $k = 2, ju = 0.9, jk = 320, Gi = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function fo(e, t) {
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
const Wu = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, _u = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function Wk(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), s = n.unschedule ?? ((m) => cancelAnimationFrame(m)), o = t ? Wu(t) : [], a = e ? Wu(e) : [];
  for (const m of o)
    m.material.transparent = !0, m.material.opacity = 0;
  for (const m of a)
    m.material.transparent = !0, m.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let u = 0, d = !0;
  const h = () => {
    if (u = 0, !d) return;
    const m = Math.min(1, (i() - l) / c);
    for (const p of o) p.material.opacity = p.opacity * m;
    for (const p of a) p.material.opacity = p.opacity * (1 - m);
    if (n.render(), m < 1) {
      u = r(h);
      return;
    }
    d = !1, _u(o), n.onDone();
  };
  return u = r(h), () => {
    d && (d = !1, u && s(u), _u(o));
  };
}
const _k = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), Uk = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function nl(e, t, n) {
  if (!e.controls) return !1;
  const i = new R().fromArray(t.position), r = new R().fromArray(t.target);
  if (!rp(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new R()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), op(e.camera, n);
}
function Cp(e, t) {
  return !e.controls || !rp(e.camera.position, e.controls.target, t) ? !1 : op(e.camera, t);
}
function tn(e, t) {
  e.plate && (e.scene.remove(e.plate), fe(e.plate), e.plate = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? Gk(e) : null, i = e.floorGrid && n === null ? t ?? qk(e) : null;
  e.plateSize = i, n !== null && (e.plate = jv(n, e.pitch), e.plate.position.z = e.part ? Hk(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = $v(i, e.pitch), e.keptClear && e.plate.add(Wv(e.keptClear)), e.scene.add(e.plate));
}
function Hk(e) {
  const t = new pt();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function Gk(e) {
  const { min: t, max: n } = e.part ? new pt().setFromObject(e.part) : Gr(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function qk(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new pt().setFromObject(e.part) : Gr(e.sketch)).getSize(new R()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Ho(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && cp(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, ei(e), js(e);
}
function Go(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Hr(e.part, e.previewing) : null;
  A5(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  ei(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = Hr(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    on(e, l), n.onSection?.(l);
  }
  e.render();
}
function Ar(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (fe(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = il(e, i);
  o.length && e.trail.add(M5(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], u = (i.marks ?? []).filter((d) => d.kind === l).sort((d, h) => Math.abs(d.at - c) - Math.abs(h.at - c))[0];
    u && e.trail.add(Xa(u.where, a === "catch" ? "warn" : "fail", s * 1.2, Ce));
  }
  e.render(!0);
}
function il(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, P5(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function Np(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), il(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Kr = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function Uu(e, t) {
  !e.controls || !e.part || (e.leaving = Kr(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Kr(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function Hu(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Kr(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? Sp(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new R(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), Yr(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const rl = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new he();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(k5(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function Pp(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (fe(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(rl(e, i));
      const n = t?.gap;
      n && e.ruler.add(T5([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Ce));
    }
    e.render(!0);
  }
}
function Ep(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (fe(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(rl(e, n));
    }
    e.render(!0);
  }
}
function rn(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, fe(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(rl(e, t, !0))), e.render(!0));
}
function Gu(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, Pp(e, null), Ep(e, null), rn(e, null), Ar(e, void 0, !1);
}
const Kk = 1.1;
function vi(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new R(), added: 0 };
}
function js(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, vi(e), e.explode) {
    const t = Hr(e.part), n = t.getCenter(new R()).sub(e.box.getCenter(new R())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new zm()).radius / Math.sin(r) * Kk, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function ol(e) {
  e.controls && (e.keptClear && e.plateSize ? qv(e.camera, e.controls, e.plateSize) : e.part && i5(e.part) ? Gv(e.camera, e.controls, e.part, e.box) : qn(e.camera, e.controls, e.box));
}
function qu(e, t) {
  if (!e.part) return;
  vi(e), e.explode && cp(e.part, 0), e.box = y5(e.part, !!e.keptClear), e.size = e.box.getSize(new R()).length(), e.quiet = !0, (e.framed ? Cp(e, e.box) : t && nl(e, t, e.box)) || ol(e), e.quiet = !1, e.framed = !0;
}
function Ku(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, qn(e.camera, e.controls, new pt(new R(-50, -50, 0), new R(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function Yk(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), ei(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Gr(e.sketch), i = n.getCenter(new R());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Gr(e.sketch), e.size = e.box.getSize(new R()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? Cp(e, e.box) : t ? nl(e, t, e.box) : !1;
  o || qn(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && Yr(e, r);
}
function qo(e, t, n) {
  e.sketch = t ? $s(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), Yk(e, n);
}
function ui(e, t) {
  e.change && (e.root.remove(e.change), fe(e.change)), e.change = t && e.part ? Mk(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? kp(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), ei(e));
}
function Xk(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function Qk(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, Xk(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, ol(e), e.quiet = !1), e.render();
  };
  if (i || Gi()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (Q.settle * 1e3));
    s(fo(l, se.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const Yu = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function Yr(e, t, n) {
  const i = e.controls;
  if (!i || Gi()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = Yu(t.position, t.target), o = Yu(r.position, r.target), a = cn.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (Q.arrive * 1e3)), d = fo(u, se.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const h = s.turn + a * d, m = cn.lerp(s.tilt, o.tilt, d), p = new R(Math.cos(h) * Math.cos(m), Math.sin(h) * Math.cos(m), Math.sin(m));
      e.camera.position.copy(i.target).addScaledVector(p, cn.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function Ko(e, t, n, i) {
  if (i || Gi()) {
    if (!t) return;
    e.root.remove(t), fe(t);
    return;
  }
  const r = t ?? new he();
  e.fading = {
    group: r,
    cancel: Wk(t, n, {
      seconds: Q.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), fe(r), e.render();
      }
    })
  };
}
function lr(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), fe(t.group));
}
function Zk(e) {
  const t = e.controls;
  if (!t || Gi()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new R(0, 0, 1), s = performance.now(), o = Q.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, zk * fo(l, se.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Ws(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), fe(e.purge), e.purge = null);
}
function Jk(e) {
  if (!e.plate || !e.plateSize || Gi()) return !1;
  const [t, n] = e.plateSize, i = _v(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * fo(a / $u, se.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - $u - $k;
    if (r.opacity = c <= 0 ? ju : ju * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    Ws(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function Xu(e, t, n) {
  !t || n.current || (n.current = Jk(e));
}
function e3(e, t, n, i) {
  return (e.localToWorld(new R().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function on(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Hi(e.part)));
    const n = Hr(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: e3(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(Ap);
  e.render();
}
function Yo(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (fe(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...pk(r, e.plane, e.size));
    }
    e.render();
  }
}
function di(e, t, n, i) {
  for (const o of e.marks.children) fe(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = b5(o.face, o.severity, e.plane, Ce);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = Bv, c.add(w5(o.face, e.plane, Ce))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = Xa(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Ce
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = v5(o.line, o.at, s, e.plane, Ce);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function Qu(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Zu(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function ei(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) Ya(n.name) && (n.visible = t);
}
function Ju(e, t, n) {
  c5(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, ei(e);
}
function t3(e) {
  const t = new pt();
  for (const n of e.children) {
    if (!n.isMesh || Ke(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const n3 = 10;
function Vi(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function i3(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((V) => V !== o), l = t.min.toArray(), c = t.max.toArray(), u = (V) => {
    const j = e.localToWorld(new R(V[0], V[1], V[2])).project(i);
    return { x: (j.x + 1) / 2 * r, y: (1 - j.y) / 2 * s, z: j.z, world: e.localToWorld(new R(V[0], V[1], V[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const V of [l, c])
    for (const j of [l, c]) {
      const U = (_) => {
        const H = [0, 0, 0];
        return H[o] = _[o], H[a[0]] = V[a[0]], H[a[1]] = j[a[1]], H;
      }, ae = u(U(l)), z = u(U(c)), ee = u(U(l.map((_, H) => (_ + c[H]) / 2)));
      if (ee.z > 1) continue;
      const Y = n === "z" ? ee.x : j === l ? -ee.world.distanceTo(i.position) : -1 / 0;
      (!h || Y > h.score) && (h = { a: ae, b: z, mid: ee, score: Y, ends: [U(l), U(c)] });
    }
  if (!h) return null;
  const m = c[o] - l[o];
  let p = h.b.x - h.a.x, g = h.b.y - h.a.y;
  const x = Math.hypot(p, g);
  if (!m || x < 1) return null;
  p /= x, g /= x, (p < -0.2 || Math.abs(p) <= 0.2 && g > 0) && (p = -p, g = -g);
  const b = h.ends[0].map((V, j) => (V + h.ends[1][j]) / 2), v = (V) => {
    const j = [...b];
    j[V] += Math.sign(b[V] - (l[V] + c[V]) / 2) * m * 0.1;
    const U = u(j);
    return { k: V, away: Math.hypot(U.x - h.mid.x, U.y - h.mid.y), right: U.x - h.mid.x };
  }, M = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(v).sort((V, j) => j.right - V.right)[0], A = Math.sign(b[M.k] - (l[M.k] + c[M.k]) / 2) * m * 0.1 * r3 / Math.max(M.away, 0.5), E = h.ends.map((V) => V.map((j, U) => U === M.k ? j + A : j)), N = [h.ends[0], E[0], E[1], h.ends[1]].map(u).map((V) => [V.x, V.y]);
  let P = h.mid.x - d.x, S = h.mid.y - d.y;
  const T = Math.hypot(P, S) || 1;
  return P /= T, S /= T, {
    edge: [h.mid.x, h.mid.y],
    out: [P, S],
    dir: [p, g],
    pxPerMm: x / m,
    line: N
  };
}
const r3 = 40, cr = 14, Dp = 800;
function ed(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new R();
  for (const p of lp(e.part, t)) {
    const g = p.geometry.getAttribute("position");
    for (let x = 0; x < g.count; x += Math.ceil(g.count / Dp))
      p.localToWorld(a.fromBufferAttribute(g, x)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (p, g, x) => Math.max(g, Math.min(p, x)), u = l.left + l.width - n.offsetWidth, d = r + cr <= u ? r + cr : i - cr - n.offsetWidth >= l.left ? i - cr - n.offsetWidth : u, h = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const m = Vi(e.covers, c(d, l.left, u), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(m[0])}px, ${Math.round(m[1])}px)`;
}
function o3(e) {
  const t = new pt();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function s3(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = Vi(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const a3 = 4;
function l3(e, t, n, i) {
  const r = [], s = new R(), o = Math.ceil(t.reduce((d, h) => d + h.geometry.getAttribute("position").count, 0) / Dp);
  for (const d of t) {
    const h = d.geometry.getAttribute("position");
    for (let m = 0; m < h.count; m += o)
      d.localToWorld(s.fromBufferAttribute(h, m)).project(e.camera), r.push(new ut((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new Bm().setFromPoints(r).getCenter(new ut()), l = new ut(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + a3));
}
function c3(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? Np(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, h = u[d];
    for (const T of [l.handle, l.tag]) T && (T.style.visibility = h ? "visible" : "hidden");
    if (!h) continue;
    const { left: m, top: p, width: g, height: x } = e.free, b = (T, V, j, U) => Vi(e.covers, Math.max(m, Math.min(T, m + g - j)), Math.max(p, Math.min(V, p + x - U)), j, U), v = l.handle.offsetWidth, w = l.handle.firstElementChild?.offsetWidth ?? v, M = l3(e, il(e, c).meshes, h, w);
    let [A, E] = b(M.x - v / 2, M.y - v / 2, v, v);
    r && Math.hypot(A + v / 2 - r[0], E + v / 2 - r[1]) < v / 2 + 12 && (A = r[0] - v - 14);
    for (let T = 0; T < 6 && s.some(([V, j]) => Math.hypot(V - A, j - E) < v); T++) A += 12;
    s.push([A, E]);
    const N = u[Math.max(0, d - 1)], P = u[Math.min(u.length - 1, d + 1)], S = Math.atan2(P.y - N.y, P.x - N.x);
    if (l.handle.style.transform = `translate(${A}px, ${E}px) rotate(${Math.abs(S) > Math.PI / 2 ? S + Math.PI : S}rad)`, l.tag) {
      const T = E - l.tag.offsetHeight - 8, V = b(A + v / 2 - l.tag.offsetWidth / 2, T < p ? E + v + 8 : T, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(V[0])}px, ${Math.round(V[1])}px)`;
    }
  }
}
const td = ({ scenery: e = !0, explode: t }) => e && !t;
function T6(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: h, explode: m, className: p } = e, g = td(e), [x, b] = F(!1), v = x || !!e.gridfinity, w = I(null), M = I(null), A = I(null), E = I(null), N = I(null), P = I(null), S = I(e);
  S.current = e;
  const T = I(!1), V = I([]), j = I([]), U = I(/* @__PURE__ */ new WeakSet()), ae = I([]), z = I(null), ee = I(null), Y = I(null), _ = I([]), [H, ge] = F(null), Ne = I([]), $e = ht(() => bk(e.sketch), [e.sketch?.id]), Lt = I($e);
  Lt.current = $e;
  const ti = e.anchors ?? [], ot = e.sizes ?? [];
  O(() => {
    for (const { current: y } of e.covers ?? [])
      !y || U.current.has(y) || !A.current?.watch || (U.current.add(y), A.current.watch(y));
  });
  const Rt = [...ti.map((y) => `${y.key}@${y.point.join(",")}`), ...ot.map((y) => `${y.key}@${y.axis}`)].join("|");
  qe(() => {
    e.anchors?.length && A.current?.place();
  }, [e.anchors]), O(() => {
    A.current?.render();
  }, [Rt]), O(() => {
    const y = M.current;
    if (!y) return;
    const D = new Zo();
    D.background = new St(Li().stage);
    const L = new Fm(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const W = new he(), X = new he(), [$, Z, ne, oe] = [new he(), new he(), new he(), new he()];
    W.add(X, $, Z, ne, oe), D.add(W);
    const le = new Ad(new R(0, 0, -1), Ap), Le = new Vk(le);
    D.add(Le.group);
    const ye = new Nk(D), C = {
      renderer: null,
      scene: D,
      camera: L,
      controls: null,
      plane: le,
      studio: ye,
      cut: Le,
      shade: !0,
      root: W,
      rims: new he(),
      marks: X,
      ruler: $,
      picks: Z,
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
      pitch: zu,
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
      box: new pt(),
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
      C.renderer = Pk();
    } catch {
      y.setAttribute("data-nogl", "");
    }
    const Ue = C.renderer?.domElement ?? null;
    let Ft, Ot;
    const oi = () => {
      ye.furnish(C.renderer), C.render();
    };
    if (C.renderer && Ue) {
      C.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), C.renderer.localClippingEnabled = !0, Ue.className = "block h-full w-full";
      const { renderer: ce } = C;
      ye.furnish(ce), Ue.addEventListener("webglcontextrestored", oi), y.appendChild(Ue), C.controls = new J5(L, Ue), Ft = Z5(Ue, C.controls, () => {
        E.current = N.current = null;
      }), Ot = rk(y, C.controls, { wake: () => C.render(!0), whole: nm });
    }
    const Ae = () => {
      if (C.raf = 0, !C.renderer || !C.controls) return;
      const ce = Ot.push(), ue = C.controls.update() || ce;
      ue || C.controls.stopMotion(), C.shade && (C.shade = !1, ye.cast(C.renderer, o3(C))), C.renderer.render(D, L);
      const Ve = S.current.piece;
      Ve && C.part && C.loaded === C.generation && (C.outline ??= new Tk(), C.outline.draw(C.renderer, L, lp(C.part, Ve.index), pn() ? 15593974 : 1185825)), w.current && ck(w.current, L), C.place(), ue && C.render(!0);
    };
    C.place = () => {
      const ce = y.getBoundingClientRect();
      C.covers = (S.current.covers ?? []).flatMap(({ current: He }) => {
        const Ee = He?.getBoundingClientRect();
        return Ee?.width ? [[Ee.left - ce.left, Ee.top - ce.top, Ee.bottom - ce.top]] : [];
      });
      const ue = C.part?.children.find((He) => He.isMesh && !Ke(He.name));
      let Ve = null;
      for (const [He, Ee] of (S.current.anchors ?? []).entries()) {
        const te = V.current[He];
        if (!te) continue;
        const Ie = Ee.asShown ? C.part : ue, xe = Ie ? Ie.localToWorld(new R(...Ee.point)).project(L) : null;
        if (!xe || xe.z > 1 || !Ee.asShown && (C.explode || C.previewing) || C.loaded !== C.generation) {
          te.style.visibility = "hidden";
          continue;
        }
        const nt = (xe.x + 1) / 2 * C.lastW, it = C.free.left + C.free.width, De = nt > it - jk;
        te.toggleAttribute("data-flip", De), te.style.visibility = "visible";
        const Fe = (1 - xe.y) / 2 * C.lastH;
        if (Ee.asShown && (Ve = [nt, Fe]), Ee.keepVisible) {
          const Bt = nt - (De ? te.offsetWidth : 0), Xt = Math.max(C.free.left + 10, Math.min(Bt, it - te.offsetWidth - 10)), Tn = C.free.top + C.free.height, Sn = Fe + te.offsetHeight + 24 < Tn, Qi = Bt === Xt ? 0 : Sn ? 20 : -te.offsetHeight - 10, Zi = Math.max(C.free.top + 12, Math.min(Fe + Qi, Tn - te.offsetHeight - 10));
          te.style.setProperty("--pin-x", `${Bt - Xt}px`), te.style.setProperty("--pin-y", `${Fe - Zi}px`), te.style.transform = `translate(${Xt}px, ${Zi}px)`;
        } else
          te.style.transform = `translate(${nt}px, ${Fe}px)${De ? " translateX(-100%)" : ""}`;
      }
      for (const [He, Ee] of (S.current.sizes ?? []).entries()) {
        const te = j.current[He], Ie = ae.current[He];
        if (Ie && (Ie.style.visibility = "hidden"), !te) continue;
        const xe = !ue || !C.localBox || C.explode ? null : i3(ue, C.changeBox ?? C.localBox, Ee.axis, L, C.lastW, C.lastH);
        if (!xe || xe.edge[0] < 0 || xe.edge[0] > C.lastW || xe.edge[1] < 0 || xe.edge[1] > C.lastH) {
          te.style.visibility = "hidden";
          continue;
        }
        te.style.visibility = "visible", te.dataset.dx = String(xe.dir[0]), te.dataset.dy = String(xe.dir[1]), te.dataset.pxMm = String(xe.pxPerMm);
        const [nt, it] = xe.out, De = te.offsetWidth / 2, Fe = te.offsetHeight / 2;
        if (Ee.line && Ie) {
          const [rm, An, Cn, om] = xe.line, [sm, am, lm] = Ie.querySelectorAll("line");
          for (const [Qt, li, kl] of [[sm, rm, An], [am, An, Cn], [lm, Cn, om]])
            Qt.setAttribute("x1", String(li[0])), Qt.setAttribute("y1", String(li[1])), Qt.setAttribute("x2", String(kl[0])), Qt.setAttribute("y2", String(kl[1]));
          Ie.querySelectorAll("circle").forEach((Qt, li) => {
            Qt.setAttribute("cx", String([An, Cn][li][0])), Qt.setAttribute("cy", String([An, Cn][li][1]));
          }), Ie.style.visibility = "visible";
          const { left: bl, top: wl, width: cm, height: um } = C.free, vl = Vi(C.covers, Math.max(bl + 4, Math.min((An[0] + Cn[0]) / 2 - De, bl + cm - 2 * De - 4)), Math.max(wl + 4, Math.min((An[1] + Cn[1]) / 2 - Fe, wl + um - 2 * Fe - 4)), 2 * De, 2 * Fe);
          te.style.transform = `translate(${vl[0]}px, ${vl[1]}px)`;
          continue;
        }
        const Bt = n3 + Math.min(nt ? De / Math.abs(nt) : 1 / 0, it ? Fe / Math.abs(it) : 1 / 0), Xt = xe.edge[0] + nt * Bt - De, Tn = xe.edge[1] + it * Bt - Fe, { left: Sn, top: Qi, width: Zi, height: im } = C.free, xl = Vi(C.covers, Math.max(Sn + 4, Math.min(Xt, Sn + Zi - 2 * De - 4)), Math.max(Qi + 4, Math.min(Tn, Qi + im - 2 * Fe - 4)), 2 * De, 2 * Fe);
        te.style.transform = `translate(${xl[0]}px, ${xl[1]}px)`;
      }
      ed(C, S.current.piece?.index, ee.current), s3(C, Y.current), c3(C, S.current.playback, _.current, Y.current, Ve);
      const Pe = [];
      for (const [He, Ee] of Lt.current.entries()) {
        const te = Ne.current[He];
        if (!te) continue;
        const Ie = C.sketch?.visible ? C.sketch.localToWorld(Ee.point.clone()).project(L) : null, [xe, nt] = [te.offsetWidth, te.offsetHeight], it = Ie ? (Ie.x + 1) / 2 * C.lastW - xe / 2 : 0, De = Ie ? (1 - Ie.y) / 2 * C.lastH - nt / 2 : 0, Fe = !!Ie && Ie.z <= 1 && Pe.every(([Bt, Xt, Tn, Sn]) => it > Tn || it + xe < Bt || De > Sn || De + nt < Xt);
        te.style.visibility = Fe ? "visible" : "hidden", Fe && (te.style.transform = `translate(${it}px, ${De}px)`, Pe.push([it - 4, De - 4, it + xe + 4, De + nt + 4]));
      }
    }, C.render = (ce) => {
      ce || (C.shade = !0), !(!C.renderer || C.raf) && (C.raf = requestAnimationFrame(Ae));
    };
    const si = (ce, ue) => {
      const Ve = Math.floor(ce), Pe = Math.floor(ue);
      !Ve || !Pe || Ve === C.lastW && Pe === C.lastH || (C.lastW = Ve, C.lastH = Pe, C.renderer?.setSize(Ve, Pe, !1), ai(!0));
    }, ai = (ce) => {
      const ue = S.current.free?.current?.getBoundingClientRect(), Ve = y.getBoundingClientRect(), Pe = ue?.width && ue.height ? { left: ue.left - Ve.left, top: ue.top - Ve.top, width: ue.width, height: ue.height } : { left: 0, top: 0, width: C.lastW, height: C.lastH }, He = (S.current.covers ?? []).flatMap(({ current: Ee }) => {
        const te = Ee?.getBoundingClientRect();
        return te?.width && te.height > Pe.height * (C.beside ? 0.28 : 0.34) ? [te.left - Ve.left - 16 - Pe.left] : [];
      });
      C.beside = He.length > 0, ue && (Pe.width = Math.max(Pe.width / 2, Math.min(Pe.width, ...He))), ue && (y.style.setProperty("--free-left", `${Pe.left}px`), y.style.setProperty("--free-bottom", `${C.lastH - Pe.top - Pe.height}px`)), Qk(C, Pe, !!S.current.camera || C.touched || !!C.nudgeRaf || !!C.before, ce || !C.free.width);
    }, Kt = new ResizeObserver((ce) => {
      const ue = ce[ce.length - 1].contentRect;
      si(ue.width, ue.height);
    });
    Kt.observe(y), si(y.clientWidth, y.clientHeight);
    const Re = S.current.free?.current, Yt = Re ? new ResizeObserver(() => {
      y.clientWidth === C.lastW && y.clientHeight === C.lastH && ai(!1);
    }) : null;
    Re && Yt?.observe(Re), C.watch = (ce) => Yt?.observe(ce);
    const hl = C.report = () => {
      C.camTimer = null, C.controls && S.current.onCamera?.({
        position: C.camera.position.toArray(),
        target: C.controls.target.toArray()
      });
    }, ho = () => {
      C.before && (C.before = null, S.current.onTurned?.());
    }, pl = () => {
      C.render(!0), !(C.quiet || !C.part && !C.sketch) && (C.touched = !0, ge(null), ho(), C.camTimer && clearTimeout(C.camTimer), C.camTimer = setTimeout(hl, 250));
    };
    C.controls?.addEventListener("change", pl);
    function nm(ce) {
      if (!C.controls || !(C.part || C.sketch)) return;
      const ue = Kr(C), Ve = ue.position.clone().sub(ue.target);
      C.controls.stopMotion(), C.quiet = !0, vi(C), ce && !C.keptClear ? qn(C.camera, C.controls, C.box, Ve) : ol(C), js(C), C.quiet = !1, C.touched = !0, ge(null), ho(), Yr(C, ue, C.report);
    }
    const ml = () => {
      C.hand = !0, C.nudgeRaf && (cancelAnimationFrame(C.nudgeRaf), C.nudgeRaf = 0, C.quiet = !1, ho());
    }, gl = () => {
      C.hand = !!C.controls?.hasPointer() || !!Ot?.holds();
    };
    C.controls?.addEventListener("start", ml), C.controls?.addEventListener("end", gl);
    const yl = new MutationObserver(() => {
      D.background = new St(Li().stage), C.plate && tn(C, C.plateSize), C.sketch && xk(C.sketch), Ar(C, C.previewing || S.current.trail ? S.current.playback : void 0, S.current.trail), ye.tint(), C.render();
    });
    return yl.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      yl.disconnect(), Kt.disconnect(), Yt?.disconnect(), C.freeRaf && cancelAnimationFrame(C.freeRaf), C.outline?.dispose(), C.raf && cancelAnimationFrame(C.raf), C.nudgeRaf && cancelAnimationFrame(C.nudgeRaf), C.camTimer && (clearTimeout(C.camTimer), hl()), C.generation++, C.targetGeneration++;
      for (const ce of [C.rims, C.ruler, C.picks, C.hover, C.trail]) fe(ce);
      C.controls?.removeEventListener("change", pl), C.controls?.removeEventListener("start", ml), C.controls?.removeEventListener("end", gl), Ft?.(), Ot?.leave(), C.controls?.dispose(), Le.dispose(), ye.dispose(), Ws(C);
      for (const ce of X.children) fe(ce);
      lr(C), C.part && fe(C.part), C.sketch && fe(C.sketch), C.change && fe(C.change), C.ghost && (C.ghost.geometry.dispose(), C.ghost.material.dispose()), C.plate && fe(C.plate), Ue?.removeEventListener("webglcontextrestored", oi), C.renderer && Ek(C.renderer), delete y.__nurbViewer, A.current = null;
    };
  }, []), O(() => {
    const y = A.current;
    if (!y || !y.controls) return;
    const D = ++y.generation;
    lr(y);
    const L = () => {
      y.part && (y.root.remove(y.part), y.ghost && y.part.remove(y.ghost), fe(y.part), y.part = null, y.localBox = null);
    };
    if (!t && !e.comparison) {
      Gu(y), L(), ui(y, null), It(y, null), y.pieces = 0, S.current.onPieces?.([]), tn(y, S.current.bed), Ku(y), y.cut.detach(), di(y, [], null, null), on(y, S.current.section);
      return;
    }
    const W = new Ml();
    (e.comparison ? W.parseAsync(Uint8Array.from(atob(e.comparison.glb), ($) => $.charCodeAt(0)).buffer, "") : W.loadAsync(t)).then(($) => {
      if (D !== y.generation) {
        fe($.scene);
        return;
      }
      const Z = n5($.scene, y.plane, Ce);
      if (y.loaded = D, y.loadedUrl = t ?? void 0, !Z.children.length) {
        L(), fe(Z), y.cut.detach(), di(y, [], null, null), on(y, S.current.section);
        return;
      }
      Gu(y);
      const ne = y.part;
      ne && y.ghost && ne.remove(y.ghost), y.ghost && Z.add(y.ghost), Zu(Z, td(S.current)), S.current.comparison && Qu(Z, S.current.comparison.layer), y.hardware = S.current.hardware ?? !0, S.current.seeThrough && yu(Z, !0), y.root.add(Z, y.rims), y.part = Z, y.localBox = t3(Z), ui(y, null), It(y, null);
      const oe = l5(Z);
      y.pieces = oe.length, Ju(y, Z, S.current.hiddenPieces ?? []), qu(y, S.current.camera), Ho(y, S.current.explode ?? 0, S.current.up), y.posed = "", Go(y, S.current.playback, { ...S.current, section: null }), Ar(y, S.current.playback, S.current.trail), S.current.onPieces?.(oe), tn(y, S.current.bed), Xu(y, S.current.purge, T), P.current = S.current.camera ?? null, ui(y, S.current.change), y.cut.detach(), on(y, S.current.section), Yo(y, S.current), di(y, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges);
      const le = y.sketch;
      qo(y, S.current.sketch, null);
      const Le = ne && le ? new he().add(ne, le) : ne ?? le;
      Le && (y.root.add(Le), Ko(y, Le, Z, !!S.current.instantSwap)), S.current.follow && (Uu(y, !0), Hu(y, S.current.follow, S.current.onTurned)), y.render();
    }).catch(($) => {
      if (D !== y.generation) return;
      ui(y, S.current.change), S.current.comparison?.failed();
      const Z = y.sketch;
      qo(y, S.current.sketch, null), Ko(y, Z, y.sketch, !0), y.render(), console.warn(`ViewerIsland: could not load ${t}`, $);
    });
  }, [t, e.comparison?.glb]), O(() => {
    const y = A.current;
    !y || !e.comparison || (Qu(y.part, e.comparison.layer), y.render());
  }, [e.comparison?.layer]), O(() => {
    const y = A.current;
    if (!y) return;
    const { sketch: D } = S.current;
    if (t && y.loaded !== y.generation || !D && !y.sketch) return;
    lr(y);
    const L = y.sketch;
    qo(y, D, S.current.camera), y.part || tn(y, S.current.bed), Ko(y, L, y.sketch, !1), y.render();
  }, [e.sketch?.id]);
  const vn = JSON.stringify(e.change ?? null);
  O(() => {
    const y = A.current;
    !y || t && y.loaded !== y.generation || !e.change && !y.change || (ui(y, e.change), y.render());
  }, [vn]);
  const Vt = (i ?? [0, 0, 0]).join(",");
  O(() => {
    const y = A.current;
    if (!y || !y.controls) return;
    const D = ++y.targetGeneration;
    if (y.ghost && (y.ghost.parent?.remove(y.ghost), y.ghost.geometry.dispose(), y.ghost.material.dispose(), y.ghost = null), !n) {
      y.render();
      return;
    }
    new Ml().loadAsync(n).then((L) => {
      if (D !== y.targetGeneration) {
        fe(L.scene);
        return;
      }
      const W = Uk(L.scene);
      if (!W) return;
      W.attributes.normal || W.computeVertexNormals();
      const X = new pe(
        W,
        new kd({
          color: Ce.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: xn,
          clippingPlanes: [y.plane]
        })
      );
      X.name = "target";
      const $ = Vt.split(",").map(Number);
      X.position.set($[0], $[1], $[2]), y.ghost = X, y.part?.add(X), y.render();
    }).catch(() => {
    });
  }, [n, Vt]), qe(() => {
    const y = A.current;
    y && Yo(y, S.current);
  }, [t, e.holes, e.activeSize]), qe(() => {
    E.current = N.current = null, M.current && (M.current.style.cursor = "");
  }, [t, !!e.playback]);
  const kn = e.follow?.id;
  qe(() => {
    const y = A.current;
    y && Uu(y, !!kn);
  }, [kn]);
  const Mn = I(e.posedBy);
  qe(() => {
    const y = A.current;
    if (!y) return;
    const D = y.loadedUrl === t ? e.playback : void 0, L = Mn.current !== e.posedBy;
    L && !Mn.current && (y.recut = y.cut.keep()), L && !e.posedBy && (y.recut?.(), y.recut = null), Mn.current = e.posedBy, Go(y, D, L ? { ...S.current, section: null } : S.current), Ar(y, D, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), qe(() => {
    const y = A.current;
    y && Pp(y, e.measurement);
  }, [e.measurement]), qe(() => {
    const y = A.current;
    y && Ep(y, e.selected);
  }, [e.selected]), O(() => {
    const y = A.current;
    y && !e.measuring && rn(y, null);
  }, [e.measuring]), O(() => {
    const y = A.current;
    !y || y.loaded !== y.generation || di(y, r ?? [], s, o);
  }, [r, s, o]), O(() => {
    const y = A.current;
    y && (Zu(y.part, g), y.render());
  }, [g]), O(() => A.current?.render(!0), [e.motionHandles]), O(() => {
    const y = A.current;
    y && (y.hardware = e.hardware ?? !0, ei(y), y.render());
  }, [e.hardware]), O(() => {
    const y = A.current;
    y && (y.floorGrid = e.floorGrid ?? !0, y.openFloor = !!e.openFloor, y.keptClear = e.keptClear, y.floorGrid || Ws(y), tn(y, a), Ku(y), y.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear)]);
  const ni = !!e.seeThrough;
  O(() => {
    const y = A.current;
    y?.part && (lr(y), yu(y.part, ni), y.render());
  }, [ni]);
  const st = I(d);
  O(() => {
    const y = A.current, D = st.current;
    st.current = d, !(!y || d === void 0 || d === D || y.before) && Zk(y);
  }, [d]), O(() => {
    const y = A.current;
    y && Xu(y, h, T);
  }, [h, a?.[0], a?.[1]]), O(() => {
    let y = null;
    const D = () => {
      b(!0), y && clearTimeout(y), y = setTimeout(() => b(!1), Bk);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), y && clearTimeout(y);
    };
  }, []), O(() => {
    const y = A.current;
    y && (y.pitch = v ? Ok : zu, tn(y, S.current.bed), y.render());
  }, [v]);
  const ii = (l ?? [0, 0, 1]).join(",");
  O(() => {
    const y = A.current;
    if (!y) return;
    const D = new R(...ii.split(",").map(Number)).normalize();
    y.root.quaternion.setFromUnitVectors(D, new R(0, 0, 1)), y.root.updateMatrixWorld(!0), y.part && (qu(y, S.current.camera), Ho(y, y.explode, S.current.up), tn(y, S.current.bed), on(y, S.current.section), Yo(y, S.current), di(y, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges)), y.render();
  }, [ii]), O(() => {
    const y = A.current;
    if (y) {
      y.measured.length && y.explode !== (m ?? 0) && S.current.onMeasure?.(null), Ho(y, m ?? 0, S.current.up), !m && y.loadedUrl === t && Go(y, S.current.playback, { ...S.current, section: null });
      for (const D of y.picks.children) D.matrixWorldNeedsUpdate = !0;
    }
  }, [m]), O(() => {
    const y = A.current;
    y && on(y, c);
  }, [c]);
  const qi = (e.hiddenPieces ?? []).join(",");
  O(() => {
    const y = A.current;
    y?.part && (Ju(y, y.part, S.current.hiddenPieces ?? []), on(y, S.current.section));
  }, [qi]), O(() => {
    const y = A.current;
    y && Hu(y, S.current.follow, S.current.onTurned);
  }, [kn]), qe(() => {
    const y = A.current;
    y && (ed(y, e.piece?.index, ee.current), y.render());
  }, [e.piece]);
  const Ki = !!e.onPick || !!e.measuring;
  O(() => {
    const y = A.current;
    y && Ki && It(y, null);
  }, [Ki]), O(() => {
    const y = A.current;
    if (!y || !(y.part || y.sketch) || !u || _k(u, P.current) || (P.current = u, y.before)) return;
    y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !0;
    const D = nl(y, u, y.box);
    y.quiet = !1, D && y.render();
  }, [u]);
  function Yi(y) {
    const D = A.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), vi(D), y === "home")
        qn(D.camera, D.controls, D.box);
      else {
        const L = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(y), y[0] === 0 && y[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(L).add(D.controls.target), D.controls.update();
      }
      js(D);
    }
  }
  function qt(y) {
    const D = A.current;
    if (!D?.controls || !D.part) return;
    const L = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), vi(D);
    const { position: W, target: X } = Sp(y, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(W), D.controls.target.copy(X), D.controls.update(), D.quiet = !1, D.touched = !0, D.before && (D.before = null, S.current.onTurned?.()), Yr(D, L, () => {
      ge(y.name), D.report();
    }), D.render(!0);
  }
  function cl() {
    const y = A.current;
    y?.before && (y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !1, y.before = null, S.current.onTurned?.());
  }
  const ri = (y, D) => {
    const L = M.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const W = new Om();
    return W.setFromCamera(
      new ut((y.clientX - L.left) / L.width * 2 - 1, -((y.clientY - L.top) / L.height) * 2 + 1),
      D.camera
    ), W;
  };
  function Xi(y, D, L, W = !1, X = L) {
    const $ = (y.part?.children ?? []).filter((C) => C.isMesh && C.visible), Z = (C) => !y.cut.on || y.plane.distanceToPoint(C.point) >= 0, ne = D.intersectObjects($.filter((C) => !Ke(C.name)), !1).find(Z), oe = X ? D.intersectObjects($.filter((C) => C.name === "context"), !1).find(Z) : void 0, le = oe && (!ne || oe.distance < ne.distance) ? oe : ne, Le = (C) => 2 * Math.tan(cn.degToRad(y.camera.fov / 2)) * C / (y.free.height || y.lastH || 1);
    if (y.part && !y.cut.on) {
      const C = F5(D.ray.clone().applyMatrix4(y.part.matrixWorld.clone().invert()), $.filter((Ft) => !Ke(Ft.name)));
      if (C && (!le || le.distance > C.far && C.found.feature.across < Le(C.far) * 40)) return C.found;
    }
    if (!le?.face || le.faceIndex == null) return null;
    const ye = Le(y.camera.position.distanceTo(le.point));
    return Ri(le.object, le.faceIndex, le.object.worldToLocal(le.point.clone()), le.face.normal, L ? ye * (W ? 14 : 7) : 0, le === ne ? "part" : "object");
  }
  function ul(y, D, L) {
    const W = L ?? Xi(y, D, !1, !1, !0);
    if (!W) return null;
    const X = W.feature.on === "object" || ["spot", "curved"].includes(W.feature.kind), $ = X ? I5(W) : W, Z = X ? [$] : O5($, y.part.children.filter((oe) => oe.isMesh && !Ke(oe.name))), ne = `${$.mesh.uuid}:${$.shape.slice(0, 9).join()}`;
    return y.chosen = { id: ne, found: Z }, { ...$.feature, id: ne, count: Z.length };
  }
  function tm(y, D, L) {
    if (Xi(y, D, !1)?.feature.kind === "hole") return null;
    const W = (y.part?.children ?? []).filter((ne) => ne.isMesh && ne.visible && !Ke(ne.name)), X = (y.part?.children ?? []).filter((ne) => ne.isMesh && ne.visible && ne.name === "context"), $ = D.intersectObjects([...W, ...X], !1).find((ne) => !y.cut.on || y.plane.distanceToPoint(ne.point) >= 0);
    if (!$?.face || $.faceIndex == null || $.object.name === "context") return null;
    const Z = 2 * Math.tan(cn.degToRad(y.camera.fov / 2)) * y.camera.position.distanceTo($.point) / (y.free.height || y.lastH || 1);
    return K5(W, $.object, $.faceIndex, $.object.worldToLocal($.point.clone()), $.face.normal, Z * (L ? 14 : 7));
  }
  function dl(y, D) {
    const L = (y.part?.children ?? []).filter(($) => $.isMesh && $.visible && !Ke($.name)), W = D.intersectObjects(L, !1)[0];
    if (!W?.face) return;
    const X = W.object.userData.piece?.index;
    return X5(L.filter(($) => $.userData.piece?.index === X), {
      mesh: W.object,
      point: W.object.worldToLocal(W.point.clone()),
      normal: W.face.normal
    });
  }
  function fl(y, D) {
    const L = S.current.playback;
    if (!L || !D || !y.part || y.loadedUrl !== t || y.loaded !== y.generation) return;
    const W = D.intersectObjects(y.part.children.filter((Z) => Z.visible && Z.isMesh), !1).find((Z) => !y.cut.on || y.plane.distanceToPoint(Z.point) >= 0), X = W?.object.userData.piece;
    if (!W || !X) return;
    const $ = L.tracks.findIndex((Z) => Z.pieces.includes(X.index));
    if ($ >= 0) return { index: $, piece: X, point: W.point };
  }
  const It = (y, D, L, W = "") => {
    const X = z.current, $ = M.current?.getBoundingClientRect();
    if (X && $ && D && L) {
      X.textContent = Ze(D) + W;
      const Z = Math.min(L.clientX - $.left + 14, $.width - X.offsetWidth - 8), ne = Math.min(L.clientY - $.top + 14, $.height - X.offsetHeight - 8);
      X.style.transform = `translate(${Z}px, ${ne}px)`, X.style.visibility = "visible";
    } else X && (X.style.visibility = "hidden");
    M.current && (M.current.style.cursor = D ? "pointer" : ""), !(D === y.lit || !y.part) && (y.lit = D, g5(y.part, D), y.render(!0));
  };
  return /* @__PURE__ */ k(
    "div",
    {
      ref: M,
      className: q("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", p),
      onPointerDown: (y) => {
        const D = A.current, L = S.current.playback;
        if (E.current = null, N.current = y.isPrimary === !1 || D?.controls?.enabled === !1 ? null : [y.clientX, y.clientY], !N.current || !L || !D?.part || y.target !== D.renderer?.domElement || y.button !== 0 || y.shiftKey || y.ctrlKey || y.metaKey) return;
        const W = fl(D, ri(y, D));
        if (!W) return;
        D.controls?.stopMotion();
        const X = L.tracks[W.index], { width: $, height: Z } = y.currentTarget.getBoundingClientRect();
        E.current = {
          id: y.pointerId,
          origin: new ut(y.clientX, y.clientY),
          index: W.index,
          active: !1,
          start: X === L.track ? L.frame : X.positions.indexOf(X.at),
          path: N5(X, W.piece.index, W.point, D.part, D.camera, $, Z)
        };
      },
      onLostPointerCapture: () => {
        E.current = null;
      },
      onPointerCancel: () => {
        E.current = N.current = null;
      },
      onPointerMove: (y) => {
        const D = A.current, L = E.current, { onPiece: W, onPick: X, playback: $ } = S.current;
        if (L && $ && L.id === y.pointerId) {
          const oe = new ut(y.clientX, y.clientY).sub(L.origin);
          if (!L.active) {
            if (oe.length() <= 5) return y.stopPropagation();
            if (N.current = null, D && It(D, null), Math.abs(oe.cross(L.path)) > Math.abs(oe.dot(L.path))) {
              E.current = null;
              return;
            }
            L.active = !0, y.currentTarget.style.cursor = "grabbing";
          }
          y.stopPropagation();
          const le = $.tracks[L.index], Le = le.positions.length - 1, ye = Math.round(oe.dot(L.path) / L.path.lengthSq() * Le);
          cl(), $.seek(le, Math.max(0, Math.min(Le, L.start + ye)), !0);
          return;
        }
        if (S.current.onSide) {
          if (!D?.part || y.buttons || y.target !== D.renderer?.domElement) return;
          const oe = ri(y, D);
          return rn(D, oe && dl(D, oe) || null);
        }
        if (S.current.measuring) {
          if (!D?.part || y.buttons || y.target !== D.renderer?.domElement) return;
          const oe = ri(y, D);
          return rn(D, oe && Xi(D, oe, !0));
        }
        if (!D?.part || !D.pieces || !W && !$ || X || y.buttons) return;
        const Z = ri(y, D), ne = fl(D, Z);
        ne ? (It(D, ne.piece.part || null, y, " · Drag to move"), y.currentTarget.style.cursor = "grab") : It(D, Z && W && bu(D.part, Z, D.plane, D.cut.on)?.part || null, y);
      },
      onPointerLeave: () => {
        const y = A.current;
        y && (It(y, null), rn(y, null));
      },
      onPointerUp: (y) => {
        E.current && (y.currentTarget.style.cursor = ""), E.current = null;
        const D = N.current;
        N.current = null;
        const L = A.current, { onHighlight: W, onPick: X, onPiece: $, measuring: Z, onMeasure: ne, onSelect: oe, onSide: le, onHand: Le } = S.current;
        if (!D || !L || !W && !X && !$ && !Z && !oe && !le || Math.hypot(y.clientX - D[0], y.clientY - D[1]) > 5) return;
        const ye = ri(y, L);
        if (!ye) return;
        if (le) {
          if (y.button !== 0 || L.loaded !== L.generation) return;
          const Ae = dl(L, ye);
          return Ae === void 0 ? void 0 : (rn(L, null), le(Ae && { normal: Ae.feature.normal, piece: Ae.feature.piece }));
        }
        if (Z) {
          if (y.button !== 0 || L.loaded !== L.generation) return;
          const Ae = Xi(L, ye, !0, y.pointerType === "touch");
          if (!Ae) return;
          L.measured = L.measured.length === 1 ? [L.measured[0], Ae] : [Ae], rn(L, null), ne?.(_5(L.measured[0], L.measured[1], L.explode > 0 || L.previewing));
          return;
        }
        if (X) {
          if (y.button !== 0 || L.loaded !== L.generation) return;
          const Ae = (L.part?.children ?? []).filter((Re) => Re.isMesh && Re.visible), si = (Re) => !L.cut.on || L.plane.distanceToPoint(Re.point) >= 0, ai = ye.intersectObjects(Ae.filter((Re) => !Ke(Re.name)), !1).find(si), Kt = ai ?? ye.intersectObjects(Ae.filter((Re) => Re.name === "context"), !1).find(si);
          if (Kt?.face) {
            const Re = Kt.object.worldToLocal(Kt.point.clone()), Yt = Kt.face.normal;
            X({ point: [Re.x, Re.y, Re.z], normal: [Yt.x, Yt.y, Yt.z], on: ai ? "part" : "object" });
          }
          return;
        }
        const C = L.marks.visible ? ye.intersectObjects(L.glows, !1).find((Ae) => !L.cut.on || L.plane.distanceToPoint(Ae.point) >= 0) : void 0, Ue = y.shiftKey;
        if (C && !Ue) {
          W?.(C.object.userData.finding);
          return;
        }
        const Ft = $ && L.part ? bu(L.part, ye, L.plane, L.cut.on) : null, Ot = Le && y.button === 0 && L.loaded === L.generation ? tm(L, ye, y.pointerType === "touch") : null;
        Le?.(!Ue && Ot?.spot || null, Ft);
        const oi = Ot?.spot.kind === "round" ? Ot.found : void 0;
        if (Ft && $ && !Ue) {
          It(L, null), $(Ft, L.loaded === L.generation ? ul(L, ye, oi) : null);
          return;
        }
        if ($?.(null), oe && y.button === 0 && L.loaded === L.generation) {
          const Ae = ul(L, ye, oi);
          (Ae || !Ue) && oe(Ae, Ue);
        }
        W?.(null);
      },
      children: [
        ti.map((y, D) => /* @__PURE__ */ f(
          "div",
          {
            ref: (L) => {
              V.current[D] = L;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            children: y.node
          },
          y.key
        )),
        ot.some((y) => y.line) ? /* @__PURE__ */ f("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: ot.map((y, D) => /* @__PURE__ */ k("g", { ref: (L) => {
          ae.current[D] = L;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ f("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ f("line", {}),
          /* @__PURE__ */ f("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ f("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ f("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, y.key)) }) : null,
        ot.map((y, D) => /* @__PURE__ */ f(
          "div",
          {
            ref: (L) => {
              j.current[D] = L;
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
        e.piece ? /* @__PURE__ */ f(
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
        $e.map(({ text: y }, D) => /* @__PURE__ */ f(
          "div",
          {
            ref: (L) => {
              Ne.current[D] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: y
          },
          y
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((y, D) => /* @__PURE__ */ f(
          L5,
          {
            ref: (L) => {
              _.current[D] = L;
            },
            track: y,
            frame: y === e.playback.track ? e.playback.frame : y.positions.indexOf(y.at),
            path: () => A.current ? Np(A.current, y) : [],
            onSeek: (L) => {
              cl(), S.current.playback?.seek(y, L, !0);
            }
          },
          D
        )),
        c && e.onSection ? /* @__PURE__ */ f(
          Ik,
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
        /* @__PURE__ */ f(
          "div",
          {
            ref: z,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ k(
          "div",
          {
            className: q("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              v && e.floorGrid !== !1 && /* @__PURE__ */ f("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ k("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ f("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ f(
                fk,
                {
                  cube: w,
                  snap: Yi,
                  views: e.views,
                  at: H,
                  onView: qt,
                  onSave: e.onSaveView && t ? async (y) => {
                    const D = A.current;
                    !D?.controls || !D.part || (await e.onSaveView?.(Fk(y, D.part, D.camera, D.controls.target)), ge(y));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (y) => {
                    await e.onRemoveView?.(y), ge(null);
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
const u3 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function d3(e, t) {
  return `${Ah(e, t)} ${t ?? "mm"}`;
}
function f3(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function S6({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ f("div", { className: "chrome border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ k("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ f(nd, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ f(nd, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ f("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ k("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${u3[e.joint]}` : null
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ f(we, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ k("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        f3(e.meshes)
      ] })
    ) : null
  ] });
}
function nd({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ k("span", { className: q("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ f("span", { className: "mono-value font-normal", children: d3(t, n) })
  ] });
}
const Lp = qs(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = I(null);
  return vd(l, () => c.current), gp(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Cd(
    /* @__PURE__ */ f(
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
}), Rp = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], Vp = "nurb.exportFormat";
function h3() {
  try {
    const e = localStorage.getItem(Vp);
    if (Rp.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function A6({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = F(h3), [c, u] = F(!1), [d, h] = F(null), [m, p] = F(null), g = I(null), x = I(null), b = I(null), v = I(null), w = I(0);
  vd(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => b.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const M = I({ partId: t, revision: r, runId: s });
  O(() => {
    const P = M.current;
    P.partId === t && Object.is(P.revision, r) && Object.is(P.runId, s) || (M.current = { partId: t, revision: r, runId: s }, w.current += 1, h(null), p(null));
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
      const j = T.key === "ArrowDown" ? 1 : -1, U = V.indexOf(document.activeElement), ae = U === -1 ? j === 1 ? 0 : V.length - 1 : (U + j + V.length) % V.length;
      V[ae].focus();
    };
    return document.addEventListener("pointerdown", P), document.addEventListener("keydown", S), () => {
      document.removeEventListener("pointerdown", P), document.removeEventListener("keydown", S);
    };
  }, [c]);
  const A = async (P, S) => {
    const T = ++w.current;
    h(P), p(null);
    try {
      await S(), T === w.current && u(!1);
    } catch (V) {
      if (T !== w.current) return;
      p(V instanceof Error ? V.message : "The download did not finish."), u(!0);
    } finally {
      T === w.current && h(null);
    }
  }, E = (P) => A(P, () => n(P)), N = (P) => {
    l(P);
    try {
      localStorage.setItem(Vp, P);
    } catch {
    }
    E(P);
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
            o ? A("slicer", o.open) : E(a);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: [
            o ? null : /* @__PURE__ */ f(J, { name: "download" }),
            d ? "Preparing…" : o ? `Open in ${o.name}` : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ f(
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
          children: /* @__PURE__ */ f(J, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ k(
      Lp,
      {
        ref: v,
        anchor: x,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ k("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ f("span", { className: "text-label text-muted", children: o ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ f("span", { className: "text-caption text-muted", children: $a(r) }) : null
          ] }),
          m ? /* @__PURE__ */ k("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ f("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ f("p", { className: "mt-0.5", children: m })
          ] }) : null,
          /* @__PURE__ */ k(
            "div",
            {
              ref: b,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Rp.map((P) => {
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
                          /* @__PURE__ */ f("span", { className: "text-label text-ink", children: P.format.toUpperCase() }),
                          T ? /* @__PURE__ */ f(J, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          S ? /* @__PURE__ */ k("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ f("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "Preparing"
                          ] }) : P.recommended ? /* @__PURE__ */ f("span", { className: "text-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ f("span", { className: "text-xs leading-4 text-ink-soft", children: P.caption })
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
                        /* @__PURE__ */ f("span", { className: "text-label text-ink", children: "Turntable GIF" }),
                        d === "gif" ? /* @__PURE__ */ k("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ f("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "Preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ f("span", { className: "text-xs leading-4 text-ink-soft", children: "The part turning on a loop, to post with your print." })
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
function C6({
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
    const u = (h) => {
      const m = h.target;
      c.current?.contains(m) || a.current?.contains(m) || l();
    }, d = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", u), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", u), document.removeEventListener("keydown", d);
    };
  }, [l, a]), /* @__PURE__ */ k(
    Lp,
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
          /* @__PURE__ */ f("span", { children: "Print on" }),
          /* @__PURE__ */ f("span", { children: e ? "Whole project" : "This part" })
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
                /* @__PURE__ */ f("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ f(J, { name: "check" }) : null }),
                /* @__PURE__ */ f("span", { className: "min-w-0 flex-1 truncate", children: u.label }),
                u.name === i ? /* @__PURE__ */ f("span", { className: "shrink-0 rounded-[2px] border border-line px-1 text-caption text-muted", children: "Default" }) : null
              ]
            },
            u.name
          );
        }),
        /* @__PURE__ */ f("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ k(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: s,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ f("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ f("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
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
              /* @__PURE__ */ f("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ f("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ f(J, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Ip({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ k(
    "div",
    {
      className: `chrome flex h-10 shrink-0 items-center justify-between border-b border-line-soft ${n === 14 ? "px-3.5" : "px-[18px]"}`,
      children: [
        /* @__PURE__ */ f("div", { className: "text-label shrink-0 font-semibold text-ink", children: e }),
        t ? /* @__PURE__ */ f("div", { className: "text-caption min-w-0 text-muted tabular-nums", children: t }) : null
      ]
    }
  );
}
const id = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Pn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", ur = "text-caption text-muted";
function N6({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const [a, l] = F("catalog"), [c, u] = F(""), [d, h] = F(null), [m, p] = F(""), [g, x] = F("256"), [b, v] = F("256"), [w, M] = F("256"), [A, E] = F(""), [N, P] = F(""), [S, T] = F(null);
  O(() => {
    const z = (ee) => {
      ee.key === "Escape" && o();
    };
    return window.addEventListener("keydown", z), () => window.removeEventListener("keydown", z);
  }, [o]);
  const V = ht(() => {
    const z = c.trim().toLowerCase(), ee = z ? e.filter(
      (H) => H.label.toLowerCase().includes(z) || H.brand.toLowerCase().includes(z) || id(H.bed).toLowerCase().includes(z)
    ) : e, Y = [], _ = /* @__PURE__ */ new Map();
    for (const H of ee)
      _.has(H.brand) || (_.set(H.brand, []), Y.push(H.brand)), _.get(H.brand).push(H);
    return Y.map((H) => ({ brand: H, rows: _.get(H) }));
  }, [e, c]), j = (z) => {
    z && !m.trim() && p(z.trim()), T(null), l("custom");
  }, U = () => {
    if (!s) return;
    const z = m.trim();
    if (!z) {
      T("Give this printer a name.");
      return;
    }
    const ee = [Number(g), Number(b), Number(w)];
    if (ee.some((Y) => !Number.isFinite(Y) || Y < 10 || Y > 2e3)) {
      T("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    T(null), s({
      label: z,
      bed: [ee[0], ee[1], ee[2]],
      ...A.trim() ? { slicer: A.trim() } : {},
      ...N ? { slicer_app: N } : {}
    });
  }, ae = S || i;
  return /* @__PURE__ */ f(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (z) => z.target === z.currentTarget && o(),
      children: /* @__PURE__ */ k(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ f(
              Ip,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ f(co, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ k("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ k("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ f("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                s ? /* @__PURE__ */ f(
                  Ls,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (z) => {
                      T(null), l(z);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ k("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ f("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ f(J, { name: "search" }) }),
                /* @__PURE__ */ f(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "Search printers or bed size",
                    value: c,
                    onChange: (z) => u(z.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ k(K, { children: [
              /* @__PURE__ */ f("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: V.length === 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ f("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                s ? /* @__PURE__ */ k(
                  "button",
                  {
                    type: "button",
                    onClick: () => j(c),
                    className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : V.map((z) => /* @__PURE__ */ k("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ f("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: z.brand }),
                z.rows.map((ee) => {
                  const Y = d === ee.name;
                  return /* @__PURE__ */ k(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": Y,
                      onClick: () => h(ee.name),
                      className: q(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        Y ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ f("span", { className: "flex size-3 shrink-0 items-center justify-center", children: Y ? /* @__PURE__ */ f(J, { name: "check" }) : null }),
                        /* @__PURE__ */ f("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: ee.label }),
                        /* @__PURE__ */ f("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: id(ee.bed) })
                      ]
                    },
                    ee.name
                  );
                })
              ] }, z.brand)) }),
              ae ? /* @__PURE__ */ f("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ae }) : null,
              /* @__PURE__ */ k("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                s ? /* @__PURE__ */ k("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ f(
                    "button",
                    {
                      type: "button",
                      onClick: () => j(c),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ f("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ f(we, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                /* @__PURE__ */ f(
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
                onSubmit: (z) => {
                  z.preventDefault(), U();
                },
                children: [
                  /* @__PURE__ */ k("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ f("span", { className: ur, children: "Printer name" }),
                      /* @__PURE__ */ f(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: Pn,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: m,
                          onChange: (z) => p(z.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ k("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ f("span", { className: ur, children: "Build volume (mm)" }),
                      /* @__PURE__ */ k("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ f("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ f(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${Pn} font-mono tabular-nums`,
                              value: g,
                              onChange: (z) => x(z.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ f("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                          /* @__PURE__ */ f(
                            "input",
                            {
                              name: "bed-y",
                              inputMode: "decimal",
                              className: `${Pn} font-mono tabular-nums`,
                              value: b,
                              onChange: (z) => v(z.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ f("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                          /* @__PURE__ */ f(
                            "input",
                            {
                              name: "bed-z",
                              inputMode: "decimal",
                              className: `${Pn} font-mono tabular-nums`,
                              value: w,
                              onChange: (z) => M(z.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ f("span", { className: ur, children: "Preferred slicer" }),
                      /* @__PURE__ */ k(
                        "select",
                        {
                          name: "slicer-app",
                          className: Pn,
                          value: N,
                          onChange: (z) => P(z.target.value),
                          children: [
                            /* @__PURE__ */ f("option", { value: "", children: "Automatic" }),
                            t.map((z) => /* @__PURE__ */ f("option", { value: z.name, children: z.label }, z.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ f("span", { className: ur, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ f(
                        "input",
                        {
                          name: "slicer-profile",
                          className: Pn,
                          placeholder: "e.g. Voron 2.4 300",
                          value: A,
                          onChange: (z) => E(z.target.value)
                        }
                      ),
                      /* @__PURE__ */ f("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  ae ? /* @__PURE__ */ f("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ae }) : null,
                  /* @__PURE__ */ k("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ f(we, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                    /* @__PURE__ */ f(we, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
function p3(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -m3(e));
  return { lo: rd(Math.floor(n / r) * r, r), hi: rd(Math.ceil(i / r) * r, r), step: r };
}
function P6(e, t) {
  const n = p3(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Fp(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const _s = 25.4;
function Cr(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? Fp(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : _s);
}
function sl(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < _s, s = i === "int" ? 1 : (t === "mm" ? 1 : _s / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? ja(l * n, !0) : String(+(l * n).toFixed(2));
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
function E6(e, t) {
  const n = sl(e);
  if (n) return n.read(t);
  const i = Fp(t);
  return Number.isFinite(i) || Bp(e) || zp(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +Cr(t, "mm").toFixed(6);
}
function D6(e, t) {
  const n = e && sl(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function m3(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function rd(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const g3 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Op(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : g3.has(e.kind);
}
function L6(e, t) {
  const n = {};
  for (const i of e) {
    if (!Op(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function R6(e, t, n, i) {
  const r = e.filter(Op), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const y3 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, Bp = (e) => e.kind === "int" && !y3.test(e.name);
function V6(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const x3 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, b3 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, w3 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function zp(e) {
  const t = sl(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return w3.test(n) || n.endsWith("_mm") ? "mm" : x3.test(n) ? "°" : b3.test(n) ? "" : "mm";
}
const I6 = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !Bp(e) && ["mm", "in"].includes(zp(e)), v3 = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, F6 = (e) => Ze(v3(e)), k3 = [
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
function $p(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), s = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), o = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * s - 0.0040720468 * o, 1.9779984951 * r - 2.428592205 * s + 0.4505937099 * o, 0.0259040371 * r + 0.7827717662 * s - 0.808675766 * o];
}
const M3 = k3.map(([e, t]) => ({ name: e, at: $p(t) }));
function O6(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = $p(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return M3.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const T3 = "" + new URL("nurb-lockup.svg", import.meta.url).href, S3 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, A3 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, C3 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, N3 = "" + new URL("favicon.svg", import.meta.url).href, P3 = "" + new URL("auth-plane.svg", import.meta.url).href, E3 = "" + new URL("ghost-bracket.svg", import.meta.url).href, D3 = "" + new URL("404-squiggle.svg", import.meta.url).href, al = { lockup: T3, mark: S3, markOutline: A3, markSmall: C3, favicon: N3, authPlane: P3, ghostBracket: E3, squiggle: D3 }, ll = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), fi = 240, dr = 148;
function $t(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function jp({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((T) => T > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((T) => T / s), c = [
    $t(0, 0, 0),
    $t(o, 0, 0),
    $t(o, a, 0),
    $t(0, a, 0),
    $t(0, 0, l),
    $t(o, 0, l),
    $t(o, a, l),
    $t(0, a, l)
  ], u = c.map((T) => T[0]), d = c.map((T) => T[1]), h = Math.min(...u), m = Math.max(...u), p = Math.min(...d), g = Math.max(...d), x = Math.min((fi - 60) / (m - h), (dr - 40) / (g - p)), b = fi / 2 - (h + m) / 2 * x, v = dr / 2 - (p + g) / 2 * x, w = (T) => `${(c[T][0] * x + b).toFixed(1)},${(c[T][1] * x + v).toFixed(1)}`, M = `${w(4)} ${w(5)} ${w(6)} ${w(7)}`, A = `${w(3)} ${w(2)} ${w(6)} ${w(7)}`, E = `${w(1)} ${w(2)} ${w(6)} ${w(5)}`, N = fi / 2, P = Math.max(...c.map((T) => T[1])) * x + v + 6, S = (m - h) * x / 2 + 8;
  return t || !i ? /* @__PURE__ */ f("svg", { viewBox: `0 0 ${fi} ${dr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ k("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ f("polygon", { points: M }),
    /* @__PURE__ */ f("polygon", { points: A }),
    /* @__PURE__ */ f("polygon", { points: E })
  ] }) }) : /* @__PURE__ */ k("svg", { viewBox: `0 0 ${fi} ${dr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ f("ellipse", { cx: N, cy: P, rx: S, ry: S * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ k("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ f("polygon", { points: M, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ f("polygon", { points: A, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ f("polygon", { points: E, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Wp = se.out, _p = 2.5, fr = 20, L3 = 10;
function R3({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [s, o] = F("idle"), a = I("idle"), l = I(!1), c = I(0), u = I(0), d = I(0), h = I(null), m = I(e);
  m.current = e;
  const p = be((w) => {
    a.current = w, o(w);
  }, []), g = be(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), x = be(
    (w) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = w ?? null, l.current = !0, p("holding"), Hn("press"), d.current)) return;
      u.current = performance.now();
      const M = (A) => {
        const E = Math.max(0, Math.min(64, A - u.current));
        if (u.current = A, c.current += l.current ? E : -E * _p, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, h.current = null, r(fr), p("committed"), m.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const N = Math.min(fr, Math.floor(c.current / t * fr));
        r((P) => P === N ? P : N), d.current = requestAnimationFrame(M);
      };
      d.current = requestAnimationFrame(M);
    },
    [n, t, p]
  ), b = be(() => {
    a.current === "holding" && (l.current = !1, h.current = null, p("releasing"));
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
      const M = h.current;
      a.current !== "holding" || !M || Math.hypot(w.clientX - M.x, w.clientY - M.y) > L3 && b();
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
  }, phase: s, progress: i / fr, reset: g };
}
function V3({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = R3({ onConfirm: i, holdMs: n, disabled: s }), u = me(), d = rt(), h = l === "committed", m = Math.round(n / 100) / 10, p = jr(0), g = Mr(p, (x) => `inset(0 ${(1 - x) * 100}% 0 0)`);
  return O(() => {
    if (!h) return;
    const x = setTimeout(c, 1600);
    return () => clearTimeout(x);
  }, [h, c]), O(() => {
    if (u) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const v = _n(p, 1, { duration: Q.tick, ease: "linear" });
      return () => v.stop();
    }
    const x = p.get();
    if (l === "holding") {
      const v = _n(p, 1, { duration: n * (1 - x) / 1e3, ease: "linear" });
      return () => v.stop();
    }
    const b = _n(p, 0, { duration: n * x / _p / 1e3, ease: Wp });
    return () => b.stop();
  }, [l, n, u, p]), /* @__PURE__ */ k(
    we,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || h,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ f(od, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ f(
          G.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ f(od, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ k("span", { id: d, className: "sr-only", children: [
          "Press and hold for ",
          m,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ f("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function od({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: Wp };
  return /* @__PURE__ */ k("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ f(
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
          /* @__PURE__ */ f(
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
              children: /* @__PURE__ */ f("path", { d: "M2.5 6.4 4.7 8.6 9.5 3.5" })
            }
          ),
          n
        ]
      }
    )
  ] });
}
const I3 = se.out;
function B6({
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
      transition: { duration: Q.settle, ease: I3 },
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
          /* @__PURE__ */ f("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ f("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ k("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ f(we, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ f(V3, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ f(we, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const F3 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', O3 = F3.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function z6({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ f(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: O3 }
    }
  );
  return t ? /* @__PURE__ */ f(
    "button",
    {
      type: "button",
      onClick: t,
      className: "inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
      children: i
    }
  ) : /* @__PURE__ */ f("div", { className: "inline-flex", children: i });
}
const B3 = se.out, z3 = { duration: 0 }, $3 = typeof window > "u" ? O : qe;
function j3({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = I(null), [r, s] = F({ status: "loading", instant: !1 }), o = I(t);
  o.current = t;
  const a = I(n);
  return a.current = n, $3(() => {
    const l = i.current, c = (p, g) => s((x) => x.status === p && x.instant === g ? x : { status: p, instant: g });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let u = !0;
    const d = l.complete && l.naturalWidth > 0, h = () => {
      u && (c("ready", d), o.current?.());
    }, m = () => {
      u && (c("error", d), a.current?.());
    };
    return l.complete ? (d ? h() : m(), () => {
      u = !1;
    }) : (c("loading", !1), l.addEventListener("load", h), l.addEventListener("error", m), () => {
      u = !1, l.removeEventListener("load", h), l.removeEventListener("error", m);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function W3({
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
  const d = me() === !0, { ref: h, status: m, instant: p } = j3({ src: e, onReady: l, onError: c }), g = m === "ready", x = d || p, b = x ? z3 : { duration: Q.arrive, ease: B3 };
  return /* @__PURE__ */ k(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: q("relative w-full overflow-hidden rounded-[6px]", u),
      children: [
        /* @__PURE__ */ f(
          G.img,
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
              x ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${s}px)`, scale: 1.06 }
            ),
            transition: b
          }
        ),
        m === "error" ? /* @__PURE__ */ f("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ f(J, { name: "image" }) }) : null
      ]
    }
  );
}
const sd = 3e4;
function _3(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return O(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + sd - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < sd : !1;
}
function $6({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = Ah(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Sh(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = _3(c, e.buildingSince), h = yp(), m = Dd(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ k(
    "div",
    {
      onContextMenu: (g) => h.open(g, i ? void 0 : n),
      className: "group relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]",
      children: [
        h.menu,
        /* @__PURE__ */ f(
          "button",
          {
            type: "button",
            onClick: t,
            "aria-label": `Open ${e.name}`,
            className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ),
        /* @__PURE__ */ f(
          "div",
          {
            className: `relative h-[148px] overflow-hidden rounded-t-[6px] border-b border-line-soft ${u ? "bg-raised/60" : "bg-ground"}`,
            children: u ? null : e.thumbnailUrl ? (
              // The card owns the box, so the frame fills it instead of its own ratio,
              // and the whole part stays in frame rather than being cropped to it.
              /* @__PURE__ */ f(
                W3,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ f(jp, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ f("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ f(
          tl,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ f(U3, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ f("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ f("span", { className: "text-warn", children: /* @__PURE__ */ f(J, { name: "warning" }) }) : c ? /* @__PURE__ */ f(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ f("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ f(J, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ f("span", { className: "text-pass", children: /* @__PURE__ */ f(J, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ f("p", { className: "text-caption truncate text-muted normal-case", children: [s ? `${s} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ k("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          u ? /* @__PURE__ */ k("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ f("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ f("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (u ? "" : $a(e.revision)) })
        ] })
      ]
    }
  );
}
function U3({ name: e, onDone: t }) {
  const [n, i] = F(e), r = I(!1), s = (o) => {
    r.current || (r.current = !0, t(o && o.trim() && o.trim() !== e ? o.trim() : null));
  };
  return /* @__PURE__ */ f(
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
function j6({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = yp(), r = Dd(), s = Sh(e.builtAt), o = e.pictures.slice(0, 4);
  return /* @__PURE__ */ k("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ f("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ f("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ k("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
      /* @__PURE__ */ f(
        "button",
        {
          type: "button",
          onClick: t,
          "aria-label": `Open ${e.name}`,
          className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        }
      ),
      /* @__PURE__ */ f(
        "div",
        {
          className: q(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            o.length > 1 ? "grid-cols-2" : "grid-cols-1",
            o.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: o.length === 0 ? /* @__PURE__ */ f("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ f(J, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...o, ...o.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ f("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ f(
              "img",
              {
                loading: "lazy",
                decoding: "async",
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ f(jp, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ f("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ f(
        tl,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ f("span", { className: "text-muted", children: /* @__PURE__ */ f(J, { name: "folder" }) }),
          /* @__PURE__ */ f("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ k("p", { className: "text-caption truncate text-muted normal-case", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ k("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
        /* @__PURE__ */ k("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : s ? `Built ${s}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ f("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function W6({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: s
}) {
  return /* @__PURE__ */ k("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    s ? null : /* @__PURE__ */ f("span", { "aria-hidden": "true", style: ll(al.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ f("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ f("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ f("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ f(we, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ f(we, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    s
  ] });
}
function _6({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ k("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ f("span", { "aria-hidden": "true", style: ll(al.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ f("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ f("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const H3 = 300, Up = "nurb.odd-drawer", ad = 40, Hp = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function G3() {
  try {
    return localStorage.getItem(Up) !== Hp();
  } catch {
    return !1;
  }
}
function U6({ query: e, onAsk: t }) {
  const [n, i] = F(null), [r] = F(G3), s = n !== null;
  O(() => {
    const l = setTimeout(() => i(e.trim()), H3);
    return () => clearTimeout(l);
  }, [e]), O(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(Up, Hp());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > ad ? `${o.slice(0, ad).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    s ? /* @__PURE__ */ f(q3, {}) : null,
    /* @__PURE__ */ k("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ f("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: s ? `Nothing here matches “${a}”.` : null }),
      s && r ? /* @__PURE__ */ f("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    s ? /* @__PURE__ */ f(we, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ k("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const Wt = "#2B3748", Gp = "#CBD3DE", hr = "#8E6D3C", ld = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function pr({ shaft: e, head: [t, n], slot: i, color: r = Gp }) {
  return /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: e, stroke: Wt, strokeWidth: "4.8" }),
    /* @__PURE__ */ f("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ f("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: Wt }),
    i ? /* @__PURE__ */ f("path", { d: i, stroke: Wt, strokeWidth: "0.9" }) : null
  ] });
}
function q3() {
  return /* @__PURE__ */ k("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ f("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ k("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ f("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: hr }),
      /* @__PURE__ */ f("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ f("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ f("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ f("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ f(pr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ f(pr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ f("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: Wt, strokeWidth: "4.8" }),
    /* @__PURE__ */ f("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ f("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: Gp, stroke: Wt }),
    /* @__PURE__ */ f("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: hr, stroke: Wt }),
    /* @__PURE__ */ f("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: Wt }),
    /* @__PURE__ */ f("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: hr, stroke: Wt }),
    /* @__PURE__ */ f("path", { d: ld, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ f("path", { d: ld, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ f("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ f("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: hr, stroke: "#6E5216" }),
    /* @__PURE__ */ f(pr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ f("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ f(pr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
    /* @__PURE__ */ k("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ f("polygon", { points: "16.6,36.8 115.3,83.7 111.5,85.5 12.8,38.6", fill: "#E9CA94" }),
      /* @__PURE__ */ f("polygon", { points: "180.8,48.9 184.6,50.7 115.3,83.7 111.5,81.9", fill: "#E9CA94" }),
      /* @__PURE__ */ f("polygon", { points: "12.8,56.8 111.5,103.7 111.5,85.5 12.8,38.6", fill: "#D5AC6C" }),
      /* @__PURE__ */ f("polygon", { points: "184.6,68.9 111.5,103.7 111.5,85.5 184.6,50.7", fill: "#B28B4E" })
    ] }),
    /* @__PURE__ */ k("g", { stroke: "#A32409", strokeWidth: "1.1", children: [
      /* @__PURE__ */ f("polygon", { points: "49.4,61.2 73.3,72.5 67.5,75.2 43.7,63.9", fill: "#FF7050" }),
      /* @__PURE__ */ f("polygon", { points: "43.7,71.8 67.5,83.1 67.5,75.2 43.7,63.9", fill: "#F0421F" }),
      /* @__PURE__ */ f("polygon", { points: "73.3,80.4 67.5,83.1 67.5,75.2 73.3,72.5", fill: "#C42D12" })
    ] })
  ] });
}
function H6({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
  return /* @__PURE__ */ k(
    "div",
    {
      className: q("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...s ? { "data-tauri-drag-region": !0 } : {},
      children: [
        s ? /* @__PURE__ */ f("div", { className: "fixed inset-x-0 top-0 z-[1] h-[84px]", "data-tauri-drag-region": !0 }) : null,
        e,
        /* @__PURE__ */ f("div", { className: "relative flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function K3({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ f(
    "div",
    {
      onContextMenu: n,
      className: q("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function G6({ children: e, className: t }) {
  return /* @__PURE__ */ f(K3, { className: q("items-center justify-center", t), children: e });
}
const cd = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, qp = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function Kp(e, t) {
  return qp.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const q6 = (e, t) => qp.has(e.kind) && Kp(e, t), Y3 = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function K6({ items: e, saved: t, onManage: n, plain: i, using: r }) {
  return /* @__PURE__ */ k("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ f("ul", { className: "flex flex-col", children: e.map((s) => {
      const o = !!t?.length && !Kp(s, t);
      return /* @__PURE__ */ k("li", { "aria-current": r?.includes(s.name) ? "step" : void 0, className: i ? Y3(!!r?.includes(s.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ f("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ f(
          "span",
          {
            className: "size-2 rounded-full",
            style: s.kind === "oring" ? { border: `2px solid ${cd.oring}` } : { backgroundColor: cd[s.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ k("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ f("span", { className: "text-[13px] leading-[18px]", children: s.name }),
          s.note ? /* @__PURE__ */ f("span", { className: "text-[12px] leading-4 font-normal text-muted", children: s.note }) : null,
          o ? /* @__PURE__ */ f("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ k("span", { className: i ? `text-label shrink-0 text-ink ${r?.includes(s.name) ? "font-semibold" : ""}` : "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
          "×",
          s.count
        ] })
      ] }, s.name);
    }) }),
    n ? /* @__PURE__ */ f(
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
function Y6(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function X6({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
          /* @__PURE__ */ f("div", { className: r ? "min-w-12 flex-1" : "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function Q6() {
  return /* @__PURE__ */ f("div", { className: "h-full w-px bg-line" });
}
function X3({ children: e, className: t }) {
  return /* @__PURE__ */ f("div", { className: q("flex h-full items-center px-4", t), children: e });
}
function Z6({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ f(X3, { className: n, children: /* @__PURE__ */ k("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ f("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ f("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function J6({ children: e, className: t }) {
  return /* @__PURE__ */ f("div", { className: q("flex h-full items-center gap-1 px-3", t), children: e });
}
const Q3 = yn(null);
function eM({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Te(Q3);
  return /* @__PURE__ */ k("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ f("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ f(
      Ip,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ k("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ f(co, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ f("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ f("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const Z3 = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function tM({ hand: e, problem: t, print: n, actions: i, printRef: r, handRef: s }) {
  return /* @__PURE__ */ k("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ f("section", { ref: s, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    /* @__PURE__ */ k("section", { ref: r, "aria-label": "Print", className: `panel mt-auto min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ k("div", { className: "min-h-0 overflow-y-auto", style: Z3, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ f("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null
    ] })
  ] });
}
function nM({ children: e, plain: t }) {
  return /* @__PURE__ */ k("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ f("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ f("span", { className: "text-label text-ink", children: e })
  ] });
}
const ud = se.out;
function iM({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ f(_e, { children: e ? /* @__PURE__ */ f(J3, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function J3({ expected: e, label: t, onStop: n }) {
  const i = me(), [r] = F(() => performance.now()), [s, o] = F(0), [a, l] = F(!1);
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
      animate: { opacity: 1, y: 0, transition: { duration: Q.settle, ease: ud, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Q.settle, ease: ud },
      className: "panel chrome pointer-events-none relative flex h-8 shrink-0 items-center gap-2.5 overflow-hidden rounded-[8px] pr-3.5 pl-3",
      children: [
        /* @__PURE__ */ f(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ f("span", { className: "text-label whitespace-nowrap text-ink", children: t }),
        /* @__PURE__ */ f("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: Zn(s) }),
        n ? /* @__PURE__ */ f(
          "button",
          {
            type: "button",
            title: "Stop, and put the old value back",
            onClick: n,
            className: "text-label pointer-events-auto -mr-1.5 rounded-[4px] px-1.5 py-0.5 font-medium text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-accent",
            children: "Stop"
          }
        ) : null,
        e ? /* @__PURE__ */ f("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ f(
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
const e4 = se.out, t4 = se.inOut, jt = 31, Nr = 226, Us = Nr - jt, n4 = 700, i4 = 7;
function r4(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => Us / e * i >= i4) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: jt - 1 + (r + 1) * n * Us / e, long: (r + 1) % 5 === 0 }));
}
function o4({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = me() === !0, o = rt(), a = jr(jt), l = jr(0), c = I(r);
  c.current = r;
  const [u, d] = F(t), h = jt + Us * Math.min(1, Math.max(0, e / t)), m = I({ to: h, total: t });
  m.current = { to: h, total: t };
  const p = I(jt), g = I(void 0);
  O(() => {
    if (i) return;
    const w = (M) => {
      clearTimeout(g.current), g.current = void 0, p.current = m.current.to, d(m.current.total), s ? a.jump(p.current) : _n(a, p.current, M ? { duration: Q.arrive, ease: t4 } : { duration: Q.settle, ease: e4 });
    };
    h >= p.current ? w(!1) : g.current ??= setTimeout(() => w(!0), n4);
  }, [h, t, i, s]), O(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), O(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, p.current = jt, s) return c.current?.();
    let w;
    const M = _n(a, jt, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        w = _n(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      M.stop(), w?.stop();
    };
  }, [i, s]);
  const x = Mr(a, (w) => Math.min(w + 4, Nr)), b = Mr(a, (w) => Math.max(0, w - 24)), v = Mr(a, (w) => w > jt + 0.5 ? 1 : 0);
  return /* @__PURE__ */ f("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ k("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ k("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ f(G.line, { x1: x, x2: Nr, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ f("path", { d: `M${Nr} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ f("clipPath", { id: o, children: /* @__PURE__ */ f(G.rect, { x: "24", y: "0", width: b, height: "30" }) }),
    /* @__PURE__ */ k(G.g, { style: { opacity: v }, children: [
      /* @__PURE__ */ f(G.rect, { x: "24", y: "17", width: b, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ f("path", { clipPath: `url(#${o})`, d: r4(u).map(({ at: w, long: M }) => `M${w.toFixed(1)} 17.5v${M ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
    ] }),
    /* @__PURE__ */ k(G.g, { style: { x: a }, children: [
      /* @__PURE__ */ f("path", { d: "M0 16V28.5", stroke: "#2B3748", strokeWidth: "3.4" }),
      /* @__PURE__ */ f("path", { d: "M0 16V28.5", stroke: "#CBD3DE", strokeWidth: "1.4" })
    ] }),
    /* @__PURE__ */ k(G.g, { style: { x: l }, stroke: "#A32409", strokeWidth: "1.1", strokeLinejoin: "round", children: [
      /* @__PURE__ */ f("path", { d: "M1 8.5A7 7 0 0 1 8 1.5H20A9 9 0 0 1 29 10.5V27.5H3A2 2 0 0 1 1 25.5Z", fill: "#F0421F" }),
      /* @__PURE__ */ f("circle", { cx: "14.5", cy: "14", r: "7", fill: "#FF7050" }),
      /* @__PURE__ */ f("circle", { cx: "14.5", cy: "14", r: "2", fill: "#A32409", stroke: "none" })
    ] })
  ] }) });
}
const s4 = 12, a4 = 700;
function rM({ open: e = !0, ...t }) {
  return /* @__PURE__ */ f(_e, { children: e ? /* @__PURE__ */ f(l4, { ...t }, "waiting") : null });
}
function l4({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = Fa(), [a] = F(() => performance.now()), [l, c] = F(0);
  O(() => {
    const v = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(v);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, h] = F(null), [m, p] = F(!1);
  O(() => {
    if (u)
      return h({ done: n, total: i }), p(!1);
    const v = setTimeout(() => p(!0), a4);
    return () => clearTimeout(v);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, x = I(!1), b = () => {
    if (!s) return o();
    x.current = !0, h(null);
  };
  return O(() => {
    !s && !g && o();
  }, [s, g === null]), /* @__PURE__ */ k("div", { "aria-hidden": s ? void 0 : !0, className: q("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ f("span", { "aria-hidden": "true", style: ll(al.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ k("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ f("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ f("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ k("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ k("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ f(o4, { ...g, label: e, over: !s || m && !u, onGone: b }),
          /* @__PURE__ */ f("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ k(G.span, { initial: x.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: Q.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ f("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ f("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ f("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: Zn(l) })
        ] })
      ] }),
      /* @__PURE__ */ f("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= s4 ? r : null })
    ] })
  ] });
}
const Yp = se.out, c4 = 3e3;
function oM({ on: e }) {
  const t = me();
  return /* @__PURE__ */ f(_e, { children: e ? /* @__PURE__ */ f(
    G.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Q.settle, ease: Yp },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function sM({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = me(), a = I(e), [l, c] = F(!1), [u, d] = F(!1), h = u || r;
  O(() => {
    const g = a.current;
    if (a.current = e, d(!1), e || !g || !i) return c(!1);
    c(!0);
    const x = setTimeout(() => c(!1), c4);
    return () => clearTimeout(x);
  }, [e]);
  const m = e ? "working" : l ? "finished" : null, p = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : Q.settle, ease: Yp }
  };
  return /* @__PURE__ */ f("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ f(_e, { mode: "popLayout", initial: !1, children: m ? /* @__PURE__ */ f(
    G.div,
    {
      ...p,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: m === "working" ? /* @__PURE__ */ k(K, { children: [
        /* @__PURE__ */ f(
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
          /* @__PURE__ */ f("span", { className: "truncate text-muted", children: t.where }),
          /* @__PURE__ */ f(
            "button",
            {
              type: "button",
              onClick: t.onOpen,
              className: "shrink-0 rounded-[3px] font-medium whitespace-nowrap text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              children: t.open
            }
          )
        ] }) : n ? /* @__PURE__ */ f("span", { className: "truncate text-muted max-sm:hidden", children: n }) : null,
        s ? /* @__PURE__ */ k(
          "button",
          {
            type: "button",
            disabled: h,
            onClick: () => {
              d(!0), s();
            },
            className: "ml-1 flex h-7 shrink-0 items-center gap-[7px] rounded-[3px] border border-line px-2.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:text-muted",
            children: [
              /* @__PURE__ */ f("span", { "aria-hidden": !0, className: "size-2 rounded-[1px] bg-current" }),
              h ? "Stopping" : "Stop"
            ]
          }
        ) : /* @__PURE__ */ f("span", { className: "w-1.5" })
      ] }) : /* @__PURE__ */ k(K, { children: [
        /* @__PURE__ */ f("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ f("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ f("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    m
  ) : null }) });
}
const u4 = se.out;
function aM({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = me() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ k(
    G.div,
    {
      ...o,
      transition: { duration: s ? 0 : Q.settle, ease: u4 },
      className: q("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ f("span", { className: "text-caption text-muted", children: "Update" }),
        /* @__PURE__ */ k("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ k("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ f("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ k("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ f(we, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ f(we, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const d4 = se.out, f4 = { duration: Q.settle, ease: d4 }, h4 = { duration: 0 };
function p4({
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
    const h = (m) => {
      !a.current || d !== s.current || (r.current = m, i(m), o.current = setTimeout(() => {
        !a.current || d !== s.current || (r.current = "idle", i("idle"));
      }, t));
    };
    Promise.resolve().then(() => l.current()).then(
      () => h("success"),
      () => h("error")
    );
  }, [c, t]);
  return O(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: u, pending: n === "pending" };
}
function m4({ still: e }) {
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
      transition: e ? void 0 : { duration: Q.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ f("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function dd({ d: e, extra: t }) {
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
        /* @__PURE__ */ f("path", { d: e }),
        t ? /* @__PURE__ */ f("path", { d: t }) : null
      ]
    }
  );
}
function lM({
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
  const c = me(), { status: u, run: d, pending: h } = p4({ action: r, resetAfter: s }), m = c ? h4 : f4, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ f(m4, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ f(dd, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ f(dd, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = p.find((x) => x.key === u) ?? p[0];
  return /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f(
      we,
      {
        variant: o,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (Hn("press"), d());
        },
        children: /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((x) => /* @__PURE__ */ k(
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
    /* @__PURE__ */ f("span", { role: "status", "aria-live": "polite", className: "sr-only", children: u === "success" ? n : u === "error" ? i : "" })
  ] });
}
const fd = se.out;
function g4(e, t = 900) {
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
function cM({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = g4(e, i), l = me(), c = t ? t(e) : String(e), [u, d] = F(c);
  O(() => {
    const p = setTimeout(() => d(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : Q.settle, ease: fd }, m = { duration: l ? 0 : Q.tick * 2, ease: fd };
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
        s ? /* @__PURE__ */ f(
          G.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: o ? 1 : 0 },
            transition: h,
            className: q(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              s === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ f("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ f(_e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ f(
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
        /* @__PURE__ */ f("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ f(_e, { initial: !1, children: o && s ? /* @__PURE__ */ f(
          G.svg,
          {
            viewBox: "0 0 256 256",
            fill: "currentColor",
            initial: l ? { opacity: 0 } : { opacity: 0, scale: 0.4 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, transition: h },
            transition: h,
            className: "col-start-1 row-start-1 block size-[0.68em]",
            children: s === "up" ? /* @__PURE__ */ f("path", { d: "M128 68 L210 180 H46 Z" }) : /* @__PURE__ */ f("path", { d: "M128 188 L46 76 H210 Z" })
          },
          `${a}-${s}`
        ) : null }) }),
        /* @__PURE__ */ f("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${u}` : u })
      ]
    }
  );
}
const y4 = se.out, hd = [100, 93, 97, 88, 95, 91];
function x4(e, t) {
  return t > 1 && e === t - 1 ? 62 : hd[(e * 7 + 3) % hd.length];
}
function b4({ loading: e, delay: t = 120, minVisible: n = 380 }) {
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
function uM({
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
  const { showSkeleton: c } = b4({ loading: e, delay: s, minVisible: o }), u = me(), d = I(null), h = I(null), [m, p] = F(!1), g = r ?? n * i, x = { duration: u ? 0 : Q.settle, ease: y4 };
  return O(() => {
    const b = d.current;
    if (!b || typeof ResizeObserver > "u") return;
    const v = () => p(b.scrollHeight - b.clientHeight > 1);
    v();
    const w = new ResizeObserver(v);
    return w.observe(b), h.current && w.observe(h.current), () => w.disconnect();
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
        /* @__PURE__ */ f(
          G.div,
          {
            ref: h,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: c ? 0 : 1 },
            transition: x,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ f(_e, { initial: !1, children: c ? /* @__PURE__ */ f(
          G.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: x,
            children: Array.from({ length: n }, (b, v) => /* @__PURE__ */ f("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ f("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${x4(v, n)}%` } }) }, v))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ f("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const pd = se.out, md = 0.35, w4 = 2200;
function dM({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = me(), l = rt(), [c, u] = F(0), d = e === null;
  O(() => {
    if (!d || a) return;
    const w = performance.now();
    let M = requestAnimationFrame(function A() {
      const E = md * (1 - Math.exp(-(performance.now() - w) / w4));
      u((N) => Math.max(N, E)), md - E > 2e-3 && (M = requestAnimationFrame(A));
    });
    return () => cancelAnimationFrame(M);
  }, [d, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(d ? c : 0, h), p = n ? Math.round(m * n) / n : m, g = Math.round(p * 100), x = !d && p >= 1, b = d ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, v = { duration: a ? 0 : Q.settle, ease: pd };
  return /* @__PURE__ */ k("div", { className: q("w-full", o), children: [
    /* @__PURE__ */ k("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ f("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ k("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ f(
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
    /* @__PURE__ */ f(
      "div",
      {
        role: "progressbar",
        "aria-labelledby": l,
        "aria-valuemin": 0,
        "aria-valuemax": t,
        ...b,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ f("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (w, M) => /* @__PURE__ */ f(
          G.span,
          {
            "data-lit": M < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: M < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Q.tick, ease: pd }
          },
          M
        )) }) : /* @__PURE__ */ f(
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
    /* @__PURE__ */ f("span", { "aria-live": "polite", className: "sr-only", children: x ? s : d ? r : "" })
  ] });
}
const Xo = se.out, gd = { duration: 0 }, yd = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function v4({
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
  }, []), u = be(() => c("folded"), [c]), d = be(() => c("open"), [c]), h = be(() => c(o === "open" ? "folded" : "open"), [c, o]), m = be(() => {
    c("dismissed"), l.current?.();
  }, [c]);
  return {
    state: o,
    open: o === "open",
    folded: o === "folded",
    dismissed: o === "dismissed",
    fold: u,
    expand: d,
    toggle: h,
    dismiss: m
  };
}
function fM({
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
  const h = me() === !0, m = rt(), p = `${m}-body`, g = `${m}-title`, { state: x, open: b, dismissed: v, toggle: w, fold: M, dismiss: A } = v4({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), E = !!(t || n || i), N = { duration: h ? 0 : Q.settle, ease: Xo };
  return /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f(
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
            className: q("rounded-[12px] border", yd[r].surface, d),
            children: [
              /* @__PURE__ */ k("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ f("span", { "aria-hidden": "true", className: q("flex shrink-0", yd[r].mark), children: /* @__PURE__ */ f(J, { name: r === "neutral" ? "box" : "warning" }) }),
                E ? /* @__PURE__ */ k(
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
                      /* @__PURE__ */ f("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ f(
                        G.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: b ? 180 : 0 },
                          transition: h ? gd : { duration: Q.tick, ease: Xo },
                          children: /* @__PURE__ */ f(J, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ f("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ f(co, { icon: "xmark", label: u, onClick: A }) : null
              ] }),
              E ? /* @__PURE__ */ f(
                G.div,
                {
                  id: p,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: h ? gd : { height: N, opacity: { duration: Q.tick, ease: Xo, delay: b ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ k("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
                    t ? /* @__PURE__ */ f("p", { className: "text-[12.5px] leading-relaxed text-muted", children: t }) : null,
                    n,
                    i ? /* @__PURE__ */ f("div", { className: "mt-2", children: i }) : null
                  ] })
                }
              ) : null
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ f("span", { role: "status", "aria-live": "polite", className: "sr-only", children: x === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const k4 = se.out, Xp = { duration: 0 }, M4 = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function hM({ linger: e = 2e3 } = {}) {
  const [t, n] = F(null), i = I(0), r = I(null), s = be(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = be(
    (d) => {
      s(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...d, id: h, tone: "working" }), h;
    },
    [s]
  ), a = be((d) => {
    n((h) => h && { ...h, ...d });
  }, []), l = be(() => {
    s(), n(null);
  }, [s]), c = be(
    (d) => {
      n((h) => h && { ...h, ...d, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), u = be(
    (d) => {
      s(), n((h) => h && { ...h, ...d, tone: "fail" });
    },
    [s]
  );
  return O(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: u, dismiss: l };
}
function pM({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = me() === !0, s = T4(e, r ? 0 : Q.settle * 1e3), o = !e && s !== null, [a, l] = F(""), c = I(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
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
        transition: r ? Xp : { duration: Q.settle, ease: k4 },
        style: { transformOrigin: "50% 0%" },
        className: q(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ f(S4, { tone: u, reduced: r }),
          /* @__PURE__ */ k("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ f("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: s.title }),
            s.detail ? /* @__PURE__ */ f(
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
          t && u !== "working" ? /* @__PURE__ */ f(co, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ f("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function T4(e, t) {
  const [n, i] = F(e);
  return e && e !== n && i(e), O(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function S4({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ f("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ f(J, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ f("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ f(J, { name: "warning" }) }) : /* @__PURE__ */ f(
    G.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Xp : M4,
      children: /* @__PURE__ */ f(J, { name: "loader" })
    }
  );
}
const A4 = se.out, xd = { duration: 0 }, C4 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function mM({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = C4,
  className: r
}) {
  const s = me() === !0, [o, a] = F(0);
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
        /* @__PURE__ */ f(_e, { initial: !1, children: e > 0 ? /* @__PURE__ */ k(
          G.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: xd } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? xd : { duration: Q.settle, ease: A4 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ f("span", { "aria-hidden": "true", className: q("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ f(J, { name: "arrow-up" }) }),
              /* @__PURE__ */ f("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ f("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const Qp = se.out, Vn = { duration: 0 };
function N4({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function P4({ reduced: e }) {
  return /* @__PURE__ */ f("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ f(
    G.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Q.settle, ease: Qp }
    }
  ) });
}
function E4() {
  return /* @__PURE__ */ f("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ f("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function D4({ reduced: e }) {
  return /* @__PURE__ */ k(
    G.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Vn : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ f("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ f("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const L4 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function gM({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = N4({ steps: e, current: t, failed: n }), l = me() === !0, [c, u] = F("");
  O(() => {
    if (!a) return;
    const h = setTimeout(() => u(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const d = { duration: l ? 0 : Q.settle, ease: Qp };
  return /* @__PURE__ */ k("div", { className: q("w-full", r), children: [
    /* @__PURE__ */ f("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((h) => /* @__PURE__ */ k(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ f("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ f(_e, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ f(
            G.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Vn },
              transition: d,
              children: /* @__PURE__ */ f(P4, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ f(
            G.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Vn },
              transition: d,
              children: /* @__PURE__ */ f(E4, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ f(
            G.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Vn },
              transition: d,
              children: /* @__PURE__ */ f(D4, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ f(
            G.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Vn },
              transition: Vn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ f("span", { className: q("text-caption min-w-0 flex-1 truncate transition-colors", L4[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ f(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: q(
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
    /* @__PURE__ */ f("span", { role: "status", className: "sr-only", children: c }),
    /* @__PURE__ */ f("span", { className: "sr-only", "aria-live": o || n ? "polite" : "off", children: o ? "Run complete" : n ? "Run failed" : "" })
  ] });
}
const R4 = se.out, Zp = /-?\d*\.?\d+/g, V4 = "12", I4 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function F4(e) {
  const t = e.match(Zp);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function O4(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(Zp, V4);
    return { key: s, d: l, visible: !F4(l) };
  });
}
function yM({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = I4[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = ht(() => O4(o, a), [o, a]), u = me() ? { duration: 0 } : { duration: Q.settle, ease: R4 };
  return /* @__PURE__ */ f(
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
      children: l.map((d) => /* @__PURE__ */ f(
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
const Jp = se.out;
function B4({ value: e }) {
  const t = me() === !0;
  return /* @__PURE__ */ f("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ f(_e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ f(
    G.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: Jp },
      children: e
    },
    e
  ) }) });
}
function xM({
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
    s.current || (s.current = !0, Hn("scan"));
  }, [o]);
  const a = Wa(!0), l = e[0];
  if (!l) return null;
  const c = i + o, u = Math.min(i + 1, c), d = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ k("div", { className: q("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ k("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ k("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ f(B4, { value: u }),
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
    /* @__PURE__ */ f(G.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ f("div", { ref: a.ref, children: /* @__PURE__ */ f(_e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ k(
      G.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Q.settle, ease: Jp },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ f("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ f("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ f("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ f(we, { variant: h.variant ?? "outline", onClick: () => d(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const z4 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function $4(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function bd(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(z4);
  if (!n) return t;
  for (const i of $4(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function j4(e, t) {
  const n = bd(e), i = bd(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function W4(e, t) {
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
function _4(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const wd = 12;
function bM({ input: e, className: t }) {
  const [n, i] = F(null), [r, s] = F(!1), o = Wa(n !== null), a = _4(e), l = a?.before !== void 0 ? j4(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = W4(a.before ?? "", a.after), d = r ? u : u.slice(0, wd);
  return /* @__PURE__ */ k("div", { className: q("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ f("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ f(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((m) => m === h ? null : h),
        className: q(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ f(G.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ f("div", { ref: o.ref, children: n !== null && u.length > 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((h, m) => /* @__PURE__ */ k(
        "span",
        {
          className: q(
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
      !r && u.length > wd ? /* @__PURE__ */ f(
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
const em = se.out;
function wM({ active: e, label: t = "Drop the photo here" }) {
  const n = me() === !0;
  return /* @__PURE__ */ f(_e, { initial: !1, children: e ? /* @__PURE__ */ f(
    G.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: em },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ f("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function vM({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = F(0), o = me() === !0;
  return O(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ f("span", { "aria-hidden": "true", className: q("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ f(_e, { initial: !1, children: /* @__PURE__ */ f(
    G.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : Q.settle, ease: em },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function kM(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  vv as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  N6 as AddPrinterDialog,
  xM as ApprovalCard,
  f6 as AssistantMarkdown,
  W3 as BlurUpImage,
  d6 as BuildCard,
  we as Button,
  eM as ChatPanel,
  fM as CollapsibleBanner,
  B6 as ConfirmDialog,
  vM as CyclingPlaceholder,
  g6 as DesignsCard,
  wM as DropHint,
  bM as EditChips,
  _6 as EmptyProject,
  W6 as EmptyShelf,
  A6 as ExportMenu,
  Lp as Floating,
  X6 as FloatingHeader,
  Q3 as FoldChatContext,
  K6 as HardwareList,
  X3 as HeaderCell,
  Q6 as HeaderDivider,
  J6 as HeaderIcons,
  Z6 as HeaderStack,
  V3 as HoldToConfirm,
  J as Icon,
  co as IconButton,
  yM as IconMorph,
  jp as IsoBox,
  pM as LiveActivity,
  lM as LoadingButton,
  z6 as Lockup,
  p6 as MeasurementCard,
  tl as Menu,
  mM as NewItemsPill,
  U6 as NothingMatches,
  b6 as PRINTER,
  Ip as PanelStrip,
  $6 as PartCard,
  tM as PartRail,
  S6 as PartSize,
  C6 as PrinterMenu,
  dM as ProgressBar,
  j6 as ProjectCard,
  Ls as SegmentedControl,
  x6 as SizeCard,
  uM as SkeletonSwap,
  h6 as SpecCard,
  H6 as Stage,
  iM as StageBuilding,
  K3 as StageColumn,
  G6 as StageEmpty,
  nM as StageNotice,
  rM as StageWaiting,
  sM as StageWorking,
  gM as TaskSteps,
  Ph as ToolStepCard,
  Ub as ToolStepGroup,
  aM as UpdateCard,
  cM as ValueFlash,
  T6 as ViewerIsland,
  oM as WorkingFrame,
  y6 as askedSizes,
  id as bedLine,
  al as brand,
  W4 as changedLines,
  Cv as changedSize,
  Th as clock,
  O6 as colorName,
  V6 as countName,
  Hn as cue,
  R6 as currentVariant,
  m3 as decimals,
  j4 as diffDefaults,
  Sv as dimensionSource,
  L6 as dirtyValues,
  Q as duration,
  se as ease,
  Zn as elapsedLabel,
  Ah as formatBbox,
  ja as inches,
  u6 as initials,
  Bp as isCount,
  pn as isDark,
  I6 as isLength,
  bd as keywordDefaults,
  C5 as motionUnit,
  q6 as owned,
  F6 as paramWords,
  kM as photoDescription,
  Y3 as plainRow,
  v6 as plug,
  P6 as rangeFor,
  E6 as readSize,
  n6 as readSoundPrefs,
  ig as readThemeChoice,
  Sh as relativeTime,
  $a as rev,
  sl as saidIn,
  i6 as setSoundEnabled,
  r6 as setSoundVolume,
  o6 as setThemeChoice,
  m6 as settledDesigns,
  D6 as sizeSaid,
  _4 as sourceEdit,
  c6 as stackLabel,
  s6 as startTheme,
  k6 as steer,
  M6 as step,
  rd as tidy,
  w6 as toolUnits,
  Y6 as totalHardware,
  Fp as typedNumber,
  zp as unitOf,
  p4 as useAsyncAction,
  Wa as useAutoHeight,
  gp as useBeside,
  j3 as useBlurUpImage,
  v4 as useCollapsibleBanner,
  yp as useContextMenu,
  a6 as useCopyToClipboard,
  R3 as useHoldToConfirm,
  Dd as useIsDark,
  hM as useLiveActivity,
  b4 as useSkeletonSwap,
  N4 as useTaskSteps,
  g4 as useValueFlash,
  Ze as words
};
