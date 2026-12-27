import * as Kr from "react";
import { useSyncExternalStore as lm, useState as I, useRef as F, useEffect as O, useCallback as be, createContext as xn, useLayoutEffect as qe, useId as ot, useContext as Te, useInsertionEffect as Hs, useMemo as pt, Children as cm, isValidElement as um, Fragment as Gs, createElement as dm, forwardRef as qs, Component as fm, useImperativeHandle as xd } from "react";
import { jsx as f, jsxs as k, Fragment as K } from "react/jsx-runtime";
import q from "clsx";
import hm from "react-markdown";
import { MathUtils as un, Mesh as pe, Ray as pm, Matrix4 as Hn, Vector3 as R, Group as he, MeshStandardMaterial as bd, MeshBasicMaterial as ze, GreaterDepth as mm, DoubleSide as bn, IncrementWrapStencilOp as ho, BackSide as gm, AlwaysStencilFunc as ym, DecrementWrapStencilOp as po, FrontSide as xm, Color as vt, LineBasicMaterial as At, BufferAttribute as Dt, PlaneGeometry as Yr, SphereGeometry as Oi, BufferGeometry as wn, LineSegments as Mi, EdgesGeometry as Ks, Box3 as rt, Quaternion as Ar, Frustum as bm, SRGBColorSpace as wm, BoxGeometry as wd, Vector2 as dt, Triangle as vd, Euler as Xo, RingGeometry as vm, CylinderGeometry as km, LatheGeometry as Mm, WebGLRenderTarget as Tm, Scene as Qo, OrthographicCamera as Sm, ShaderMaterial as kd, DirectionalLight as Am, ShadowMaterial as Cm, NeutralToneMapping as Nm, PCFShadowMap as Pm, PMREMGenerator as Em, WebGLRenderer as Dm, Plane as Md, ReplaceStencilOp as mo, NotEqualStencilFunc as Lm, PerspectiveCamera as Rm, Raycaster as Vm, Box2 as Fm, Sphere as Im } from "three";
import { LineMaterial as Ht } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as ft } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as pn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as Om } from "three/addons/controls/OrbitControls.js";
import { createPortal as Td } from "react-dom";
import { GLTFLoader as Ml } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as Bm } from "three/addons/environments/RoomEnvironment.js";
const Sd = {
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
function zm(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Sd, e);
}
const Ys = 0.05, $m = 0.05, jm = 1e-3, Wm = 4;
function _m(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Ys);
}
function Um(e, t, n, i) {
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
function Hm(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function Gm(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Ys));
}
function qm(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(jm) / Math.log(e.feedback)));
}
let go = null;
function Km(e) {
  if (go)
    return go;
  const t = e.createGain();
  t.gain.value = Wm;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), go = t, t;
}
function Tl(e, t, n) {
  const i = e.currentTime, r = Km(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? Hm(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? _m(e, s, l, c) : Um(e, s, l, c);
  }
  const a = (Gm(t) + qm(t.shimmer) + $m) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let Qi = null, Zo = !0, Jo = 1;
function Ad(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Ym(e) {
  typeof e == "boolean" && (Zo = e);
}
function Xm(e) {
  Jo = Ad(e, Jo);
}
function Qm() {
  if (Qi)
    return Qi;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Qi = new e();
  } catch {
    return null;
  }
  return Qi;
}
function Zm(e = "chime", t) {
  if (!Zo || !zm(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Jo * Ad(t?.volume, 1);
  if (n === 0)
    return;
  const i = Qm();
  if (!i)
    return;
  const r = Sd[e];
  if (i.state === "running")
    Tl(i, r, n);
  else
    try {
      i.resume().then(() => {
        Zo && i.state === "running" && Tl(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const jn = "nurb-sound-enabled", Xs = "nurb-sound-volume", Sl = "nurb-completion-sound", Qs = 0.6;
function an(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Cr(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Zs(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Qs;
}
function Q4() {
  const e = an(Sl);
  e !== null && (e === "off" && an(jn) === null && Cr(jn, "off"), Cr(Sl, null));
  const t = an(jn) !== "off", n = an(Xs), i = n === null ? Qs : Zs(Number(n));
  return Js(t, i), { enabled: t, volume: i };
}
function Z4(e) {
  Cr(jn, e ? null : "off"), Js(e, Jm());
}
function J4(e) {
  const t = Zs(e);
  Cr(Xs, String(t)), Js(an(jn) !== "off", t);
}
function Jm() {
  const e = an(Xs);
  return e === null ? Qs : Zs(Number(e));
}
function Js(e, t) {
  try {
    Ym(e), Xm(t);
  } catch {
  }
}
function Gn(e, t) {
  if (!(typeof window > "u") && an(jn) !== "off")
    try {
      Zm(e, t);
    } catch {
    }
}
const es = "nurb-theme", Cd = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function eg() {
  let e = null;
  try {
    e = localStorage.getItem(es);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function ts() {
  const e = eg(), t = e === "dark" || e === "system" && !!Cd?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function e6(e) {
  try {
    e === "system" ? localStorage.removeItem(es) : localStorage.setItem(es, e);
  } catch {
  }
  ts();
}
function t6() {
  ts(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), Cd?.addEventListener("change", ts);
}
const mn = () => document.documentElement.dataset.theme === "dark", tg = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Nd = () => lm(tg, mn, () => !1), Z = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, se = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function n6({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = I("idle"), s = F(null);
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
        else if (!ng(l)) throw new Error("clipboard unavailable");
        Gn("success"), t?.(l), o("copied");
      } catch (c) {
        Gn("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function ng(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const ig = {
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
      children: ig[e]
    }
  );
}
const ea = xn({});
function Bi(e) {
  const t = F(null);
  return t.current === null && (t.current = e()), t.current;
}
const rg = typeof window < "u", Ti = rg ? qe : O, zi = /* @__PURE__ */ xn(null);
function ta(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function gn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const mt = (e, t, n) => n > t ? t : n < e ? e : n;
function ns(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let vn = () => {
}, tt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (vn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(ns(t, n));
}, tt = (e, t, n) => {
  if (!e)
    throw new Error(ns(t, n));
});
const Ct = {}, na = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), ia = (e) => typeof e == "object" && e !== null, ra = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Pd(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const ht = /* @__NO_SIDE_EFFECTS__ */ (e) => e, $i = (...e) => e.reduce((t, n) => (i) => n(t(i))), qn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Nr {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return ta(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    gn(this.subscriptions, t);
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
const Xe = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Je = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Ed = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Al = /* @__PURE__ */ new Set();
function Xr(e, t, n) {
  e || Al.has(t) || (console.warn(ns(t, n)), Al.add(t));
}
const og = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Dd = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, sg = 1e-7, ag = 12;
function lg(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = Dd(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > sg && ++a < ag);
  return o;
}
// @__NO_SIDE_EFFECTS__
function ji(e, t, n, i) {
  if (e === t && n === i)
    return ht;
  const r = (s) => lg(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : Dd(r(s), t, i);
}
const Ld = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, oa = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Rd = /* @__PURE__ */ ji(0.33, 1.53, 0.69, 0.99), sa = /* @__PURE__ */ oa(Rd), Vd = /* @__PURE__ */ Ld(sa), Fd = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * sa(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), aa = (e) => 1 - Math.sin(Math.acos(e)), Id = /* @__PURE__ */ oa(aa), Od = /* @__PURE__ */ Ld(aa), cg = /* @__PURE__ */ ji(0.42, 0, 1, 1), ug = /* @__PURE__ */ ji(0, 0, 0.58, 1), Bd = /* @__PURE__ */ ji(0.42, 0, 0.58, 1), zd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function $d(e, t) {
  return /* @__PURE__ */ zd(e) ? e[og(0, e.length, t)] : e;
}
const jd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Cl = {
  linear: ht,
  easeIn: cg,
  easeInOut: Bd,
  easeOut: ug,
  circIn: aa,
  circInOut: Od,
  circOut: Id,
  backIn: sa,
  backInOut: Vd,
  backOut: Rd,
  anticipate: Fd
}, dg = (e) => typeof e == "string", Nl = (e) => {
  if (/* @__PURE__ */ jd(e)) {
    tt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ ji(t, n, i, r);
  } else if (dg(e))
    return tt(Cl[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Cl[e];
  return e;
}, Zi = [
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
function fg(e) {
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
const hg = 40;
function Wd(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = Zi.reduce((w, M) => (w[M] = fg(s), w), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: h, render: m, postRender: p } = o, g = () => {
    const w = Ct.useManualTiming, M = w ? r.timestamp : performance.now();
    n = !1, w || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(M - r.timestamp, hg), 1)), r.timestamp = M, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, x = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Zi.reduce((w, M) => {
    const A = o[M];
    return w[M] = (D, N = !1, P = !1) => (n || x(), A.schedule(D, N, P)), w;
  }, {}), cancel: (w) => {
    for (let M = 0; M < Zi.length; M++)
      o[Zi[M]].cancel(w);
  }, state: r, steps: o };
}
const { schedule: ie, cancel: Nt, state: ke, steps: yo } = /* @__PURE__ */ Wd(typeof requestAnimationFrame < "u" ? requestAnimationFrame : ht, !0);
let hr;
function pg() {
  hr = void 0;
}
const Be = {
  now: () => (hr === void 0 && Be.set(ke.isProcessing || Ct.useManualTiming ? ke.timestamp : performance.now()), hr),
  set: (e) => {
    hr = e, queueMicrotask(pg);
  }
}, Wn = (e) => Math.round(e * 1e5) / 1e5, _d = (e) => (t) => typeof t == "string" && t.startsWith(e), Ud = /* @__PURE__ */ _d("--"), mg = /* @__PURE__ */ _d("var(--"), la = (e) => mg(e) ? gg.test(e.split("/*")[0].trim()) : !1, gg = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Pl(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Xn = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Si = {
  ...Xn,
  transform: (e) => mt(0, 1, e)
}, Ji = {
  ...Xn,
  default: 1
}, ca = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function yg(e) {
  return e == null;
}
const xg = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, ua = (e, t) => (n) => !!(typeof n == "string" && xg.test(n) && n.startsWith(e) || t && !yg(n) && Object.prototype.hasOwnProperty.call(n, t)), Hd = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(ca);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, bg = (e) => mt(0, 255, e), xo = {
  ...Xn,
  transform: (e) => Math.round(bg(e))
}, ln = {
  test: /* @__PURE__ */ ua("rgb", "red"),
  parse: /* @__PURE__ */ Hd("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + xo.transform(e) + ", " + xo.transform(t) + ", " + xo.transform(n) + ", " + Wn(Si.transform(i)) + ")"
};
function wg(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const is = {
  test: /* @__PURE__ */ ua("#"),
  parse: wg,
  transform: ln.transform
}, Wi = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Mt = /* @__PURE__ */ Wi("deg"), bt = /* @__PURE__ */ Wi("%"), z = /* @__PURE__ */ Wi("px"), vg = /* @__PURE__ */ Wi("vh"), kg = /* @__PURE__ */ Wi("vw"), El = {
  ...bt,
  parse: (e) => bt.parse(e) / 100,
  transform: (e) => bt.transform(e * 100)
}, In = {
  test: /* @__PURE__ */ ua("hsl", "hue"),
  parse: /* @__PURE__ */ Hd("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + bt.transform(Wn(t)) + ", " + bt.transform(Wn(n)) + ", " + Wn(Si.transform(i)) + ")"
}, Me = {
  test: (e) => ln.test(e) || is.test(e) || In.test(e),
  parse: (e) => ln.test(e) ? ln.parse(e) : In.test(e) ? In.parse(e) : is.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? ln.transform(e) : In.transform(e),
  getAnimatableNone: (e) => {
    const t = Me.parse(e);
    return t.alpha = 0, Me.transform(t);
  }
}, Mg = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Gd = /* @__PURE__ */ new RegExp(ca.source), qd = /* @__PURE__ */ new RegExp(Mg.source, "i");
function Tg(e) {
  return isNaN(e) && typeof e == "string" && (Gd.test(e) || qd.test(e));
}
const Kd = "number", Yd = "color", Sg = "var", Ag = "var(", Dl = "${}", Cg = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Ng(e) {
  const t = e.toString();
  return Gd.test(t) || qd.test(t);
}
function Ai(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(Cg, (l) => (Me.test(l) ? (i.color.push(s), r.push(Yd), n.push(Me.parse(l))) : l.startsWith(Ag) ? (i.var.push(s), r.push(Sg), n.push(l)) : (i.number.push(s), r.push(Kd), n.push(parseFloat(l))), ++s, Dl)).split(Dl);
  return { values: n, split: a, indexes: i, types: r };
}
function Pg(e) {
  return Ai(e).values;
}
function Xd({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === Kd ? r += Wn(i[s]) : o === Yd ? r += Me.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function Eg(e) {
  return Xd(Ai(e));
}
const Dg = (e) => typeof e == "number" ? 0 : Me.test(e) ? Me.getAnimatableNone(e) : e, Lg = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Dg(e);
function Rg(e) {
  const t = Ai(e);
  return Xd(t)(t.values.map((i, r) => Lg(i, t.split[r])));
}
const et = {
  test: Tg,
  parse: Pg,
  createTransformer: Eg,
  getAnimatableNone: Rg
};
function bo(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Vg({ hue: e, saturation: t, lightness: n, alpha: i }) {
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
function Pr(e, t) {
  return (n) => n > 0 ? t : e;
}
const re = (e, t, n) => e + (t - e) * n, wo = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Fg = [is, ln, In], Ig = (e) => Fg.find((t) => t.test(e));
function Ll(e) {
  const t = Ig(e);
  if (!t)
    return vn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === In && (n = Vg(n)), n;
}
const Rl = (e, t) => {
  const n = Ll(e), i = Ll(t);
  if (!n || !i)
    return Pr(e, t);
  const r = { ...n };
  return (s) => (r.red = wo(n.red, i.red, s), r.green = wo(n.green, i.green, s), r.blue = wo(n.blue, i.blue, s), r.alpha = re(n.alpha, i.alpha, s), ln.transform(r));
}, rs = /* @__PURE__ */ new Set(["none", "hidden"]);
function Og(e, t) {
  return rs.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Bg(e, t) {
  return (n) => re(e, t, n);
}
function da(e) {
  return typeof e == "number" ? Bg : typeof e == "string" ? la(e) ? Pr : Me.test(e) ? Rl : jg : Array.isArray(e) ? Qd : typeof e == "object" ? Me.test(e) ? Rl : zg : Pr;
}
function Qd(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => da(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function zg(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = da(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function $g(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const jg = (e, t) => {
  const n = et.createTransformer(t), i = Ai(e), r = Ai(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? rs.has(e) && !r.values.length || rs.has(t) && !i.values.length ? Og(e, t) : $i(Qd($g(i, r), r.values), n) : (vn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), Pr(e, t));
}, Vl = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Wg(e, t) {
  const n = Vl.exec(e);
  if (!n)
    return;
  const i = Vl.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => Wn(re(s, o, a)) + r;
}
function fa(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return re(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Wg(e, t);
    if (r)
      return r;
  }
  return da(e)(e, t);
}
const _g = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ie.update(t, n),
    stop: () => Nt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ke.isProcessing ? ke.timestamp : Be.now()
  };
}, Zd = (e, t, n = 10) => {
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
function Jd(e, t = 100, n) {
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
function os(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Ug = 12;
function Hg(e, t, n) {
  let i = n;
  for (let r = 1; r < Ug; r++)
    i = i - e(i) / t(i);
  return i;
}
const vo = 1e-3;
function Gg({ duration: e = de.duration, bounce: t = de.bounce, velocity: n = de.velocity, mass: i = de.mass }) {
  let r, s;
  vn(e <= /* @__PURE__ */ Xe(de.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = mt(de.minDamping, de.maxDamping, o), e = mt(de.minDuration, de.maxDuration, /* @__PURE__ */ Je(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, h = u - n, m = os(c, o), p = Math.exp(-d);
    return vo - h / m * p;
  }, s = (c) => {
    const d = c * o * e, h = d * n + n, m = o * o * c * c * e, p = Math.exp(-d), g = os(c * c, o);
    return (-r(c) + vo > 0 ? -1 : 1) * ((h - m) * p) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -vo + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = Hg(r, s, a);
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
const ef = ["duration", "bounce"], tf = ["stiffness", "damping", "mass"];
function Er(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function qg(e) {
  let t = {
    velocity: de.velocity,
    stiffness: de.stiffness,
    damping: de.damping,
    mass: de.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Er(e, tf) && Er(e, ef))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * mt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: de.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = Gg({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: de.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Ci(e = de.visualDuration, t = de.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = qg({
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
    const N = os(m, h), P = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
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
  const M = !Er(n, tf) && Er(n, ef), A = d && c || null, D = {
    calculatedDuration: A,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (N, P) => {
      g.target = N[N.length - 1], g.delta = g.target - N[0], g.velocity = M ? 0 : -/* @__PURE__ */ Je(P), n.restSpeed && n.restDelta || x(), D.calculatedDuration = A, s.done = !1, w();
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
      const N = Math.min(pa(D), ha), P = Zd((S) => D.next(N * S).value, N, 30);
      return N + "ms " + P;
    },
    toTransition: () => {
    }
  };
  return D;
}
Ci.applyToOptions = (e) => {
  const t = Jd(e, 100, Ci);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Xe(t.duration), e.type = "keyframes", e;
};
function ss({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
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
  const D = (N) => {
    m(h.value) && (M = N, A = Ci({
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
  return D(0), {
    calculatedDuration: null,
    next: (N) => {
      let P = !1;
      return !A && M === void 0 && (P = !0, w(N), D(N)), M !== void 0 && N >= M ? A.next(N - M) : (!P && w(N), h);
    }
  };
}
function Kg(e, t, n) {
  const i = [], r = n || Ct.mix || fa, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || ht : t;
      a = $i(l, a);
    }
    i.push(a);
  }
  return i;
}
function nf(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (tt(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Kg(t, i, r), l = a.length, c = (u) => {
    if (o && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const h = /* @__PURE__ */ qn(e[d], e[d + 1], u);
    return a[d](h);
  };
  return n ? (u) => c(mt(e[0], e[s - 1], u)) : c;
}
function rf(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ qn(0, t, i);
    e.push(re(n, 1, r));
  }
}
function of(e) {
  const t = [0];
  return rf(t, e.length - 1), t;
}
function Yg(e, t) {
  return e.map((n) => n * t);
}
function Xg(e, t) {
  return e.map(() => t || Bd).splice(0, e.length - 1);
}
function On({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ zd(i) ? i.map(Nl) : Nl(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (Ct.mix || fa)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? mt(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = Yg(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : of(t),
    e
  ), a = nf(o, t, {
    ease: Array.isArray(r) ? r : Xg(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const Qg = 5;
function Zg(e, t, n) {
  const i = Math.max(t - Qg, 0);
  return /* @__PURE__ */ Ed(n - e(i), t - i);
}
function Jg(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Zg((i) => e.next(i).value, t, e.next(t).value);
}
const e0 = (e) => e !== null;
function Qr(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(e0), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const t0 = {
  decay: ss,
  inertia: ss,
  tween: On,
  keyframes: On,
  spring: Ci
};
function sf(e) {
  typeof e.type == "string" && (e.type = t0[e.type]);
}
function af(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Be.now(),
    frameTimestamp: ke.timestamp,
    frameIsProcessing: ke.isProcessing
  };
}
function lf(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...af("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function n0(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...af("layout-animation-start", e),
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
const i0 = (e) => e / 100;
class Dr extends ma {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Be.now() && this.tick(Be.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), lf(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    sf(t);
    const { type: n = On, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || On;
    process.env.NODE_ENV !== "production" && l !== On && tt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== On && typeof a[0] != "number" && (this.mixKeyframes = $i(i0, fa(a[0], a[1])), a = [0, 100]);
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
    let { done: D } = A;
    !v && l !== null && (D = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const N = this.holdTime === null && (this.state === "finished" || this.state === "running" && D);
    return N && p !== ss && (A.value = Qr(u, this.options, x, this.speed)), g && g(A.value), N && this.finish(), A;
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
    return Jg(this.generator, this.currentTime, this.options.velocity);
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
    const { driver: t = _g, startTime: n } = this.options;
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
const r0 = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function o0(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(ca) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = r0.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const s0 = /\b([a-z-]*)\(.*?\)/gu, as = {
  ...et,
  getAnimatableNone: (e) => {
    const t = e.match(s0);
    return t ? t.map(o0).join(" ") : e;
  }
}, ls = {
  ...et,
  getAnimatableNone: (e) => {
    const t = et.parse(e);
    return et.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Fl = {
  ...Xn,
  transform: Math.round
}, cs = {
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
  scale: Ji,
  scaleX: Ji,
  scaleY: Ji,
  scaleZ: Ji,
  skew: Mt,
  skewX: Mt,
  skewY: Mt,
  distance: z,
  translateX: z,
  translateY: z,
  translateZ: z,
  x: z,
  y: z,
  z,
  perspective: z,
  transformPerspective: z,
  opacity: Si,
  originX: El,
  originY: El,
  originZ: z
}, wt = {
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
  ...cs,
  zIndex: Fl,
  // SVG
  fillOpacity: Si,
  strokeOpacity: Si,
  numOctaves: Fl
}, a0 = {
  ...wt,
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
  filter: as,
  WebkitFilter: as,
  mask: ls,
  WebkitMask: ls
}, cf = (e) => a0[e], l0 = /* @__PURE__ */ new Set([as, ls]);
function ga(e, t) {
  let n = cf(e);
  return l0.has(n) || (n = et), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function c0(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const cn = (e) => e * 180 / Math.PI, us = (e) => {
  const t = cn(Math.atan2(e[1], e[0]));
  return ds(t);
}, u0 = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: us,
  rotateZ: us,
  skewX: (e) => cn(Math.atan(e[1])),
  skewY: (e) => cn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, ds = (e) => (e = e % 360, e < 0 && (e += 360), e), Il = us, Ol = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Bl = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), d0 = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Ol,
  scaleY: Bl,
  scale: (e) => (Ol(e) + Bl(e)) / 2,
  rotateX: (e) => ds(cn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => ds(cn(Math.atan2(-e[2], e[0]))),
  rotateZ: Il,
  rotate: Il,
  skewX: (e) => cn(Math.atan(e[4])),
  skewY: (e) => cn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function fs(e) {
  return e.includes("scale") ? 1 : 0;
}
function hs(e, t) {
  if (!e || e === "none")
    return fs(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = d0, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = u0, r = a;
  }
  if (!r)
    return fs(t);
  const s = i[t], o = r[1].split(",").map(f0);
  return typeof s == "function" ? s(o) : o[s];
}
const uf = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return hs(n, t);
};
function f0(e) {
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
], Lt = /* @__PURE__ */ new Set([...Gt, "pathRotation"]), zl = (e) => e === Xn || e === z, h0 = /* @__PURE__ */ new Set(["x", "y", "z"]), p0 = Gt.filter((e) => !h0.has(e));
function m0(e) {
  const t = [];
  return p0.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const g0 = /* @__PURE__ */ new Set(["bottom", "right"]);
function $l(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const dn = {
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
  x: ({ transform: e }) => hs(e, "x"),
  y: ({ transform: e }) => hs(e, "y")
};
dn.translateX = dn.x;
dn.translateY = dn.y;
const fn = /* @__PURE__ */ new Set();
let ps = !1, ms = !1, gs = !1;
function df() {
  if (ms) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    fn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), g0.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = m0(r);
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
  ms = !1, ps = !1, fn.forEach((e) => e.complete(gs)), fn.clear();
}
function ff() {
  fn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (ms = !0);
  });
}
function y0() {
  gs = !0, ff(), df(), gs = !1;
}
function x0(e, t, n) {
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
    this.state = "scheduled", this.isAsync ? (fn.add(this), ps || (ps = !0, ie.read(ff), ie.resolveKeyframes(df))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = x0(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    c0(t);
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
const xa = (e) => e.startsWith("--");
function hf(e, t, n) {
  xa(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const b0 = {};
function pf(e, t) {
  const n = /* @__PURE__ */ Pd(e);
  return () => b0[t] ?? n();
}
const w0 = /* @__PURE__ */ pf(() => window.ScrollTimeline !== void 0, "scrollTimeline"), mf = /* @__PURE__ */ pf(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), mi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, jl = {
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
function gf(e, t) {
  if (e)
    return typeof e == "function" ? mf() ? Zd(e, t) : "ease-out" : /* @__PURE__ */ jd(e) ? mi(e) : Array.isArray(e) ? e.map((n) => gf(n, t) || jl.easeOut) : jl[e];
}
function v0(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = gf(a, r);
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
function k0({ type: e, ...t }) {
  return ba(e) && mf() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class yf extends ma {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, tt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = k0(t);
    this.animation = v0(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = Qr(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), hf(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, lf(this, t, c);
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && w0() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), ht) : r(this);
  }
}
const xf = {
  anticipate: Fd,
  backInOut: Vd,
  circInOut: Od
};
function M0(e) {
  return e in xf;
}
function T0(e) {
  typeof e.ease == "string" && M0(e.ease) && (e.ease = xf[e.ease]);
}
const ko = 10;
class S0 extends yf {
  constructor(t) {
    T0(t), sf(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Dr({
      ...o,
      autoplay: !1
    }), l = Math.max(ko, Be.now() - this.startTime), c = mt(0, ko, l - ko), u = a.sample(l).value, { name: d } = this.options;
    s && d && hf(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const Wl = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(et.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function A0(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function C0(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = Wl(r, t), a = Wl(s, t);
  return !o || !a ? (o !== a && vn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : A0(e) || (n === "spring" || ba(n)) && i;
}
function ys(e) {
  e.duration = 0, e.type = "keyframes";
}
const xs = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), N0 = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function P0(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && N0.test(e[t]))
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
]), E0 = /* @__PURE__ */ Pd(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function D0(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(xs.has(n) || _l.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return E0() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (xs.has(n) || _l.has(n) && P0(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const L0 = 40;
class R0 extends ma {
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
    C0(t, s, o, a) || (d = !1, (Ct.instantAnimations || !l) && u?.(Qr(t, i, n)), t[0] = t[t.length - 1], ys(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > L0 ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = d && !c && D0(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new S0(i);
      } catch {
        g = new Dr(i);
      }
    } else
      g = new Dr(i);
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
    return this._animation || (this.keyframeResolver?.resume(), y0()), this._animation;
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
class V0 {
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
class F0 extends V0 {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function bf(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const Hl = 30, I0 = (e) => !isNaN(parseFloat(e)), yi = {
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
      const r = Be.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Be.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = I0(this.current));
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
    return process.env.NODE_ENV !== "production" && Xr(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Nr())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Nr(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return yi.current && yi.current.push(this), this.current;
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
    return /* @__PURE__ */ Ed(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
  return new xi(e, t);
}
function wf(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function wa(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? wf(n, e) : n;
}
const O0 = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, B0 = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), z0 = {
  type: "keyframes",
  duration: 0.8
}, $0 = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, j0 = (e, { keyframes: t }) => t.length > 2 ? z0 : Lt.has(e) ? e.startsWith("scale") ? B0(t[1]) : O0 : $0, W0 = /* @__PURE__ */ new Set([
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
function _0(e) {
  for (const t in e)
    if (!W0.has(t))
      return !0;
  return !1;
}
const Zr = (e, t, n, i = {}, r, s) => (o) => {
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
  _0(a) || Object.assign(u, j0(e, u)), u.duration && (u.duration = /* @__PURE__ */ Xe(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ Xe(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (ys(u), u.delay === 0 && (d = !0)), (Ct.instantAnimations || Ct.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, ys(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const h = Qr(u.keyframes, a);
    if (h !== void 0) {
      ie.update(() => {
        u.onUpdate(h), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Dr(u) : new R0(u);
}, U0 = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function H0(e) {
  const t = U0.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const G0 = 4;
function vf(e, t, n = 1) {
  tt(n <= G0, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = H0(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return na(o) ? parseFloat(o) : o;
  }
  return la(r) ? vf(r, t, n + 1) : r;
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
function hn(e, t, n) {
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
  ...Gt
]), bs = (e) => Array.isArray(e);
function q0(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Pt(n));
}
function K0(e) {
  return bs(e) ? e[e.length - 1] || 0 : e;
}
function Y0(e, t) {
  const n = hn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = K0(s[o]);
    q0(e, o, a);
  }
}
const Se = (e) => !!(e && e.getVelocity);
function X0(e) {
  return !!(Se(e) && e.add);
}
function ws(e, t) {
  const n = e.getValue("willChange");
  if (X0(n))
    return n.add(t);
  if (!n && Ct.WillChange) {
    const i = new Ct.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function _i(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Q0 = "framerAppearId", kf = "data-" + _i(Q0);
function Mf(e) {
  return e.props[kf];
}
const Z0 = typeof window < "u";
function J0({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Tf(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? wf(s, l) : l;
  const c = s?.reduceMotion, u = s?.skipAnimations;
  i && (s = i);
  const d = [], h = r && e.animationState && e.animationState.getState()[r], m = s?.path;
  m && m.animateVisualElement(e, a, s, n, d);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), x = a[p];
    if (x === void 0 || h && J0(h, p))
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
    if (Z0 && window.MotionHandoffAnimation) {
      const D = Mf(e);
      if (D) {
        const N = window.MotionHandoffAnimation(D, p, ie);
        N !== null && (b.startTime = N, w = !0);
      }
    }
    ws(e, p);
    const M = c ?? e.shouldReduceMotion;
    g.start(Zr(p, g, x, M && ka.has(p) ? { type: !1 } : b, e, w));
    const A = g.animation;
    A && d.push(A);
  }
  if (o) {
    const p = () => ie.update(() => {
      o && Y0(e, o);
    });
    d.length ? Promise.all(d).then(p) : p();
  }
  return d;
}
function vs(e, t, n = {}) {
  const i = hn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(Tf(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return e1(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function e1(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(vs(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + bf(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function t1(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => vs(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = vs(e, t, n);
  else {
    const r = typeof t == "function" ? hn(e, t, n.custom) : t;
    i = Promise.all(Tf(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const n1 = {
  test: (e) => e === "auto",
  parse: (e) => e
}, i1 = (e) => (t) => t.test(e), r1 = [Xn, z, bt, Mt, kg, vg, n1], ql = (e) => r1.find(i1(e));
function o1(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ra(e) : !0;
}
const s1 = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function a1(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !s1.has(s) && Ng(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = ga(n, r));
}
class Sf extends ya {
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
        const h = vf(d, n.current);
        h !== void 0 && (t[u] = h), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !ka.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = ql(r), a = ql(s), l = Pl(r), c = Pl(s);
    if (l !== c && dn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (zl(o) && zl(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else dn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || o1(t[r])) && i.push(r);
    i.length && a1(t, i, n);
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
const Ma = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Ta = [];
function l1(e) {
  tt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Af(e), Ta.unshift(e);
}
function Af(e) {
  gn(Ta, e);
}
function c1(e) {
  return Ta.find((t) => t.test(e));
}
function Cf(e, t, n = {}, i) {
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
    u.start(Zr(l, u, c, o && ka.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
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
function Nf(e, t, n, i, r) {
  return Cf((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = u1(l) ?? e.read(t, s, l), tt(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Pt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function u1(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function _n(e) {
  return ia(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Qn(e) {
  return ia(e) && "ownerSVGElement" in e;
}
const Et = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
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
class d1 {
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
    const a = i.get(s) ?? new d1(t);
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
const f1 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Kl = {};
function h1(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Kl[o] || (Kl[o] = (f1[o] || o) + "(")) + Et(a, cs[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Et(r, cs.pathRotation) + ")"), t || "none";
}
const p1 = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Mo = (e, t) => Et(e.get(t)?.get(), wt[t]), Ca = (e, t, n, i) => {
  let r, s;
  if (Lt.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => Gt.indexOf(a) - Gt.indexOf(l)));
    }
    t.get("transform") || (!_n(e) && !t.get("transformBox") && Ca(e, t, "transformBox", new xi("fill-box")), t.set("transform", new xi("none"), () => {
      e.style.transform = h1(t);
    })), s = t.get("transform");
  } else p1.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new xi(""), () => {
    const o = Mo(t, "originX") ?? "50%", a = Mo(t, "originY") ?? "50%", l = Mo(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : xa(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Et(i.get(), wt[n]);
  };
  return t.set(n, i, r, s);
}, m1 = (e) => _n(e) || Qn(e), Pf = (e, t) => {
  if (Lt.has(t))
    return uf(e, t);
  const n = getComputedStyle(e), i = xa(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, g1 = /* @__PURE__ */ Aa(Ca, {
  test: m1,
  read: Pf
}), y1 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, x1 = Gt.length;
function b1(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < x1; o++) {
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
      const u = Et(l, wt[a]);
      if (!c) {
        r = !1;
        const d = y1[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Et(s, wt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Na(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Lt.has(l)) {
      o = !0;
      continue;
    } else if (Ud(l)) {
      r[l] = c;
      continue;
    } else {
      const u = Et(c, wt[l]);
      l.startsWith("origin") ? (a = !0, s[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (o || n ? i.transform = b1(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = s;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const w1 = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, v1 = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function k1(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? w1 : v1;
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
function Ef(e, {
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
  (h.transform || d.transformOrigin) && (h.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), h.transform && (h.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && k1(d, r, s, o, !1);
}
function M1(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Yl = (e, t, n, i, r = n) => {
  const s = M1(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = _i(r));
  const o = wt[n] || wt[r], a = s ? () => {
    e[r] = Et(i.get(), wt[n]);
  } : () => {
    const l = Et(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function T1(e, t, n, i) {
  return ie.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new xi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const S1 = (e, t, n, i) => n.startsWith("path") ? T1(e, t, n, i) : n.startsWith("attr") ? Yl(e, t, n, i, Df(n)) : (n in e.style ? Ca : Yl)(e, t, n, i), A1 = (e, t) => Lt.has(t) ? wt[t]?.default || 0 : Pa.includes(t) ? Pf(e, t) : (t = Df(t), e.getAttribute(_i(t)) ?? e.getAttribute(t) ?? void 0), C1 = /* @__PURE__ */ Aa(S1, {
  test: Qn,
  read: A1
});
function Df(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Lf({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function N1({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function P1(e, t) {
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
function ks({ scale: e, scaleX: t, scaleY: n }) {
  return !To(e) || !To(t) || !To(n);
}
function rn(e) {
  return ks(e) || Rf(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Rf(e) {
  return Xl(e.x) || Xl(e.y);
}
function Xl(e) {
  return e && e !== "0%";
}
function Lr(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Ql(e, t, n, i, r) {
  return r !== void 0 && (e = Lr(e, r, i)), Lr(e, n, i) + t;
}
function Ms(e, t = 0, n = 1, i, r) {
  e.min = Ql(e.min, t, n, i, r), e.max = Ql(e.max, t, n, i, r);
}
function Vf(e, { x: t, y: n }) {
  Ms(e.x, t.translate, t.scale, t.originPoint), Ms(e.y, n.translate, n.scale, n.originPoint);
}
const Zl = 0.999999999999, Jl = 1.0000000000001;
function E1(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (xt(e.x, -s.scroll.offset.x), xt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, Vf(e, o)), i && rn(s.latestValues) && pr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < Jl && t.x > Zl && (t.x = 1), t.y < Jl && t.y > Zl && (t.y = 1);
}
function xt(e, t) {
  e.min += t, e.max += t;
}
function ec(e, t, n, i, r = 0.5) {
  const s = re(e.min, e.max, r);
  Ms(e, t, n, s, i);
}
function tc(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function pr(e, t, n) {
  const i = n ?? e;
  ec(e.x, tc(t.x, i.x), t.scaleX, t.scale, t.originX), ec(e.y, tc(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ea(e, t) {
  return Lf(P1(e.getBoundingClientRect(), t));
}
function D1(e, t, n) {
  const i = Ea(e, n), { scroll: r } = t;
  return r && (xt(i.x, r.offset.x), xt(i.y, r.offset.y)), i;
}
const L1 = {}, R1 = (e) => Qn(e) ? C1 : g1;
class V1 {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Sf;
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
    return L1;
  }
}
function F1(e, t, n, i) {
  if (i)
    return Cf((s) => i.getValue(s, null), t, n, i);
  const r = R1(e);
  return Nf(r, e, t, n, new V1(r, e));
}
const I1 = /* @__PURE__ */ Aa((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => ia(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Da } = /* @__PURE__ */ Wd(queueMicrotask, !1), ct = {
  x: !1,
  y: !1
};
function Ff() {
  return ct.x || ct.y;
}
function O1(e) {
  return e === "x" || e === "y" ? ct[e] ? null : (ct[e] = !0, () => {
    ct[e] = !1;
  }) : ct.x || ct.y ? null : (ct.x = ct.y = !0, () => {
    ct.x = ct.y = !1;
  });
}
function If(e, t) {
  const n = Sa(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function B1(e) {
  return !(e.pointerType === "touch" || Ff());
}
function z1(e, t, n = {}) {
  const [i, r, s] = If(e, n);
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
      if (!B1(x))
        return;
      l = !1;
      const b = t(o, x);
      typeof b == "function" && (c = b, o.addEventListener("pointerleave", p, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", m, r);
  }), s;
}
const Of = (e, t) => t ? e === t ? !0 : Of(e, t.parentElement) : !1, La = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, $1 = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function j1(e) {
  return $1.has(e.tagName) || e.isContentEditable === !0;
}
const W1 = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function _1(e) {
  return W1.has(e.tagName) || e.isContentEditable === !0;
}
const mr = /* @__PURE__ */ new WeakSet();
function nc(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function So(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const U1 = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = nc(() => {
    if (mr.has(n))
      return;
    So(n, "down");
    const r = nc(() => {
      So(n, "up");
    }), s = () => So(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function ic(e) {
  return La(e) && !Ff();
}
const rc = /* @__PURE__ */ new WeakSet();
function H1(e, t, n = {}) {
  const [i, r, s] = If(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!ic(a) || rc.has(a))
      return;
    mr.add(l), n.stopPropagation && rc.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (p, g) => {
      window.removeEventListener("pointerup", h, u), window.removeEventListener("pointercancel", m, u), mr.has(l) && mr.delete(l), ic(p) && typeof c == "function" && c(p, { success: g });
    }, h = (p) => {
      d(p, l === window || l === document || n.useGlobalTarget || Of(l, p.target));
    }, m = (p) => {
      d(p, !1);
    };
    window.addEventListener("pointerup", h, u), window.addEventListener("pointercancel", m, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), _n(a) && (a.addEventListener("focus", (c) => U1(c, r)), !j1(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const gr = /* @__PURE__ */ new WeakMap();
let yr;
const Bf = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Qn(i) && "getBBox" in i ? i.getBBox()[t] : i[n], G1 = /* @__PURE__ */ Bf("inline", "width", "offsetWidth"), q1 = /* @__PURE__ */ Bf("block", "height", "offsetHeight");
function K1({ target: e, borderBoxSize: t }) {
  gr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return G1(e, t);
      },
      get height() {
        return q1(e, t);
      }
    });
  });
}
function Y1(e) {
  e.forEach(K1);
}
function X1() {
  typeof ResizeObserver > "u" || (yr = new ResizeObserver(Y1));
}
function Q1(e, t) {
  yr || X1();
  const n = Sa(e);
  return n.forEach((i) => {
    let r = gr.get(i);
    r || (r = /* @__PURE__ */ new Set(), gr.set(i, r)), r.add(t), yr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = gr.get(i);
      r?.delete(t), r?.size || yr?.unobserve(i);
    });
  };
}
const xr = /* @__PURE__ */ new Set();
let Bn;
function Z1() {
  Bn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    xr.forEach((t) => t(e));
  }, window.addEventListener("resize", Bn);
}
function J1(e) {
  return xr.add(e), Bn || Z1(), () => {
    xr.delete(e), !xr.size && typeof Bn == "function" && (window.removeEventListener("resize", Bn), Bn = void 0);
  };
}
function oc(e, t) {
  return typeof e == "function" ? J1(e) : Q1(e, t);
}
function ey(e) {
  return Qn(e) && e.tagName === "svg";
}
function ty(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = nf(r, s, o);
  return t ? a(i) : a;
}
const sc = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), zn = () => ({
  x: sc(),
  y: sc()
}), ac = () => ({ min: 0, max: 0 }), ve = () => ({
  x: ac(),
  y: ac()
}), zf = /* @__PURE__ */ new WeakMap();
function Jr(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Ni(e) {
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
], Rr = ["initial", ...Ra];
function eo(e) {
  if (Jr(e.animate))
    return !0;
  for (let t = 0; t < Rr.length; t++)
    if (Ni(e[Rr[t]]))
      return !0;
  return !1;
}
function $f(e) {
  return !!(eo(e) || e.variants);
}
function ny(e, t, n) {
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
const Vr = { current: null }, Va = { current: !1 }, iy = typeof window < "u";
function jf() {
  if (Va.current = !0, !!iy)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Vr.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Vr.current = !1;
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
let Fr = {};
function Wf(e) {
  Fr = e;
}
function ry() {
  return Fr;
}
class oy {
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
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = eo(n), this.isVariantNode = $f(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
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
    this.current = t, zf.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Va.current || jf(), this.shouldReduceMotion = Vr.current), process.env.NODE_ENV !== "production" && Xr(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && xs.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new yf({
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
    const i = Lt.has(t);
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
    for (t in Fr) {
      const n = Fr[t];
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
    this.prevMotionValues = ny(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return this.events[t] || (this.events[t] = new Nr()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Da.render(this.render);
  }
}
class _f extends oy {
  constructor() {
    super(...arguments), this.KeyframeResolver = Sf;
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
class qt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Uf(e, { style: t, vars: n }, i, r) {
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
const di = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (z.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = cc(e, t.target.x), i = cc(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, sy = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = et.parse(e);
    if (r.length > 5)
      return i;
    const s = et.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = re(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, Ts = {
  borderRadius: {
    ...di,
    applyTo: [...Ma]
  },
  borderTopLeftRadius: di,
  borderTopRightRadius: di,
  borderBottomLeftRadius: di,
  borderBottomRightRadius: di,
  boxShadow: sy
};
function Hf(e, { layout: t, layoutId: n }) {
  return Lt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Ts[e] || e === "opacity");
}
function Fa(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Se(i[o]) || r && Se(r[o]) || Hf(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function ay(e) {
  return window.getComputedStyle(e);
}
class ly extends _f {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Uf;
  }
  mount(t) {
    tt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Lt.has(n))
      return this.projection?.isProjecting ? fs(n) : uf(t, n);
    {
      const i = ay(t), r = (Ud(n) ? i.getPropertyValue(n) : i[n]) || 0;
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
    return Fa(t, n, i);
  }
}
const Gf = /* @__PURE__ */ new Set([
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
]), qf = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function cy(e, t, n, i) {
  Uf(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Gf.has(r) ? r : _i(r), t.attrs[r]);
}
function Kf(e, t, n) {
  const i = Fa(e, t, n);
  for (const r in e)
    if (Se(e[r]) || Se(t[r])) {
      const s = Gt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class uy extends _f {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ve;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Lt.has(n)) {
      const i = cf(n);
      return i && i.default || 0;
    }
    if (Pa.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Gf.has(n) ? n : _i(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Kf(t, n, i);
  }
  build(t, n, i) {
    Ef(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    cy(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = qf(t.tagName), super.mount(t);
  }
}
const dy = Rr.length;
function Yf(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Yf(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < dy; n++) {
    const i = Rr[n], r = e.props[i];
    (Ni(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Xf(e, t) {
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
const fy = [...Ra].reverse(), hy = Ra.length;
function py(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => t1(e, n, i)));
}
function my(e) {
  let t = py(e), n = uc(), i = !0, r = !1;
  const s = (c) => (u, d) => {
    const h = hn(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: u } = e, d = Yf(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let b = 0; b < hy; b++) {
      const v = fy[b], w = n[v], M = u[v] !== void 0 ? u[v] : d[v], A = Ni(M), D = v === c ? w.isActive : null;
      D === !1 && (g = b);
      let N = M === d[v] && M !== u[v] && A;
      if (N && (i || r) && e.manuallyAnimateOnMount && (N = !1), w.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !w.isActive && D === null || // If we didn't and don't have any defined prop for this animation type
      !M && !w.prevProp || // Or if the prop doesn't define an animation
      Jr(M) || typeof M == "boolean")
        continue;
      if (v === "exit" && w.isActive && D !== !0) {
        w.prevResolvedValues && (p = {
          ...p,
          ...w.prevResolvedValues
        });
        continue;
      }
      const P = gy(w.prevProp, M);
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
        const H = W[_], ge = U[_];
        if (p.hasOwnProperty(_))
          continue;
        let Ne = !1;
        bs(H) && bs(ge) ? Ne = !Xf(H, ge) || P : Ne = H !== ge, Ne ? H != null ? $(_) : m.add(_) : H !== void 0 && m.has(_) ? $(_) : w.protectedKeys[_] = !0;
      }
      w.prevProp = M, w.prevResolvedValues = W, w.isActive && (p = { ...p, ...W }), (i || r) && e.blockInitialAnimation && (S = !1);
      const ee = N && P;
      S && (!ee || T) && h.push(...V.map((_) => {
        const H = { type: v };
        if (typeof _ == "string" && (i || r) && !ee && e.manuallyAnimateOnMount && e.parent) {
          const { parent: ge } = e, Ne = hn(ge, _);
          if (ge.enteringChildren && Ne) {
            const { delayChildren: $e } = Ne.transition || {};
            H.delay = bf(ge.enteringChildren, e, $e);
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
function gy(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Xf(t, e) : !1;
}
function Jt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function uc() {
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
function Ss(e, t) {
  e.min = t.min, e.max = t.max;
}
function lt(e, t) {
  Ss(e.x, t.x), Ss(e.y, t.y);
}
function dc(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Qf = 1e-4, yy = 1 - Qf, xy = 1 + Qf, Zf = 0.01, by = 0 - Zf, wy = 0 + Zf;
function We(e) {
  return e.max - e.min;
}
function vy(e, t, n) {
  return Math.abs(e - t) <= n;
}
function fc(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = re(t.min, t.max, e.origin), e.scale = We(n) / We(t), e.translate = re(n.min, n.max, e.origin) - e.originPoint, (e.scale >= yy && e.scale <= xy || isNaN(e.scale)) && (e.scale = 1), (e.translate >= by && e.translate <= wy || isNaN(e.translate)) && (e.translate = 0);
}
function bi(e, t, n, i) {
  fc(e.x, t.x, n.x, i ? i.originX : void 0), fc(e.y, t.y, n.y, i ? i.originY : void 0);
}
function hc(e, t, n, i = 0) {
  const r = i ? re(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + We(t);
}
function ky(e, t, n, i) {
  hc(e.x, t.x, n.x, i?.x), hc(e.y, t.y, n.y, i?.y);
}
function pc(e, t, n, i = 0) {
  const r = i ? re(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + We(t);
}
function Ir(e, t, n, i) {
  pc(e.x, t.x, n.x, i?.x), pc(e.y, t.y, n.y, i?.y);
}
function mc(e, t, n, i, r) {
  return e -= t, e = Lr(e, 1 / n, i), r !== void 0 && (e = Lr(e, 1 / r, i)), e;
}
function My(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (bt.test(t) && (t = parseFloat(t), t = re(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = re(s.min, s.max, i);
  e === s && (a -= t), e.min = mc(e.min, t, n, a, r), e.max = mc(e.max, t, n, a, r);
}
function gc(e, t, [n, i, r], s, o) {
  My(e, t[n], t[i], t[r], t.scale, s, o);
}
const Ty = ["x", "scaleX", "originX"], Sy = ["y", "scaleY", "originY"];
function yc(e, t, n, i) {
  gc(e.x, t, Ty, n ? n.x : void 0, i ? i.x : void 0), gc(e.y, t, Sy, n ? n.y : void 0, i ? i.y : void 0);
}
function xc(e) {
  return e.translate === 0 && e.scale === 1;
}
function Jf(e) {
  return xc(e.x) && xc(e.y);
}
function bc(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Ay(e, t) {
  return bc(e.x, t.x) && bc(e.y, t.y);
}
function wc(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function eh(e, t) {
  return wc(e.x, t.x) && wc(e.y, t.y);
}
function vc(e) {
  return We(e.x) / We(e.y);
}
function kc(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function yt(e) {
  return [e("x"), e("y")];
}
function Cy(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: h, rotateY: m, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), h && (i += `rotateX(${h}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Ny = Ma.length, Mc = (e) => typeof e == "string" ? parseFloat(e) : e, Tc = (e) => typeof e == "number" || z.test(e);
function Py(e, t, n, i, r, s) {
  r ? (e.opacity = re(0, n.opacity ?? 1, Ey(i)), e.opacityExit = re(t.opacity ?? 1, 0, Dy(i))) : s && (e.opacity = re(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < Ny; o++) {
    const a = Ma[o];
    let l = Sc(t, a), c = Sc(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Tc(l) === Tc(c) ? (e[a] = Math.max(re(Mc(l), Mc(c), i), 0), (bt.test(c) || bt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = re(t.rotate || 0, n.rotate || 0, i));
}
function Sc(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Ey = /* @__PURE__ */ th(0, 0.5, Id), Dy = /* @__PURE__ */ th(0.5, 0.95, ht);
function th(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ qn(e, t, i));
}
function nh(e, t, n) {
  const i = Se(e) ? e : Pt(e);
  return i.start(Zr("", i, t, n)), i.animation;
}
function Pi(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Ly = (e, t) => e.depth - t.depth;
class Ry {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    ta(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    gn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Ly), this.isDirty = !1, this.children.forEach(t);
  }
}
function Vy(e, t) {
  const n = Be.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (Nt(i), e(s - t));
  };
  return ie.setup(i, !0), () => Nt(i);
}
function br(e) {
  return Se(e) ? e.get() : e;
}
class Fy {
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
      (!r || r.isConnected === !1) && !i.snapshot && (gn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (gn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const wr = {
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
}, Ao = ["", "X", "Y", "Z"], Iy = 1e3;
let Oy = 0;
function Co(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function ih(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Mf(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ie, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && ih(i);
}
function rh({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = Oy++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach($y), this.nodes.forEach(Gy), this.nodes.forEach(qy), this.nodes.forEach(jy);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Ry());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new Nr()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = Qn(o) && !ey(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ie.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const m = window.innerWidth;
          m !== d && (d = m, this.root.updateBlockedByResize = !0, u && u(), u = Vy(h, 250), wr.hasAnimatedSinceResize && (wr.hasAnimatedSinceResize = !1, this.nodes.forEach(Nc)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || Zy, { onLayoutAnimationStart: g, onLayoutAnimationComplete: x } = c.getProps(), b = !this.targetLayout || !eh(this.targetLayout, m), v = !d && h;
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Ky), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && ih(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(_y), this.nodes.forEach(Ac);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Cc);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Uy), this.nodes.forEach(Hy), this.nodes.forEach(By), this.nodes.forEach(zy)) : this.nodes.forEach(Cc), this.clearAllSnapshots();
      const a = Be.now();
      ke.delta = mt(0, 1e3 / 60, a - ke.timestamp), ke.timestamp = a, ke.isProcessing = !0, yo.update.process(ke), yo.preRender.process(ke), yo.render.process(ke), ke.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Da.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Wy), this.sharedNodes.forEach(Yy);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Jf(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || rn(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), Jy(l), {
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
      if (!(this.scroll?.wasRoot || this.path.some(ex))) {
        const { scroll: c } = this.root;
        c && (xt(a.x, c.offset.x), xt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = ve();
      if (lt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && lt(a, o), xt(a.x, u.offset.x), xt(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || ve();
      lt(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (xt(c.x, -d.scroll.offset.x), xt(c.y, -d.scroll.offset.y)), rn(d.latestValues) && pr(c, d.latestValues, d.layout?.layoutBox);
      }
      return rn(this.latestValues) && pr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = ve();
      lt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!rn(c.latestValues))
          continue;
        let u;
        c.instance && (ks(c.latestValues) && c.updateSnapshot(), u = ve(), lt(u, c.measurePageBox())), yc(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return rn(this.latestValues) && yc(a, this.latestValues), a;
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
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ve(), this.targetWithTransforms = ve()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), ky(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : lt(this.target, this.layout.layoutBox), Vf(this.target, this.targetDelta)) : lt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || ks(this.parent.latestValues) || Rf(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ve(), this.relativeTargetOrigin = ve(), Ir(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), lt(this.relativeTarget, this.relativeTargetOrigin);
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
      const d = this.treeScale.x, h = this.treeScale.y;
      E1(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = ve());
      const { target: m } = o;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (dc(this.prevProjectionDelta.x, this.projectionDelta.x), dc(this.prevProjectionDelta.y, this.projectionDelta.y)), bi(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== h || !kc(this.projectionDelta.x, this.prevProjectionDelta.x) || !kc(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      this.prevProjectionDelta = zn(), this.projectionDelta = zn(), this.projectionDeltaWithTransform = zn();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, h = zn();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const m = ve(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, x = p !== g, b = this.getStack(), v = !b || b.members.length <= 1, w = !!(x && !v && this.options.crossfade === !0 && !this.path.some(Qy));
      this.animationProgress = 0;
      let M;
      const A = l?.interpolateProjection(o);
      this.mixTargetDelta = (D) => {
        const N = D / 1e3, P = A?.(N);
        P ? (h.x.translate = P.x, h.x.scale = re(o.x.scale, 1, N), h.x.origin = o.x.origin, h.x.originPoint = o.x.originPoint, h.y.translate = P.y, h.y.scale = re(o.y.scale, 1, N), h.y.origin = o.y.origin, h.y.originPoint = o.y.originPoint) : (Pc(h.x, o.x, N), Pc(h.y, o.y, N)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Ir(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Xy(this.relativeTarget, this.relativeTargetOrigin, m, N), M && Ay(this.relativeTarget, M) && (this.isProjectionDirty = !1), M || (M = ve()), lt(M, this.relativeTarget)), x && (this.animationValues = d, Py(d, u, this.latestValues, N, w, v)), P && P.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = P.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = N;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Nt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ie.update(() => {
        wr.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Pt(0)), this.motionValue.jump(0, !1), this.currentAnimation = nh(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), n0(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Iy), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: u } = o;
      if (!(!a || !u || !l)) {
        if (this !== o && this.layout && l && oh(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || ve();
          const d = We(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const h = We(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + h;
        }
        lt(a, u), pr(a, c), bi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new Fy()), this.sharedNodes.get(o).add(a);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = br(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = br(a?.pointerEvents) || ""), this.hasProjected && !rn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = Cy(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: h, y: m } = this.projectionDelta;
      o.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const p in Ts) {
        if (u[p] === void 0)
          continue;
        const { correct: g, applyTo: x, isCSSVariable: b } = Ts[p], v = d === "none" ? u[p] : g(u[p], c);
        if (x) {
          const w = x.length;
          for (let M = 0; M < w; M++)
            o[x[M]] = v;
        } else
          b ? this.options.visualElement.renderState.vars[p] = v : o[p] = v;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? br(a?.pointerEvents) || "" : "none");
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
function By(e) {
  e.updateLayout();
}
function zy(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      yt((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], h = We(d);
        d.min = n[u].min, d.max = d.min + h;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      Ss(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else oh(r, t.layoutBox, n) && yt((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], h = We(n[u]);
      d.max = d.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + h);
    });
    const o = zn();
    bi(o, n, t.layoutBox);
    const a = zn();
    s ? bi(a, e.applyTransform(i, !0), t.measuredBox) : bi(a, n, t.layoutBox);
    const l = !Jf(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: h } = u;
        if (d && h) {
          const m = e.options.layoutAnchor || void 0, p = ve();
          Ir(p, t.layoutBox, d.layoutBox, m);
          const g = ve();
          Ir(g, n, h.layoutBox, m), eh(p, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = u);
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
function $y(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function jy(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Wy(e) {
  e.clearSnapshot();
}
function Ac(e) {
  e.clearMeasurements();
}
function _y(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Cc(e) {
  e.isLayoutDirty = !1;
}
function Uy(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Hy(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Nc(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Gy(e) {
  e.resolveTargetDelta();
}
function qy(e) {
  e.calcProjection();
}
function Ky(e) {
  e.resetSkewAndRotation();
}
function Yy(e) {
  e.removeLeadSnapshot();
}
function Pc(e, t, n) {
  e.translate = re(t.translate, 0, n), e.scale = re(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Ec(e, t, n, i) {
  e.min = re(t.min, n.min, i), e.max = re(t.max, n.max, i);
}
function Xy(e, t, n, i) {
  Ec(e.x, t.x, n.x, i), Ec(e.y, t.y, n.y, i);
}
function Qy(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Zy = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Dc = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Lc = Dc("applewebkit/") && !Dc("chrome/") ? Math.round : ht;
function Rc(e) {
  e.min = Lc(e.min), e.max = Lc(e.max);
}
function Jy(e) {
  Rc(e.x), Rc(e.y);
}
function oh(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !vy(vc(t), vc(n), 0.2);
}
function ex(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const tx = rh({
  attachResizeListener: (e, t) => Pi(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), No = {
  current: void 0
}, sh = rh({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!No.current) {
      const e = new tx({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), No.current = e;
    }
    return No.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), to = xn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Vc(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function nx(...e) {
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
function ix(...e) {
  return Kr.useCallback(nx(...e), e);
}
class rx extends Kr.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (_n(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = _n(i) && i.offsetWidth || 0, s = _n(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function ox({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = ot(), a = F(null), l = F({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Te(to), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = ix(a, u);
  return Hs(() => {
    const { width: h, height: m, top: p, left: g, right: x, bottom: b, direction: v } = l.current;
    if (t || s === !1 || !a.current || !h || !m)
      return;
    const w = v === "rtl", M = n === "left" ? w ? `right: ${x}` : `left: ${g}` : w ? `left: ${g}` : `right: ${x}`, A = i === "bottom" ? `bottom: ${b}` : `top: ${p}`;
    a.current.dataset.motionPopId = o;
    const D = document.createElement("style");
    c && (D.nonce = c);
    const N = r ?? document.head;
    return N.appendChild(D), D.sheet && D.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${M}px !important;
            ${A}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), N.contains(D) && N.removeChild(D);
    };
  }, [t]), f(rx, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : Kr.cloneElement(e, { ref: d }) });
}
const sx = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = Bi(ax), d = ot(), h = F(n), m = F(i);
  Ti(() => {
    h.current = n, m.current = i;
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
      u.delete(x), !h.current && !u.size && m.current?.();
    })
  }), [n, u, i]);
  return s && p && (g = { ...g }), pt(() => {
    u.forEach((x, b) => u.set(b, !1));
  }, [n]), Kr.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = f(ox, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), f(zi.Provider, { value: g, children: e });
};
function ax() {
  return /* @__PURE__ */ new Map();
}
function Ia(e = !0) {
  const t = Te(zi);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = ot();
  O(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = be(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function lx() {
  return cx(Te(zi));
}
function cx(e) {
  return e === null ? !0 : e.isPresent;
}
const er = (e) => e.key || "";
function Fc(e) {
  const t = [];
  return cm.forEach(e, (n) => {
    um(n) && t.push(n);
  }), t;
}
const _e = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = Ia(o), h = pt(() => Fc(e), [e]), m = o && !u ? [] : h.map(er), p = F(!0), g = F(h), x = Bi(() => /* @__PURE__ */ new Map()), b = F(/* @__PURE__ */ new Set()), [v, w] = I(h), [M, A] = I(h);
  Ti(() => {
    o && !u && !M.length && d?.();
  }, [u, o, M.length, d]), Ti(() => {
    p.current = !1, g.current = h;
    for (let P = 0; P < M.length; P++) {
      const S = er(M[P]);
      m.includes(S) ? (x.delete(S), b.current.delete(S)) : x.get(S) !== !0 && x.set(S, !1);
    }
  }, [M, m.length, m.join("-")]);
  const D = [];
  if (h !== v) {
    let P = [...h], S = 0;
    for (const T of M) {
      const V = m.indexOf(er(T));
      V === -1 ? (P.splice(S++, 0, T), D.push(T)) : S = V + D.length + 1;
    }
    return s === "wait" && D.length && (P = D), A(Fc(P)), w(h), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && M.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: N } = Te(ea);
  return f(K, { children: M.map((P) => {
    const S = er(P), T = o && !u ? !1 : h === M || m.includes(S), V = () => {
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
    return f(sx, { isPresent: T, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: T ? void 0 : V, anchorX: a, anchorY: l, children: P }, S);
  }) });
}, ah = xn({ strict: !1 }), Ic = {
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
function ux() {
  if (Oc)
    return;
  const e = {};
  for (const t in Ic)
    e[t] = {
      isEnabled: (n) => Ic[t].some((i) => !!n[i])
    };
  Wf(e), Oc = !0;
}
function lh() {
  return ux(), ry();
}
function dx(e) {
  const t = lh();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Wf(t);
}
const no = /* @__PURE__ */ xn({});
function fx(e, t) {
  if (eo(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Ni(n) ? n : void 0,
      animate: Ni(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function hx(e) {
  const { initial: t, animate: n } = fx(e, Te(no));
  return pt(() => ({ initial: t, animate: n }), [Bc(t), Bc(n)]);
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
function ch(e, t, n) {
  for (const i in t)
    !Se(t[i]) && !Hf(i, n) && (e[i] = t[i]);
}
function px({ transformTemplate: e }, t) {
  return pt(() => {
    const n = Oa();
    return Na(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function mx(e, t) {
  const n = e.style || {}, i = {};
  return ch(i, n, e), Object.assign(i, px(e, t)), i;
}
function gx(e, t) {
  const n = {}, i = mx(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const uh = () => ({
  ...Oa(),
  attrs: {}
});
function yx(e, t, n, i) {
  const r = pt(() => {
    const s = uh();
    return Ef(s, t, qf(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    ch(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const xx = /* @__PURE__ */ new Set([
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
function Or(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || xx.has(e);
}
function bx(e, t) {
  return e.startsWith("on") ? !Or(e) : t?.(e) ?? !Or(e);
}
function wx(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Se(e[s]) || (bx(s, i) || n === !0 && Or(s) || !t && !Or(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const vx = [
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
      !!(vx.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function kx(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? Ba(e) ? yx : gx)(t, i, r, e), u = wx(t, typeof e == "string", s, a), d = e !== Gs ? { ...u, ...c, ref: n } : {}, { children: h } = t, m = pt(() => Se(h) ? h.get() : h, [h]);
  return dm(e, {
    ...d,
    children: m
  });
}
function Mx({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Tx(n, i, r, e),
    renderState: t()
  };
}
function Tx(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const h in s)
    r[h] = br(s[h]);
  let { initial: o, animate: a } = e;
  const l = eo(e), c = $f(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !Jr(d)) {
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
const dh = (e) => (t, n) => {
  const i = Te(no), r = Te(zi), s = () => Mx(e, t, i, r);
  return n ? s() : Bi(s);
}, Sx = /* @__PURE__ */ dh({
  scrapeMotionValuesFromProps: Fa,
  createRenderState: Oa
}), Ax = /* @__PURE__ */ dh({
  scrapeMotionValuesFromProps: Kf,
  createRenderState: uh
}), Cx = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Nx(e, t, n) {
  const i = F(n);
  Hs(() => {
    i.current = n;
  });
  const r = F(null);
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
const fh = xn({});
function Dn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function Px(e, t, n, i, r, s) {
  const { visualElement: o } = Te(no), a = Te(ah), l = Te(zi), c = Te(to), u = c.reducedMotion, d = c.skipAnimations, h = F(null), m = F(!1);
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
  const p = h.current, g = Te(fh);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && Ex(h.current, n, r, g);
  const x = F(!1);
  Hs(() => {
    p && x.current && p.update(n, l);
  });
  const b = n[kf], v = F(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return Ti(() => {
    m.current = !0, p && (x.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), v.current && p.animationState && p.animationState.animateChanges());
  }), O(() => {
    p && (!v.current && p.animationState && p.animationState.animateChanges(), v.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), v.current = !1), p.enteringChildren = void 0);
  }), p;
}
function Ex(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : hh(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && Dn(a),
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
function hh(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : hh(e.parent);
}
function Po(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && dx(i);
  const s = n ? n === "svg" : Ba(e), o = s ? Ax : Sx;
  function a(c, u) {
    let d;
    const h = {
      ...Te(to),
      ...c,
      layoutId: Dx(c)
    }, { isStatic: m, isValidProp: p } = h, g = hx(c), x = o(c, m);
    if (!m && typeof window < "u") {
      Lx(h, i);
      const b = Rx(h);
      d = b.MeasureLayout, g.visualElement = Px(e, x, h, r, b.ProjectionNode, s);
    }
    return k(no.Provider, { value: g, children: [d && g.visualElement ? f(d, { visualElement: g.visualElement, ...h }) : null, kx(e, c, Nx(x, g.visualElement, u), x, m, t, s, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = qs(a);
  return l[Cx] = e, l;
}
function Dx({ layoutId: e }) {
  const t = Te(ea).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Lx(e, t) {
  const n = Te(ah).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? vn(!1, i, "lazy-strict-mode") : tt(!1, i, "lazy-strict-mode");
  }
}
function Rx(e) {
  const t = lh(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function Vx(e, t) {
  if (typeof Proxy > "u")
    return Po;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => Po(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && Xr(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, Po(o, void 0, e, t)), n.get(o))
  });
}
const Fx = (e, t) => t.isSVG ?? Ba(e) ? new uy(t) : new ly(t, {
  allowProjection: e !== Gs
});
class Ix extends qt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = my(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Jr(t) && (this.unmountControls = t.subscribe(this.node));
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
let Ox = 0;
class Bx extends qt {
  constructor() {
    super(...arguments), this.id = Ox++, this.isExitComplete = !1;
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
const zx = {
  animation: {
    Feature: Ix
  },
  exit: {
    Feature: Bx
  }
};
function Ui(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const $x = (e) => (t) => La(t) && e(t, Ui(t));
function wi(e, t, n, i) {
  return Pi(e, t, $x(n), i);
}
const ph = ({ current: e }) => e ? e.ownerDocument.defaultView : null, zc = (e, t) => Math.abs(e - t);
function jx(e, t) {
  const n = zc(e.x, t.x), i = zc(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const $c = /* @__PURE__ */ new Set(["auto", "scroll"]);
class mh {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = tr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = Eo(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, x = jx(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !x)
        return;
      const { point: b } = p, { timestamp: v } = ke;
      this.history.push({ ...b, timestamp: v });
      const { onStart: w, onMove: M } = this.handlers;
      g || (w && w(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), M && M(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = tr(g, this.transformPagePoint), ie.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: x, onSessionEnd: b, resumeAnimation: v } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && v && v(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const w = Eo(p.type === "pointercancel" ? this.lastMoveEventInfo : tr(g, this.transformPagePoint), this.history);
      this.startEvent && x && x(p, w), b && b(p, w);
    }, !La(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = Ui(t), c = tr(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = ke;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: h } = n;
    h && h(t, Eo(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = $i(wi(this.contextWindow, "pointermove", this.handlePointerMove, m), wi(this.contextWindow, "pointerup", this.handlePointerUp, m), wi(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Nt(this.updatePoint);
  }
}
function tr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function jc(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Eo({ point: e }, t) {
  return {
    point: e,
    delta: jc(e, gh(t)),
    offset: jc(e, Wx(t)),
    velocity: _x(t, 0.1)
  };
}
function Wx(e) {
  return e[0];
}
function gh(e) {
  return e[e.length - 1];
}
function _x(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = gh(e);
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
function Ux(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? re(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? re(n, e, i.max) : Math.min(e, n)), e;
}
function Wc(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Hx(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Wc(e.x, n, r),
    y: Wc(e.y, t, i)
  };
}
function _c(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Gx(e, t) {
  return {
    x: _c(e.x, t.x),
    y: _c(e.y, t.y)
  };
}
function qx(e, t) {
  let n = 0.5;
  const i = We(e), r = We(t);
  return r > i ? n = /* @__PURE__ */ qn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ qn(e.min, e.max - r, t.min)), mt(0, 1, n);
}
function Kx(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const As = 0.35;
function Yx(e = As) {
  return e === !1 ? e = 0 : e === !0 && (e = As), {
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
const Xx = /* @__PURE__ */ new WeakMap();
class Qx {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ve(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (d) => {
      n && this.snapToCursor(Ui(d).point), this.stopAnimation();
    }, o = (d, h) => {
      const { drag: m, dragPropagation: p, onDragStart: g } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = O1(m), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), yt((b) => {
        let v = this.getAxisMotionValue(b).get() || 0;
        if (bt.test(v)) {
          const { projection: w } = this.visualElement;
          if (w && w.layout) {
            const M = w.layout.layoutBox[b];
            M && (v = We(M) * (parseFloat(v) / 100));
          }
        }
        this.originPoint[b] = v;
      }), g && ie.update(() => g(d, h), !1, !0), ws(this.visualElement, "transform");
      const { animationState: x } = this.visualElement;
      x && x.setActive("whileDrag", !0);
    }, a = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: g, onDrag: x } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: b } = h;
      if (p && this.currentDirection === null) {
        this.currentDirection = Jx(b), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, b), this.updateAxis("y", h.point, b), this.visualElement.render(), x && ie.update(() => x(d, h), !1, !0);
    }, l = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h, this.stop(d, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new mh(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: ph(this.visualElement),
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
    if (!i || !nr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = Ux(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Dn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Hx(i.layoutBox, t) : this.constraints = !1, this.elastic = Yx(n), r !== this.constraints && !Dn(t) && i && this.constraints && !this.hasMutatedConstraints && yt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = Kx(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Dn(t))
      return !1;
    const i = t.current;
    tt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = D1(i, r.root, this.visualElement.getTransformPagePoint());
    let o = Gx(r.layout.layoutBox, s);
    if (n) {
      const a = n(N1(o));
      this.hasMutatedConstraints = !!a, a && (o = Lf(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = yt((u) => {
      if (!nr(u, n, this.currentDirection))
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
    return ws(this.visualElement, t), i.start(Zr(t, i, 0, n, this.visualElement, !1));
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
      if (!nr(n, i, this.currentDirection))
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
    if (!Dn(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    yt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = qx({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), yt((o) => {
      if (!nr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(re(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Xx.set(this.visualElement, this);
    const t = this.visualElement.current, n = wi(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), h = c.target, m = h !== t && _1(h);
      u && d && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Dn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Zx(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ie.read(r);
    const a = Pi(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (yt((d) => {
        const h = this.getAxisMotionValue(d);
        h && (this.originPoint[d] += c[d].translate, h.set(h.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = As, dragMomentum: a = !0 } = t;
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
function Zx(e, t, n) {
  const i = oc(e, Gc(n)), r = oc(t, Gc(n));
  return () => {
    i(), r();
  };
}
function nr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function Jx(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class eb extends qt {
  constructor(t) {
    super(t), this.removeGroupControls = ht, this.removeListeners = ht, this.controls = new Qx(t);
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
class tb extends qt {
  constructor() {
    super(...arguments), this.removePointerDownListener = ht;
  }
  onPointerDown(t) {
    this.session = new mh(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: ph(this.node)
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
    this.removePointerDownListener = wi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Lo = !1;
class nb extends fm {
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
    })), wr.hasEverUpdated = !0;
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
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Da.postRender(() => {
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
function yh(e) {
  const [t, n] = Ia(), i = Te(ea);
  return f(nb, { ...e, layoutGroup: i, switchLayoutGroup: Te(fh), isPresent: t, safeToRemove: n });
}
const ib = {
  pan: {
    Feature: tb
  },
  drag: {
    Feature: eb,
    ProjectionNode: sh,
    MeasureLayout: yh
  }
};
function qc(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ie.postRender(() => s(t, Ui(t)));
}
class rb extends qt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = z1(t, (n, i) => (qc(this.node, i, "Start"), (r) => qc(this.node, r, "End"))));
  }
  unmount() {
  }
}
class ob extends qt {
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
    this.unmount = $i(Pi(this.node.current, "focus", () => this.onFocus()), Pi(this.node.current, "blur", () => this.onBlur()));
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
  s && ie.postRender(() => s(t, Ui(t)));
}
class sb extends qt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = H1(t, (r, s) => (Kc(this.node, s, "Start"), (o, { success: a }) => Kc(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Cs = /* @__PURE__ */ new WeakMap(), Ro = /* @__PURE__ */ new WeakMap(), ab = (e) => {
  const t = Cs.get(e.target);
  t && t(e);
}, lb = (e) => {
  e.forEach(ab);
};
function cb({ root: e, ...t }) {
  const n = e || document;
  Ro.has(n) || Ro.set(n, {});
  const i = Ro.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(lb, { root: e, ...t })), i[r];
}
function ub(e, t, n) {
  const i = cb(t);
  return Cs.set(e, n), i.observe(e), () => {
    Cs.delete(e), i.unobserve(e);
  };
}
const db = {
  some: 0,
  all: 1
};
class fb extends qt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : db[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), h = c ? u : d;
      h && h(l);
    };
    this.stopObserver = ub(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(hb(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function hb({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const pb = {
  inView: {
    Feature: fb
  },
  tap: {
    Feature: sb
  },
  focus: {
    Feature: ob
  },
  hover: {
    Feature: rb
  }
}, mb = {
  layout: {
    ProjectionNode: sh,
    MeasureLayout: yh
  }
}, gb = {
  ...zx,
  ...pb,
  ...ib,
  ...mb
}, yb = /* @__PURE__ */ Vx(gb, Fx);
function Br(e) {
  const t = Bi(() => Pt(e)), { isStatic: n } = Te(to);
  if (n) {
    const [, i] = I(e);
    O(() => t.on("change", i), []);
  }
  return t;
}
function xh(e, t) {
  const n = Br(t()), i = () => n.set(t());
  return i(), Ti(() => {
    const r = () => ie.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), Nt(i);
    };
  }), n;
}
function xb(e) {
  yi.current = [], e();
  const t = xh(yi.current, e);
  return yi.current = void 0, t;
}
function vr(e, t, n, i) {
  if (typeof e == "function")
    return xb(e);
  const s = typeof t == "function" ? t : ty(t, n, i), o = Array.isArray(e) ? Yc(e, s) : Yc([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function Yc(e, t) {
  const n = Bi(() => []);
  return xh(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function me() {
  !Va.current && jf();
  const [e] = I(Vr.current);
  return process.env.NODE_ENV !== "production" && Xr(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function za(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function bh(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && za(t) ? Sa(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function bb(e, t, n) {
  return e * (t + 1) + n * t;
}
function Xc(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function wb(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (gn(e, r), i--);
  }
}
function vb(e, t, n, i, r, s) {
  wb(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: re(r, s, i[o]),
      easing: /* @__PURE__ */ $d(n, o)
    });
}
function kb(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Mb(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Tb = "easeInOut", Vo = 20;
function Sb(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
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
    const w = (M, A, D, N = 0, P = 0) => {
      const S = Ab(M), { delay: T = 0, times: V = of(S), type: W = t.type || "keyframes", repeat: U, repeatType: ae, repeatDelay: $ = 0, ...ee } = A;
      let { ease: Y = t.ease || "easeOut", duration: _ } = A;
      const H = typeof T == "function" ? T(N, P) : T, ge = S.length, Ne = ba(W) ? W : r?.[W || "keyframes"];
      if (ge <= 2 && Ne) {
        let st = 100;
        if (ge === 2 && Pb(S)) {
          const It = S[1] - S[0];
          st = Math.abs(It);
        }
        const Ft = {
          ...t,
          ...ee
        };
        _ !== void 0 && (Ft.duration = /* @__PURE__ */ Xe(_));
        const kn = Jd(Ft, st, Ne);
        Y = kn.ease, _ = kn.duration;
      }
      _ ?? (_ = s);
      const $e = d + H;
      V.length === 1 && V[0] === 0 && (V[1] = 1);
      const Vt = V.length - S.length;
      if (Vt > 0 && rf(V, Vt), S.length === 1 && S.unshift(null), U && vn(U < Vo, `Sequence segments can't repeat ${U} times — ignoring repeat option. Use a value below ${Vo} or apply repeat at the sequence level instead.`), U && U < Vo) {
        const st = _ > 0 ? $ / _ : 0;
        _ = bb(_, U, $);
        const Ft = [...S], kn = [...V];
        Y = Array.isArray(Y) ? [...Y] : [Y];
        const It = [...Y], Mn = ae === "reverse" || ae === "mirror";
        let Tn = Ft, ii = It;
        Mn && (Tn = [...Ft].reverse(), ae === "reverse" && (ii = [...It].reverse().map((at) => typeof at == "function" ? /* @__PURE__ */ oa(at) : at)));
        for (let at = 0; at < U; at++) {
          const ri = Mn && at % 2 === 0, gt = ri ? Tn : Ft, uo = ri ? ii : It, oi = (at + 1) * (1 + st);
          st > 0 && (S.push(S[S.length - 1]), V.push(oi), Y.push("linear")), S.push(...gt);
          for (let Kt = 0; Kt < gt.length; Kt++)
            V.push(kn[Kt] + oi), Y.push(Kt === 0 ? "linear" : /* @__PURE__ */ $d(uo, Kt - 1));
        }
        kb(V, U, st);
      }
      const ni = $e + _;
      vb(D, S, Y, V, $e, ni), v = Math.max(H + _, v), h = Math.max(ni, h);
    };
    if (Se(g)) {
      const M = Qc(g, a);
      w(x, b, Zc("default", M));
    } else {
      const M = bh(g, x, i, l), A = M.length;
      for (let D = 0; D < A; D++) {
        x = x, b = b;
        const N = M[D], P = Qc(N, a);
        for (const S in x)
          w(x[S], Cb(b, S), Zc(S, P), D, A);
      }
    }
    u = d, d += v;
  }
  return a.forEach((m, p) => {
    for (const g in m) {
      const x = m[g];
      x.sort(Mb);
      const b = [], v = [], w = [];
      for (let N = 0; N < x.length; N++) {
        const { at: P, value: S, easing: T } = x[N];
        b.push(S), v.push(/* @__PURE__ */ qn(0, h, P)), w.push(T || "easeOut");
      }
      v[0] !== 0 && (v.unshift(0), b.unshift(b[0]), w.unshift(Tb)), v[v.length - 1] !== 1 && (v.push(1), b.push(null)), o.has(p) || o.set(p, {
        keyframes: {},
        transition: {}
      });
      const M = o.get(p);
      M.keyframes[g] = b;
      const { type: A, ...D } = t;
      M.transition[g] = {
        ...D,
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
function Ab(e) {
  return Array.isArray(e) ? e : [e];
}
function Cb(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const Nb = (e) => typeof e == "number", Pb = (e) => e.every(Nb);
function Eb(e, t) {
  return Se(e) || typeof e == "number" || typeof e == "string" && !za(t);
}
function wh(e, t, n, i) {
  const r = [];
  if (Eb(e, t))
    r.push(nh(e, za(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = bh(e, t, i), o = s.length;
    tt(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...F1(l, t, c, zf.get(l))) : r.push(...Nf(c1(l) ?? I1, l, t, c));
    }
  }
  return r;
}
function Db(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Pt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return Sb(r, t, n, { spring: Ci }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...wh(l, o, a));
  }), i;
}
function Lb(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function Rb(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), Lb(s)) {
      const { onComplete: h, ...m } = o || {};
      typeof h == "function" && (c = h), l = Db(s, { ...u, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = wh(s, o, { ...u, ...m }, t);
    }
    const d = new F0(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      gn(t.animations, d);
    })), d;
  }
  return r;
}
const Un = Object.assign(Rb(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: l1,
  removeEffect: Af
}), G = yb;
function $a(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function r6(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function vh(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Zn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : vh(t);
}
function kh(e, t = Date.now()) {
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
function Mh(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => ja(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function o6(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Ze(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const Vb = typeof window > "u" ? O : qe, Fb = se.out;
function Wa(e) {
  const t = F(null), [n, i] = I(0), [r, s] = I(!1), [o, a] = I(e), l = F(e);
  l.current !== e && (l.current = e, o && a(!1)), Vb(() => {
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
    transition: { duration: c ? 0 : Z.settle, ease: Fb },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const Ib = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function zr(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function Ob({ startedAt: e, className: t }) {
  const [n, i] = I(() => Date.now());
  O(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ f("span", { "aria-hidden": "true", className: t, children: Zn(r) });
}
function Th({ open: e }) {
  const t = me() === !0;
  return /* @__PURE__ */ f(
    G.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Z.tick, ease: se.out },
      children: /* @__PURE__ */ f(J, { name: "chevron-down" })
    }
  );
}
function Sh({ open: e, id: t, className: n, children: i }) {
  const r = Wa(e);
  return /* @__PURE__ */ f(G.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ f("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function Bb(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(zr(e, Date.now()))} seconds`;
  const n = zr(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Ah({ step: e, defaultOpen: t }) {
  const [n, i] = I(t ?? e.status === "failed");
  O(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = ot(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: q("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ f(J, { name: Ib[e.status] }) }),
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: q("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ f(Ob, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Zn(zr(e, Date.now())) }),
          c ? /* @__PURE__ */ f(Th, { open: n }) : null,
          /* @__PURE__ */ f("span", { className: "sr-only", children: Bb(e) })
        ]
      }
    ),
    /* @__PURE__ */ k(Sh, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function zb(e) {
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
function $b({ steps: e, defaultCollapsed: t }) {
  const [n, i] = I(!t), r = ot();
  O(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + zr(a, Date.now()), 0);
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
          /* @__PURE__ */ f("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ f(Th, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ f(Sh, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ f(Ah, { step: o }, o.id)) })
  ] });
}
function jb({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ f("div", { className: "flex flex-col gap-[2px]", children: zb(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ f($b, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ f(Ah, { step: n.step }, n.step.id)
  ) });
}
function Wb({ findings: e, passed: t }) {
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
function _b({ startedAt: e }) {
  const [t, n] = I(() => Date.now());
  return O(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ f(K, { children: Zn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function s6({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? $a(e.revision) : null,
    n ? /* @__PURE__ */ f(_b, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? vh(e.elapsed_s) : null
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
      e.steps.length > 0 ? /* @__PURE__ */ f(jb, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ f(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ f(Wb, { findings: e.findings, passed: i }) : null,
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
const Ei = ro(/[A-Za-z]/), _a = ro(/[\dA-Za-z]/);
function Ub(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function $n(e) {
  return e !== null && e < -2;
}
function Qe(e) {
  return e !== null && (e < 0 || e === 32);
}
function Tt(e) {
  return e === -2 || e === -1 || e === 32;
}
const io = ro(new RegExp("\\p{P}|\\p{S}", "u")), yn = ro(/\s/);
function ro(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function Hb(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const oo = (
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
      return Yb;
    if (typeof e == "function")
      return so(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Gb(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        qb(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return Kb(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Gb(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = oo(e[n]);
  return so(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function qb(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return so(n);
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
function Kb(e) {
  return so(t);
  function t(n) {
    return n && n.type === e;
  }
}
function so(e) {
  return t;
  function t(n, i, r) {
    return !!(Xb(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function Yb() {
  return !0;
}
function Xb(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Ch = [], Qb = !0, vi = !1, Ns = "skip";
function Nh(e, t, n, i) {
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
  const c = oo(s), u = r ? 1 : -1;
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
      let v = Ch;
      if (a && b && (v = eu(a(h, p, m)), v[0] === vi))
        return v;
      if ("children" in h && h.children) {
        const w = (
          /** @type {UnistParent} */
          h
        );
        if (w.children && v[0] !== Ns) {
          let M = (r ? -1 : w.children.length) + u;
          const A = [...p, w];
          for (; M > -1 && M < w.children.length; ) {
            const D = w.children[M], N = d(D, M, A)();
            if (N[0] === vi)
              return N;
            M = typeof N[1] == "number" ? N[1] : M + u;
          }
        }
      }
      if (l && b) {
        const w = eu(l(h, p, m));
        if (w[0] === Ns)
          throw new Error(
            "Unexpected value `" + w[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (w[0] === vi || typeof w[1] == "number")
          return w;
      }
      return v;
    }
  }
}
function eu(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [Qb, e] : e == null ? Ch : [e];
}
function Zb(e, t, n) {
  const r = oo((n || {}).ignore || []), s = Jb(t);
  let o = -1;
  for (; ++o < s.length; )
    Nh(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return Ns;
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
    return x ? (g < c.value.length && w({ type: "text", value: c.value.slice(g) }), h.children.splice(d, 1, ...b)) : b = [c], d + b.length;
    function w(M) {
      const A = b[b.length - 1];
      A && A.type === "text" && M.type === "text" ? A.value += M.value : b.push(M);
    }
  }
}
function Jb(e) {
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
    t.push([e2(r[0]), t2(r[1])]);
  }
  return t;
}
function e2(e) {
  return typeof e == "string" ? new RegExp(Hb(e), "g") : e;
}
function t2(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Fo = "phrasing", Io = ["autolink", "link", "image", "label"];
function n2() {
  return {
    transforms: [c2],
    enter: {
      literalAutolink: r2,
      literalAutolinkEmail: Oo,
      literalAutolinkHttp: Oo,
      literalAutolinkWww: Oo
    },
    exit: {
      literalAutolink: l2,
      literalAutolinkEmail: a2,
      literalAutolinkHttp: o2,
      literalAutolinkWww: s2
    }
  };
}
function i2() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Fo,
        notInConstruct: Io
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Fo,
        notInConstruct: Io
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Fo,
        notInConstruct: Io
      }
    ]
  };
}
function r2(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Oo(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function o2(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function s2(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function a2(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function l2(e) {
  this.exit(e);
}
function c2(e) {
  Zb(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, u2],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, d2]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function u2(e, t, n, i, r) {
  let s = "";
  if (!Ph(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !f2(n)))
    return !1;
  const o = h2(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function d2(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Ph(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function f2(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function h2(e) {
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
function Ph(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || yn(n) || io(n)) && (!t || n !== 47);
}
function Hi(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Eh.peek = k2;
function p2() {
  this.buffer();
}
function m2(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function g2() {
  this.buffer();
}
function y2(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function x2(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Hi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function b2(e) {
  this.exit(e);
}
function w2(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Hi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function v2(e) {
  this.exit(e);
}
function k2() {
  return "[";
}
function Eh(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function M2() {
  return {
    enter: {
      gfmFootnoteCallString: p2,
      gfmFootnoteCall: m2,
      gfmFootnoteDefinitionLabelString: g2,
      gfmFootnoteDefinition: y2
    },
    exit: {
      gfmFootnoteCallString: x2,
      gfmFootnoteCall: b2,
      gfmFootnoteDefinitionLabelString: w2,
      gfmFootnoteDefinition: v2
    }
  };
}
function T2(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Eh },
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
        t ? Dh : S2
      )
    )), c(), l;
  }
}
function S2(e, t, n) {
  return t === 0 ? e : Dh(e, t, n);
}
function Dh(e, t, n) {
  return (n ? "" : "    ") + e;
}
const A2 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Ua.attention = D2;
Ua.peek = L2;
function C2() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: P2 },
    exit: { strikethrough: E2 }
  };
}
function N2() {
  return {
    handlers: { delete: Ua },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: A2
      }
    ]
  };
}
function P2(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function E2(e) {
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
function D2() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function L2() {
  return "~";
}
function R2(e) {
  return e.length;
}
function V2(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || R2, s = [], o = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const g = [], x = [];
    let b = -1;
    for (e[u].length > c && (c = e[u].length); ++b < e[u].length; ) {
      const v = F2(e[u][b]);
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
function F2(e) {
  return e == null ? "" : String(e);
}
function tu(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function I2(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    O2
  );
  return r(), o;
}
function O2(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function B2(e, t) {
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
` && B2(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function z2(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function $2(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function j2(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function W2(e, t, n, i) {
  const r = j2(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if ($2(e, n)) {
    const d = n.enter("codeIndented"), h = n.indentLines(s, _2);
    return d(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(z2(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function _2(e, t, n) {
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
function U2(e, t, n, i) {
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
function H2(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function Di(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function $r(e) {
  if (e === null || Qe(e) || yn(e))
    return 1;
  if (io(e))
    return 2;
}
function jr(e, t, n) {
  const i = $r(e), r = $r(t);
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
Lh.peek = G2;
function Lh(e, t, n, i) {
  const r = H2(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = jr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Di(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), h = jr(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + Di(d));
  const m = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: u.outside
  }, a + l + m;
}
function G2(e, t, n) {
  return n.options.emphasis || "*";
}
function Rh(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), Nh(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const q2 = {};
function Ga(e, t) {
  const n = q2, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Vh(e, i, r);
}
function Vh(e, t, n) {
  if (K2(e)) {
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
    i[r] = Vh(e[r], t, n);
  return i.join("");
}
function K2(e) {
  return !!(e && typeof e == "object");
}
function Y2(e, t) {
  let n = !1;
  return Rh(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, vi;
  }), !!((!e.depth || e.depth < 3) && Ga(e) && (t.options.setext || n));
}
function X2(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (Y2(e, n)) {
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
  return /^[\t ]/.test(c) && (c = Di(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
Fh.peek = Q2;
function Fh(e) {
  return e.value || "";
}
function Q2() {
  return "<";
}
Ih.peek = Z2;
function Ih(e, t, n, i) {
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
function Z2() {
  return "!";
}
Oh.peek = J2;
function Oh(e, t, n, i) {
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
function J2() {
  return "!";
}
Bh.peek = ew;
function Bh(e, t, n) {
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
function ew() {
  return "`";
}
function zh(e, t) {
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
$h.peek = tw;
function $h(e, t, n, i) {
  const r = Ha(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (zh(e, n)) {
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
function tw(e, t, n) {
  return zh(e, n) ? "<" : "[";
}
jh.peek = nw;
function jh(e, t, n, i) {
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
function nw() {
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
function iw(e) {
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
function rw(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Wh(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function ow(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? rw(n) : qa(n);
  const a = e.ordered ? o === "." ? ")" : "." : iw(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Wh(n) === o && u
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
function sw(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function aw(e, t, n, i) {
  const r = sw(n);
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
function lw(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const cw = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  oo([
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
function uw(e, t, n, i) {
  return (e.children.some(function(o) {
    return cw(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function dw(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
_h.peek = fw;
function _h(e, t, n, i) {
  const r = dw(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = jr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = Di(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), h = jr(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + Di(d));
  const m = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: u.outside
  }, a + l + m;
}
function fw(e, t, n) {
  return n.options.strong || "*";
}
function hw(e, t, n, i) {
  return n.safe(e.value, i);
}
function pw(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function mw(e, t, n) {
  const i = (Wh(n) + (n.options.ruleSpaces ? " " : "")).repeat(pw(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Ps = {
  blockquote: I2,
  break: iu,
  code: W2,
  definition: U2,
  emphasis: Lh,
  hardBreak: iu,
  heading: X2,
  html: Fh,
  image: Ih,
  imageReference: Oh,
  inlineCode: Bh,
  link: $h,
  linkReference: jh,
  list: ow,
  listItem: aw,
  paragraph: lw,
  root: uw,
  strong: _h,
  text: hw,
  thematicBreak: mw
};
function gw() {
  return {
    enter: {
      table: yw,
      tableData: ou,
      tableHeader: ou,
      tableRow: bw
    },
    exit: {
      codeText: ww,
      table: xw,
      tableData: Bo,
      tableHeader: Bo,
      tableRow: Bo
    }
  };
}
function yw(e) {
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
function xw(e) {
  this.exit(e), this.data.inTable = void 0;
}
function bw(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Bo(e) {
  this.exit(e);
}
function ou(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function ww(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, vw));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function vw(e, t) {
  return t === "|" ? t : e;
}
function kw(e) {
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
    join: [Mw],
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
    return V2(m, {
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
    const x = Ps.inlineCode(m, p, g);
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
function Mw(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Tw(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Tw(e, t) {
  let n = !1;
  return Rh(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, vi;
  }), !!((!e.depth || e.depth < 3) && Ga(e) && (t.options.setext || n));
}
function Sw() {
  return {
    exit: {
      taskListCheckValueChecked: su,
      taskListCheckValueUnchecked: su,
      paragraph: Cw
    }
  };
}
function Aw() {
  return {
    handlers: { paragraph: Nw },
    join: [Pw]
  };
}
function su(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Cw(e) {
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
function Nw(e, t, n, i) {
  if (!t || t.type !== "listItem" || Uh(t) !== e)
    return Ps.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = Ps.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function Pw(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Uh(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Uh(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Ew() {
  return [
    n2(),
    M2(),
    C2(),
    gw(),
    Sw()
  ];
}
function Dw(e) {
  return {
    extensions: [
      i2(),
      T2(e),
      N2(),
      kw(e),
      Aw()
    ]
  };
}
function kr(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const au = {}.hasOwnProperty;
function Lw(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Rw(t, e[n]);
  return t;
}
function Rw(e, t) {
  let n;
  for (n in t) {
    const r = (au.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        au.call(r, o) || (r[o] = []);
        const a = s[o];
        Vw(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function Vw(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  kr(e, 0, 0, i);
}
const Fw = {
  tokenize: jw,
  partial: !0
}, Hh = {
  tokenize: Ww,
  partial: !0
}, Gh = {
  tokenize: _w,
  partial: !0
}, qh = {
  tokenize: Uw,
  partial: !0
}, Iw = {
  tokenize: Hw,
  partial: !0
}, Kh = {
  name: "wwwAutolink",
  tokenize: zw,
  previous: Xh
}, Yh = {
  name: "protocolAutolink",
  tokenize: $w,
  previous: Qh
}, Rt = {
  name: "emailAutolink",
  tokenize: Bw,
  previous: Zh
}, kt = {};
function Ow() {
  return {
    text: kt
  };
}
let en = 48;
for (; en < 123; )
  kt[en] = Rt, en++, en === 58 ? en = 65 : en === 91 && (en = 97);
kt[43] = Rt;
kt[45] = Rt;
kt[46] = Rt;
kt[95] = Rt;
kt[72] = [Rt, Yh];
kt[104] = [Rt, Yh];
kt[87] = [Rt, Kh];
kt[119] = [Rt, Kh];
function Bw(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !Es(d) || !Zh.call(i, i.previous) || Ka(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return Es(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(Iw, u, c)(d) : d === 45 || d === 95 || _a(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && Ei(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function zw(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !Xh.call(i, i.previous) || Ka(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Fw, e.attempt(Hh, e.attempt(Gh, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function $w(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(d) {
    return (d === 72 || d === 104) && Qh.call(i, i.previous) && !Ka(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (Ei(d) && r.length < 5)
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
    return d === null || Ub(d) || Qe(d) || yn(d) || io(d) ? n(d) : e.attempt(Hh, e.attempt(Gh, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function jw(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function Ww(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(qh, l, a)(c) : c === null || Qe(c) || yn(c) || c !== 45 && io(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function _w(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(qh, t, s)(o) : o === null || Qe(o) || yn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function Uw(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Qe(a) || yn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Qe(a) || yn(a) ? t(a) : i(a);
  }
  function s(a) {
    return Ei(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : Ei(a) ? (e.consume(a), o) : n(a);
  }
}
function Hw(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return _a(s) ? n(s) : t(s);
  }
}
function Xh(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Qe(e);
}
function Qh(e) {
  return !Ei(e);
}
function Zh(e) {
  return !(e === 47 || Es(e));
}
function Es(e) {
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
function Gw(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function St(e, t, n, i) {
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
const qw = {
  partial: !0,
  tokenize: Kw
};
function Kw(e, t, n) {
  return i;
  function i(s) {
    return Tt(s) ? St(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || $n(s) ? t(s) : n(s);
  }
}
const Yw = {
  tokenize: iv,
  partial: !0
};
function Xw() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: ev,
        continuation: {
          tokenize: tv
        },
        exit: nv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Jw
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Qw,
        resolveTo: Zw
      }
    }
  };
}
function Qw(e, t, n) {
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
    const c = Hi(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Zw(e, t) {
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
function Jw(e, t, n) {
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
      return r.includes(Hi(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return Qe(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), s++, c) : c(d);
  }
}
function ev(e, t, n) {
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
      return s = Hi(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Qe(p) || (a = !0), o++, e.consume(p), p === 92 ? d : u;
  }
  function d(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), o++, u) : u(p);
  }
  function h(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(s) || r.push(s), St(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function tv(e, t, n) {
  return e.check(qw, t, e.attempt(Yw, t, n));
}
function nv(e) {
  e.exit("gfmFootnoteDefinition");
}
function iv(e, t, n) {
  const i = this;
  return St(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function rv(e) {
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
            m && kr(h, h.length, 0, Gw(m, o.slice(c + 1, l), a)), kr(h, h.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), kr(o, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const g = $r(c);
      if (p === 126)
        return d > 1 ? l(p) : (o.consume(p), d++, m);
      if (d < 2 && !n) return l(p);
      const x = o.exit("strikethroughSequenceTemporary"), b = $r(p);
      return x._open = !b || b === 2 && !!g, x._close = !g || g === 2 && !!b, a(p);
    }
  }
}
class ov {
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
    sv(this, t, n, i);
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
function sv(e, t, n, i) {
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
function av(e, t) {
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
function lv() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: cv,
        resolveAll: uv
      }
    }
  };
}
function cv(e, t, n) {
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
    return T === null ? n(T) : $n(T) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(T), e.exit("lineEnding"), m) : n(T) : Tt(T) ? St(e, u, "whitespace")(T) : (s += 1, o && (o = !1, r += 1), T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(T)));
  }
  function d(T) {
    return T === null || T === 124 || Qe(T) ? (e.exit("data"), u(T)) : (e.consume(T), T === 92 ? h : d);
  }
  function h(T) {
    return T === 92 || T === 124 ? (e.consume(T), d) : d(T);
  }
  function m(T) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(T) : (e.enter("tableDelimiterRow"), o = !1, Tt(T) ? St(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(T) : p(T));
  }
  function p(T) {
    return T === 45 || T === 58 ? x(T) : T === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), g) : A(T);
  }
  function g(T) {
    return Tt(T) ? St(e, x, "whitespace")(T) : x(T);
  }
  function x(T) {
    return T === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), b) : T === 45 ? (s += 1, b(T)) : T === null || $n(T) ? M(T) : A(T);
  }
  function b(T) {
    return T === 45 ? (e.enter("tableDelimiterFiller"), v(T)) : A(T);
  }
  function v(T) {
    return T === 45 ? (e.consume(T), v) : T === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), w) : (e.exit("tableDelimiterFiller"), w(T));
  }
  function w(T) {
    return Tt(T) ? St(e, M, "whitespace")(T) : M(T);
  }
  function M(T) {
    return T === 124 ? p(T) : T === null || $n(T) ? !o || r !== s ? A(T) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(T)) : A(T);
  }
  function A(T) {
    return n(T);
  }
  function D(T) {
    return e.enter("tableRow"), N(T);
  }
  function N(T) {
    return T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), N) : T === null || $n(T) ? (e.exit("tableRow"), t(T)) : Tt(T) ? St(e, N, "whitespace")(T) : (e.enter("data"), P(T));
  }
  function P(T) {
    return T === null || T === 124 || Qe(T) ? (e.exit("data"), N(T)) : (e.consume(T), T === 92 ? S : P);
  }
  function S(T) {
    return T === 92 || T === 124 ? (e.consume(T), P) : P(T);
  }
}
function uv(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const h = new ov();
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
    }, h.add(n, 0, [["enter", u, t]])), r = p.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], d = ir(h, t, s, r, void 0, d), s = [0, 0, 0, 0]), o[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], d = ir(h, t, s, r, void 0, d)), s = o, o = [s[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], d = ir(h, t, s, r, n, d)) : o[1] !== 0 && (d = ir(h, t, o, r, n, d)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && lu(h, t, l, c, u), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = av(t.events, n));
  }
  return e;
}
function ir(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, Ln(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = Ln(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = Ln(t.events, n[2]), u = Ln(t.events, n[3]), d = {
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
  return r !== void 0 && (s.end = Object.assign({}, Ln(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function lu(e, t, n, i, r) {
  const s = [], o = Ln(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function Ln(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const dv = {
  name: "tasklistCheck",
  tokenize: hv
};
function fv() {
  return {
    text: {
      91: dv
    }
  };
}
function hv(e, t, n) {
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
    return $n(l) ? t(l) : Tt(l) ? e.check({
      tokenize: pv
    }, t, n)(l) : n(l);
  }
}
function pv(e, t, n) {
  return St(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function mv(e) {
  return Lw([
    Ow(),
    Xw(),
    rv(e),
    lv(),
    fv()
  ]);
}
const gv = {};
function yv(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || gv, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(mv(n)), s.push(Ew()), o.push(Dw(n));
}
const xv = ["img"], bv = {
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
}, wv = [yv];
function a6({ content: e, streaming: t = !1 }) {
  const n = pt(
    () => /* @__PURE__ */ f(
      hm,
      {
        skipHtml: !0,
        remarkPlugins: wv,
        disallowedElements: xv,
        components: bv,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ f("div", { className: q(t && "md-streaming"), children: n });
}
const vv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function kv(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Mv({ children: e }) {
  return /* @__PURE__ */ k("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ f("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ f("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function l6({ spec: e }) {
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
        const i = kv(t);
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
              /* @__PURE__ */ f("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: vv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ f(Mv, { children: "Done when" }),
        /* @__PURE__ */ f("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ f("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null
    ] })
  ] });
}
function Tv(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function c6({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((u) => t.includes(u)) : o, l = Tv(e), c = e.provisional && n;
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
function u6(e) {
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
function d6({ designs: e, onChoose: t }) {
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
const Sv = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Av = {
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
        Sv[t],
        t !== "accent" && "disabled:opacity-50",
        Av[n],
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
function ao({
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
const Cv = se.out;
function Ds({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  className: s
}) {
  const o = ot(), a = me(), l = F([]), [c, u] = I(null), d = e.findIndex((x) => x.value === n), h = d < 0 && n ? 0 : d, m = c ?? Math.max(h, 0), p = (x) => {
    const b = (x + e.length) % e.length;
    l.current[b]?.focus();
  }, g = (x) => {
    x !== n && (Gn("toggle"), i(x));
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
                transition: { duration: a ? 0 : Z.settle, ease: Cv },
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
const Nv = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Pv = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function f6(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function h6({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, s] = I(""), [o, a] = I(null), [l, c] = I(""), [u, d] = I(null), [h, m] = I(null), p = e.filter((D) => D.state !== "open"), g = e.find((D) => D.state === "open"), [x, b] = I(g?.id);
  if (g && x !== g.id && (b(g.id), s(""), d(null)), !g) return null;
  const v = o ?? g.unit, w = h === g.id || !!i, M = async (D) => {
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
  return /* @__PURE__ */ k("section", { "aria-label": `Size needed: ${Ze(g.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ f("dl", { className: "flex flex-col gap-1.5", children: p.map((D) => /* @__PURE__ */ k("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ f("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Ze(D.name) }),
      /* @__PURE__ */ k("dd", { className: "mono-value text-ink", children: [
        D.state === "guessed" ? "~" : "",
        D.value_mm,
        " mm"
      ] })
    ] }, D.id)) }) : null,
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
                  onChange: (D) => {
                    s(D.target.value), d(null);
                  },
                  className: q(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    u ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ f(Ds, { label: "Unit", options: Nv, value: v, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            u ? /* @__PURE__ */ f("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: u }) : null
          ] }),
          /* @__PURE__ */ f(Ds, { label: "Measured with", options: Pv, value: l, onValueChange: c }),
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
const p6 = "3D printer";
function m6(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const zo = 1e4, cu = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), uu = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function Ev(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(un.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = cu(n.count);
  for (let A = 0; A < n.count; A++) {
    const D = a[A] = Math.round(n.getX(A) * zo), N = l[A] = Math.round(n.getY(A) * zo), P = c[A] = Math.round(n.getZ(A) * zo);
    let S = uu(D, N, P) & u.length - 1;
    for (; u[S] >= 0; S = S + 1 & u.length - 1) {
      const T = u[S];
      if (a[T] === D && l[T] === N && c[T] === P) break;
    }
    u[S] < 0 && (u[S] = A), o[A] = u[S];
  }
  const d = cu(r), h = new Int32Array(r), m = new Int32Array(r), p = new Float64Array(r * 3), g = new Uint8Array(r);
  let x = 0;
  const b = (A, D) => {
    let N = uu(o[A], o[D], 0) & d.length - 1;
    for (; d[N] >= 0; N = N + 1 & d.length - 1) {
      const P = d[N];
      if (o[h[P]] === o[A] && o[m[P]] === o[D]) break;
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
      const [ge, Ne] = [M[H], M[(H + 1) % 3]], $e = d[b(Ne, ge)];
      if ($e >= 0 && g[$e]) {
        $ * p[$e * 3] + ee * p[$e * 3 + 1] + Y * p[$e * 3 + 2] <= s && w(ge, Ne), g[$e] = 0;
        continue;
      }
      const Vt = b(ge, Ne);
      d[Vt] >= 0 || (d[Vt] = x, h[x] = ge, m[x] = Ne, p.set([$, ee, Y], x * 3), g[x++] = 1);
    }
  }
  for (let A = 0; A < x; A++) g[A] && w(h[A], m[A]);
  return new Float32Array(v);
}
const Li = 256, Dv = Li * 8, du = /* @__PURE__ */ new WeakMap();
function Lv(e) {
  const t = du.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (Li * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + Li * 3, i.count); o < c; o++) {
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
function Rv(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < Dv * 3) return pe.prototype.raycast.call(this, e, t);
  const r = Lv(n), s = new pm().copy(e.ray).applyMatrix4(new Hn().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!fu(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && fu(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * Li * 3, count: (l / 6 + 1 - c) * Li * 3 }, pe.prototype.raycast.call(this, e, t);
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
}, Ls = [Ce.part, 15131096, 5212803, 9202334, 5991296, 12159594], Ri = () => mn() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Ce.stage, gridMinor: Ce.gridMinor, gridMajor: Ce.gridMajor, gridBorder: Ce.gridBorder }, Vv = { fail: 0.4, warn: 0.38 }, Fv = 0.62, Iv = 25, Jh = (e, t) => e === "fail" ? t.fail : t.warn, gi = (e, t) => {
  const n = new wn();
  return n.setAttribute("position", new Dt(new Float32Array(e), 3)), new Mi(n, t);
};
function Ov([e, t], n = 10) {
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
  ], d = Ri(), h = new he();
  return h.add(
    gi(a, new At({ color: d.gridMinor, toneMapped: !1 })),
    gi(l, new At({ color: d.gridMajor, toneMapped: !1 })),
    gi(u, new At({ color: d.gridBorder, toneMapped: !1 })),
    gi(c, new At({ color: Ce.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), h;
}
function Bv(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = Ri(), a = new he(), l = [new vt(o.gridMinor), new vt(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: h, shades: m } = l[u % 5 === 0 ? 1 : 0], p = u * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const x = [g * s, (g + 1) * s], b = x.map((v) => un.clamp((i - Math.hypot(p, v)) / (i - n), 0, 1));
      if (!(!b[0] && !b[1])) {
        h.push(p, x[0], 0, p, x[1], 0, x[0], p, 0, x[1], p, 0);
        for (const v of [...b, ...b]) m.push(d.r, d.g, d.b, v);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const h = gi(u, new At({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    h.geometry.setAttribute("color", new Dt(new Float32Array(d), 4)), a.add(h);
  }
  return a;
}
function zv(e) {
  const t = new he(), n = new ze({ color: Ri().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new pe(new Yr(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
const rr = 1.2;
function $v(e) {
  const t = new pe(
    new wd(1, rr, rr),
    new ze({ color: Ce.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + rr * 2, rr / 2), t;
}
const ep = (e) => {
  const t = e.getSize(new R());
  return Math.max(t.x, t.y, t.z) || 10;
}, hu = [0.8, 0.64], jv = new R(0.7, -0.75, 0.6);
function Vi(e, t, n, i = jv) {
  const r = n.getCenter(new R()), s = ep(n);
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
function Wv(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function tp(e, t, n) {
  const i = ep(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function np(e, t) {
  return e.updateMatrixWorld(), new bm().setFromProjectionMatrix(
    new Hn().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const _v = /^color-([0-9a-f]{6})-/, Uv = /^piece-\d+-1$/, Hv = /^hardware-(brass|steel|rubber|bulb)$/, Ya = (e) => Hv.test(e), Ke = (e) => e === "context" || Ya(e);
function ip(e) {
  const t = _v.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Gv = /^body-\d+-(\d+)$/, Rs = (e) => e.userData.color;
function qv(e) {
  const t = e.filter(({ paint: o }) => !Ke(o)), n = /* @__PURE__ */ new Map(), i = ({ part: o, index: a }) => o || `#${a}`, r = t.flatMap(({ piece: o }) => o ?? []).sort((o, a) => o.index - a.index);
  for (const o of r) n.has(i(o)) || n.set(i(o), n.size);
  const s = t.some(({ paint: o }) => ip(o) !== null);
  return e.map(({ paint: o, piece: a }) => {
    if (s || o === "text" || Ke(o)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % Ls.length : a.index % 2;
    const l = Gv.exec(o);
    return l ? Number(l[1]) % Ls.length : null;
  });
}
const Kv = 1.15, Yv = (e) => new pn().setPositions(Ev(e, Iv)), rp = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, wm).l < 0.2, Xv = 0.42;
function Vs(e, t = Xv) {
  const n = new vt(e);
  return rp(n) ? n.lerp(new vt(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function Qv(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) } };
  }), s = qv(r), o = new he(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], h = c.geometry;
    h.attributes.normal || h.computeVertexNormals();
    const m = new bd({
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
    p.raycast = Rv;
    for (const x of [].concat(c.material)) x.dispose();
    p.name = u, c.updateWorldMatrix(!0, !1), p.applyMatrix4(c.matrixWorld), d && (p.userData.piece = d), typeof c.userData.body == "number" && (p.userData.body = c.userData.body), o.add(p);
    const g = (x) => {
      a.has(h) || a.set(h, Yv(h)), p.add(new ft(a.get(h), new Ht({ color: x, linewidth: Kv, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (Ya(u)) {
      const x = u === "hardware-bulb", b = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : x ? n.bulb : n.steel;
      m.color.setHex(b), m.roughness = u === "hardware-rubber" ? 0.8 : 0.45, x ? (m.transparent = !0, m.opacity = 0.45, m.depthWrite = !1, m.emissive.setHex(n.bulb), m.emissiveIntensity = 0.4) : p.castShadow = p.receiveShadow = !0, g(Vs(b));
      const v = new pe(
        h,
        new ze({ color: b, transparent: !0, opacity: 0.35, depthFunc: mm, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      v.renderOrder = 2, p.add(v);
    } else if (u === "context")
      m.color.setHex(n.context), m.transparent = !0, m.opacity = Zv, m.side = bn;
    else {
      const x = s[l], b = ip(u) ?? (u === "text" ? n.text : Uv.test(u) ? n.pieceAlt : x !== null ? Ls[x] : n.part);
      p.userData.color = b, m.color.setHex(b), p.castShadow = p.receiveShadow = !0, c.userData.sculpted || g(Vs(b));
    }
  }
  return o;
}
const Zv = 0.9, Jv = 0.16;
function pu(e, t) {
  for (const n of qi(e)) {
    const { material: i } = n;
    i.transparent !== t && (i.transparent = t, i.opacity = t ? Jv : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Gi = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !Ke(t.name));
function e5(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Gi(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function t5(e, t) {
  for (const n of Gi(e)) n.visible = !t.includes(n.userData.piece.index);
}
const Wr = (e, t) => Gi(e).filter((n) => n.visible && n.userData.piece.index === t), n5 = 0.06, i5 = 0.25, or = 1e-3;
function r5(e, t) {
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
const o5 = (e, t) => e.lo[0] < t.hi[0] - or && t.lo[0] < e.hi[0] - or && e.lo[1] < t.hi[1] - or && t.lo[1] < e.hi[1] - or, mu = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function op(e, t, n = [0, 0, 1]) {
  const i = Gi(e), r = new R(...n).normalize(), s = new R().crossVectors(r, Math.abs(r.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), o = [s, new R().crossVectors(r, s), r], a = r5(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((x) => x.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((x) => x.hi[g]))), d = n5 * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), h = [...a].sort(
    ([g, x], [b, v]) => x.lo[2] - v.lo[2] || mu(v) - mu(x) || g - b
  ), m = /* @__PURE__ */ new Map();
  for (const [g, x] of h) {
    let b = 0;
    for (const [v, w] of m) {
      const M = a.get(v);
      o5(x, M) && (b = Math.max(b, M.hi[2] + w + d - x.lo[2]));
    }
    m.set(g, b);
  }
  const p = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const g of i) {
    const x = g.userData.piece.index, b = a.get(x), v = [0, 1].map((w) => ((b.lo[w] + b.hi[w]) / 2 - p[w]) * i5);
    g.position.copy(o[0]).multiplyScalar(v[0]).addScaledVector(o[1], v[1]).addScaledVector(r, m.get(x)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function gu(e, t, n, i) {
  const s = t.intersectObjects(qi(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const s5 = 5592405, a5 = 0.75;
function l5(e, t) {
  for (const n of Gi(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? s5 : 0);
    for (const r of n.children) r instanceof ft && r.material.color.copy(Vs(Rs(n), i ? a5 : void 0));
  }
}
const qi = (e) => e.children.filter((t) => t.isMesh && !Ke(t.name) && t.name !== "target");
function c5(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new rt();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new rt();
  for (const a of qi(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new R()), s = new R(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Ar()) : new Ar();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function _r(e, t = !1) {
  const n = new rt(), i = new R();
  for (const r of qi(e)) {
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
  stencilFunc: ym
};
function u5(e, t) {
  const n = new ze({
    ...yu,
    clippingPlanes: [t],
    side: gm,
    stencilFail: ho,
    stencilZFail: ho,
    stencilZPass: ho
  }), i = new ze({
    ...yu,
    clippingPlanes: [t],
    side: xm,
    stencilFail: po,
    stencilZFail: po,
    stencilZPass: po
  });
  return [n, i].map((r) => new pe(e.geometry, r));
}
function d5(e, t, n, i) {
  const r = new wn();
  r.setAttribute("position", new Dt(new Float32Array(e), 3));
  const s = new ze({
    color: Jh(t, i),
    transparent: !0,
    opacity: Vv[t],
    side: bn,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new pe(r, s);
}
function f5(e, t, n) {
  const i = new wn();
  i.setAttribute("position", new Dt(new Float32Array(e), 3));
  const r = new Mi(
    new Ks(i, 1),
    new At({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function h5(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new wn();
  o.setAttribute("position", new Dt(new Float32Array(s), 3));
  const a = new he(), l = new Mi(o, new At({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new Mi(
    o,
    new At({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new pe(new Oi(1, 12, 8), new ze({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const $o = { color: Ce.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function p5(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new pe(new Oi(1, 12, 8), new ze({ ...$o, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new ft(new pn().setPositions(l), new Ht({ ...$o, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new wn();
  o.setAttribute("position", new Dt(e.slice(), 3));
  const a = new pe(o, new ze({ ...$o, opacity: s, side: bn, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function m5(e, t, n) {
  const i = new he(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new ft(new pn().setPositions(a), new Ht({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, mn() ? 10135221 : 4871523, 1.75, 1), r(o, Ce.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Xa(e[a].toArray(), "fail", n, Ce));
  return i;
}
function g5(e, t, n, i) {
  const r = new he();
  if (e.length === 0) return r;
  const s = new Oi(1, 12, 8), o = new ze({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new pe(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new wn();
    c.setAttribute("position", new Dt(new Float32Array([...a, ...l]), 3));
    const u = new Mi(
      c,
      new At({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function Xa(e, t, n, i) {
  const r = new ze({ color: Jh(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new pe(new Oi(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const y5 = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function fe(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), y5(n.material));
  });
}
function Fs(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function sp(e, t, n, i = new Hn()) {
  if ("axis" in e) {
    const r = new R(...e.origin);
    return i.makeRotationAxis(new R(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function x5(e, t) {
  const n = new Hn();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? Fs(t.track, i) : -1;
    t && r >= 0 ? sp(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function lo(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function b5(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(lo) ? "mm" : "°";
}
function w5(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && lo(a)) {
    const l = a[0], c = a[a.length - 1], u = new R(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), h = n.clone().project(r), m = new dt((d.x - h.x) * s / 2, (h.y - d.y) * o / 2);
    if (m.length() > 2) return m.setLength(Math.max(48, m.length()));
  }
  return new dt(Math.min(260, s * 0.45), 0);
}
function v5(e, t) {
  const n = xu(e, t.children.filter((i) => !Ke(i.name)));
  return n.path.length ? n : xu(e, t.children);
}
function xu(e, t) {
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
      lo(m) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((x) => x.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((x, b) => b.distanceTo(c) > x.distanceTo(c) ? b : x)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((m, p) => u.clone().applyMatrix4(sp(e, p, o))), h = d.reduce((m, p, g) => g ? m + p.distanceTo(d[g - 1]) : 0, 0);
    (!r || h > r.far) && (r = { path: d, far: h, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function k5(e, t, n, i) {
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
const M5 = (e) => "matrices" in e && e.matrices.every(lo);
function T5({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = F({ handle: null, tag: null }), o = F(null), a = F(!1), [l, c] = I(!1), u = () => {
    o.current = null, c(!1);
  }, d = (x) => (b) => {
    s.current[x] = b, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, h = M5(t), m = b5(t), p = t.positions[n] !== t.at, g = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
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
          const w = k5(i(), b.frame, x.clientX - v.left + b.dx, x.clientY - v.top + b.dy);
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
const Qa = 5e3, jo = 1e4, Wo = /* @__PURE__ */ new WeakMap();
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
function ap(e) {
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
function S5(e) {
  const t = e.length / 9;
  if (t > Qa) return null;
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
  let [d, h] = [1 / 0, -1 / 0];
  for (let M = 0; M < t * 3; M++) {
    const A = je(e, M);
    u.push([A.dot(l), A.dot(c)]), d = Math.min(d, A.dot(o)), h = Math.max(h, A.dot(o));
  }
  const m = ap(u);
  if (!m || m.off > 5e-3 + m.r * 5e-4) return null;
  const p = [...new Set(u.map(([M, A]) => Math.round(Math.atan2(A - m.y, M - m.x) * 18e3 / Math.PI) / 100))].sort((M, A) => M - A);
  if (p.length < 4) return null;
  const g = p.map((M, A) => (p[(A + 1) % p.length] - M + 360) % 360 || 360).sort((M, A) => A - M), x = g[0] < 60 && g[0] < g[1] * 1.8, b = je(e, 0).add(je(e, 1)).add(je(e, 2)).divideScalar(3), v = l.clone().multiplyScalar(m.x).addScaledVector(c, m.y), w = b.sub(v);
  return w.addScaledVector(o, -w.dot(o)), { axis: o, foot: v, radius: m.r, hollow: n[0].dot(w) < 0, lo: d, hi: h, turn: x ? 360 : 360 - g[0], step: x ? g[0] : g[1] };
}
function Yn(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Qa ? null : S5(Kn(e, t.faces[n]))), t.round.get(n);
}
const lp = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, Ye = (e) => [e.x, e.y, e.z], ut = (e) => `${Math.round(e.x * jo)},${Math.round(e.y * jo)},${Math.round(e.z * jo)}`;
function cp(e) {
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
function Is([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function A5(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const h of e) for (const m of h) n.set(ut(m), [...n.get(ut(m)) ?? [], h]);
  const i = (h, m) => {
    const p = (n.get(ut(h)) ?? []).filter((b) => b !== m);
    if (p.length !== 1) return null;
    const [g, x] = p[0];
    return ut(g) === ut(h) ? [g, x] : [x, g];
  }, r = ([h, m]) => m.clone().sub(h).normalize(), s = (h, m) => Math.acos(Math.max(-1, Math.min(1, r(h).dot(r(m))))) * 180 / Math.PI, o = ([h, m]) => h.distanceTo(m), a = ([h, m]) => [m, h], l = [t, a(t)].some((h) => {
    const m = i(h[1], t);
    return !!m && s(h, m) > 0.3 && s(h, m) < 25 && o(m) < o(h) * 3 && o(h) < o(m) * 3;
  }), c = (h) => {
    const m = [];
    let p = t, g = h;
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
const Rn = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...Ye(e[n]), ...Ye(t), ...Ye(t)]) : [0, 1, 2].flatMap(() => Ye(e[0]))), bu = (e) => e[0].distanceTo(e[e.length - 1]);
function Fi(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: Ye(n.clone().applyMatrix4(e.matrix)), normal: Ye(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (b) => Ye(b.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: Rn([n]) }), h = Jn(o);
  if (!h) return d();
  const m = h.of[t];
  if (m === void 0 || h.faces[m].length > Qa) return d();
  const p = Kn(o, h.faces[m]);
  if (r > 0) {
    let b = null;
    h.border.has(m) || h.border.set(m, cp(p));
    const v = h.border.get(m);
    for (const w of v) {
      const M = Is(w, n).distanceTo(n);
      M <= r && (!b || M < b.far) && (b = { line: w, far: M });
    }
    if (b) {
      const { points: w, curved: M } = A5(v, b.line), A = [w[0], w[w.length - 1]].find((Y) => Y.distanceTo(n) <= r), D = ut(w[0]) === ut(w[w.length - 1]);
      if (A && !D && bu(w) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(A) }, mesh: e, shape: Rn([A]) };
      if (!M) return { feature: { ...c, kind: "edge", length: bu(w) }, mesh: e, shape: Rn(w) };
      const [N, P, S] = [w[0], w[Math.floor(w.length / 3)], w[Math.floor(w.length * 2 / 3)]], T = P.clone().sub(N).cross(S.clone().sub(N)).normalize(), V = P.clone().sub(N).normalize(), W = new R().crossVectors(T, V), U = T.lengthSq() ? ap(w.map((Y) => [Y.dot(V), Y.dot(W)])) : null, ae = w.every((Y) => Math.abs(Y.clone().sub(N).dot(T)) < 0.01), $ = Math.max(...w.slice(1).map((Y, _) => Y.distanceTo(w[_]))), ee = w.slice(1).reduce((Y, _, H) => Y + _.distanceTo(w[H]), 0);
      if (U && ae && U.off < 5e-3 + U.r * 5e-4) {
        const Y = V.clone().multiplyScalar(U.x).addScaledVector(W, U.y).addScaledVector(T, N.dot(T)), _ = U.r - Math.sqrt(Math.max(0, U.r ** 2 - ($ / 2) ** 2));
        return {
          feature: { ...c, kind: D ? "rim" : "arc", across: U.r * 2, axis: Ye(T.transformDirection(e.matrix)), center: u(Y), slack: _ },
          mesh: e,
          shape: Rn(w)
        };
      }
      return { feature: { ...c, kind: "arc", length: ee, slack: $ / 8 }, mesh: e, shape: Rn(w) };
    }
  }
  const g = Yn(o, h, m);
  if (g) {
    const b = h.faces.flatMap((D, N) => {
      const P = Yn(o, h, N);
      return P && lp(g, P) && P.lo < g.hi - 0.01 && P.hi > g.lo + 0.01 ? [{ i: N, other: P }] : [];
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
      shape: b.length > 1 ? Kn(o, b.flatMap((D) => h.faces[D.i])) : p
    };
  }
  let x = !0;
  for (let b = 0; x && b < p.length / 3; b++) x = Math.abs(je(p, b).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: x ? "face" : "curved", slack: x ? 0 : 0.1 }, mesh: e, shape: p };
}
function C5({ feature: e, mesh: t }) {
  const n = new R(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: Rn([n]) };
}
function N5(e, t) {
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
  const r = e.at(i.far, new R()).applyMatrix4(i.mesh.matrix.clone().invert()), s = Fi(i.mesh, i.triangle, r, new R(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: Ye(e.direction.clone().negate()) } }, far: i.far } : null;
}
function P5(e, t) {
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
      const h = Kn(o.geometry, c.slice(0, 1)), m = je(h, 0).add(je(h, 1)).add(je(h, 2)).divideScalar(3), p = Fi(o, c[0], m, new R(0, 0, 1), 0);
      a.faces.forEach((x, b) => {
        const v = Yn(o.geometry, a, b);
        v && lp(d, v) && v.lo < d.hi - 0.01 && v.hi > d.lo + 0.01 && l.add(b);
      });
      const g = Math.max(p.feature.length, r) < Math.min(p.feature.length, r) * 1.5;
      p.feature.kind === n && g && s.push(p);
    });
  }
  return s.length ? s : [e];
}
const E5 = new R(), D5 = new R();
function L5(e, t, n, i) {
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
function wu(e, t, n) {
  const i = n.getNormal(new R());
  if (!i.lengthSq()) return null;
  const [r, s] = [E5.copy(e).sub(n.a).dot(i), D5.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function R5(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const u = l.distanceTo(c);
    u < (s?.far ?? n) && (s = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) o(...L5(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [wu(i[l], i[(l + 1) % 3], t), wu(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new R()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new R()), l);
  return s;
}
function vu(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => je(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new vd(r, s, o), lo: Ye(a), hi: Ye(l) };
  });
}
const ku = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function V5(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [vu(e.shape, e.mesh.matrix), vu(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: ku(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      ku(a, c) >= o.far ** 2 || (o = R5(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: Ye(o.from), to: Ye(o.to) };
}
function F5(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new R(...i.at).distanceTo(new R(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = o ? { mm: s, from: i.at, to: r.at } : V5(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new R(...i.axis);
    if (Math.abs(c.dot(new R(...r.axis))) > 0.9999) {
      const u = new R(...r.center).sub(new R(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const I5 = 20, O5 = 40, Mu = 1.8, B5 = 60, _o = (e) => [e.x, e.y, e.z];
function Tu(e, t, n, i) {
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
function z5(e, t, n, i, r, s) {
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
      const p = r.clone().add(s).multiplyScalar(0.5), g = Tu(t, n, i, p), x = Tu(l, h, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), p);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(x.normal)))) * 180 / Math.PI >= (g.sure && x.sure ? I5 : O5) && m[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function $5(e, t, n, i, r, s) {
  const o = Jn(t.geometry);
  if (!o) return null;
  const a = (p, g, x, b = !1) => ({
    found: x,
    spot: { id: `${t.uuid}:${x.shape.slice(0, 9).join()}`, kind: p, at: _o(g), normal: _o(r), shown: _o(g.clone().applyMatrix4(t.matrix)), tight: b }
  }), l = Fi(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let p = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [x, b] = [0, 3].map((M) => new R().fromArray(l.shape, g + M)), v = Is([x, b], i), w = v.distanceTo(i);
      (!p || w < p.far) && (p = { at: v, a: x, b, far: w });
    }
    if (p && z5(e, t, n, r, p.a, p.b)) return a("round", p.at, l);
  }
  const c = Fi(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = cp(Kn(t.geometry, u)), h = (p) => d.reduce((g, x) => Math.min(g, Is(x, p).distanceTo(p)), 1 / 0);
  if (h(i) >= Mu) return a("hole", i.clone(), c);
  const m = Math.ceil(u.length / B5);
  for (let p = 0; p < u.length; p += m) {
    const [g, x, b] = [0, 3, 6].map((v) => new R().fromArray(c.shape, p * 9 + v));
    if (h(g.add(x).add(b).divideScalar(3)) >= Mu) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function g6(e, t, n) {
  const i = new Xo().setFromQuaternion(new Ar().setFromUnitVectors(new R(0, 0, 1), new R(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const j5 = 2;
function W5(e, t) {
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
  if (_5(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let h = 0; h < a.length; h += 3) new R(a[h], a[h + 1], a[h + 2]).applyMatrix4(c).toArray(u, h);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function _5(e, t) {
  if (!e.length) return !0;
  const n = new R().crossVectors(t, Math.abs(t.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), i = new R().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new R(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * s + u.dot(i) * o;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < j5) return !0;
  }
  return !1;
}
function Su(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function U5(e, t, n) {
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
    const b = Su(g, x);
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
    const p = Su(m[0], m[1]);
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
class H5 extends Om {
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
const Au = 0.9, Cu = 2.4, G5 = 1.6, q5 = 1.5, Nu = 300, K5 = 1e3, Vn = [], Y5 = [0, 0, 0, 0, 0, 0], up = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let Ge = null, Za = -1 / 0, Pu = 0, dp = -1 / 0;
const Ja = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return Vn.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, el = () => performance.now() - dp < K5 || !!document.querySelector("dialog[open], [aria-modal='true']");
function Eu(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (dp = performance.now());
}
function y6({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Pu;
  Pu = t, e.some((s) => s) && (Za = performance.now());
  const r = Ja();
  if (!r || el()) {
    Ge = null;
    return;
  }
  Ge = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** q5 * n), steps: up, at: performance.now() } : null, Ge && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function x6(e, t = 1) {
  Za = performance.now();
  const n = Ja();
  if (!n || el()) return;
  const i = (s) => (Ge?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  Ge = { axes: Y5, steps: r, at: performance.now() }, n.wake();
}
function X5(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  Vn.length || window.addEventListener("keydown", Eu, !0), Vn.push(i);
  const s = (o) => {
    performance.now() - Za > Nu || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!Ge && !r) return !1;
      const o = performance.now();
      if (Ge && (o - Ge.at > Nu || el()) && (Ge = null), !Ge || !t.enabled || Ja() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , h], steps: m } = Ge;
      Ge = { ...Ge, steps: up };
      const p = t.domElement.clientHeight;
      return t.push(
        (l * Au * a + m.right) * p,
        (u * Au * a + m.sink) * p,
        -(h * Cu * a + m.twist),
        d * Cu * a + m.tip,
        Math.exp(c * G5 * a + m.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), Vn.splice(Vn.indexOf(i), 1), !Vn.length && (window.removeEventListener("keydown", Eu, !0), Ge = null);
    }
  };
}
const jt = 8;
function Q5(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (m) => Math.max(jt, Math.min(m, n.width - jt - t.width)), a = e.top - s - jt, l = n.height - e.bottom - s - jt, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, h = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(jt, n.height - e.top + s) } : { top: Math.max(jt, e.bottom + s) },
    maxWidth: n.width - 2 * jt,
    maxHeight: Math.max(0, Math.min(h, n.height - 2 * jt))
  };
}
function fp(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  qe(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [h, m] = [d.maxWidth, d.maxHeight].map((x) => parseFloat(x) || 1 / 0), p = Q5(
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
const Z5 = se.out;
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
  const [p, g] = I(!1), [x, b] = I(""), v = F(null), w = F(null), M = F(null), A = ot(), D = F(h);
  D.current = h, O(() => {
    D.current?.(p), p || b("");
  }, [p]);
  const N = x.trim().toLowerCase(), P = N ? t.filter((S) => typeof S.label == "string" && S.label.toLowerCase().includes(N)) : t;
  return fp(w, M, p, { align: n, above: i, gap: r }), qe(() => {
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
            const T = Du(w.current)[0];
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
    mp(
      /* @__PURE__ */ f(_e, { children: p ? /* @__PURE__ */ k(
        pp,
        {
          id: A,
          ref: w,
          onKeyDown: (S) => {
            const T = Du(w.current);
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
                  ref: J5,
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
function hp() {
  const [e, t] = I(null), [n, i] = I(), r = F(null), s = ot();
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
  }, a = mp(
    /* @__PURE__ */ f(_e, { children: e ? /* @__PURE__ */ f(
      pp,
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
function pp({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = lx();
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
      transition: { duration: Z.tick, ease: Z5 },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function J5(e) {
  e?.focus({ preventScroll: !0 });
}
const Du = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function mp(e) {
  return typeof document < "u" ? Td(e, document.body) : e;
}
const Oe = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, gp = Object.keys(Oe);
function Pn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = Oe[e].map((d, h) => d + a * n[h] + l * i[h]), u = gp.filter((d) => Oe[d].some((h, m) => h && h === c[m])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const ek = [
  Pn("Front", "rotateY(0deg)", Oe.Right, Oe.Top),
  Pn("Right", "rotateY(90deg)", Oe.Back, Oe.Top),
  Pn("Back", "rotateY(180deg)", Oe.Left, Oe.Top),
  Pn("Left", "rotateY(-90deg)", Oe.Front, Oe.Top),
  Pn("Top", "rotateX(90deg)", Oe.Right, Oe.Back),
  Pn("Bottom", "rotateX(-90deg)", Oe.Right, Oe.Front)
];
function tk(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function nk({ onSave: e, onClose: t }) {
  const [n, i] = I(""), [r, s] = I(!1), [o, a] = I(null);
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
            ref: ik,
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
const ik = (e) => e?.focus({ preventScroll: !0 });
function rk({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = I(""), [c, u] = I(!1), d = n.find((h) => h.name === i);
  return /* @__PURE__ */ k(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (h) => h.stopPropagation(),
      onPointerUp: (h) => h.stopPropagation(),
      onPointerMove: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ f("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ f("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: ek.map(({ name: h, rotation: m, cells: p }) => /* @__PURE__ */ f(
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
                ...gp.map((h, m) => ({ label: h, separated: m === 0 && (n.length > 0 || !!s), onSelect: () => t(Oe[h]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ f(nk, { onSave: s, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const ok = (e, t) => Math.min(e / 5, t / 110);
function sk(e, t, n) {
  const i = e.diameter / 2, r = ok(i, n);
  return [-1, 1].map((s) => {
    const o = new R().setComponent(e.axis, s), a = new pe(
      new vm(i - r / 2, i + r / 2, 96),
      new ze({
        toneMapped: !1,
        color: 1517367,
        side: bn,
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
const ak = 5088255, Bs = () => mn() ? 7189503 : 2847945, zs = 9226495, Lu = 1.5, tn = Math.PI / 180, lk = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function ck({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Oi(t / 2, 24, 16);
  if (e === "cylinder") return new km(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new dt(c, u));
    return new Mm(l, 40).rotateX(Math.PI / 2);
  }
  return new wd(t, n, i);
}
function yp(e) {
  let t = [new R()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new R(...i), o)));
  return t;
}
function $s(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new he(), r = new he(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new ze({ color: ak, opacity: n, ...s }), a = new Ht({ color: t ? zs : Bs(), linewidth: Lu, ...s }), l = new Ht({ color: t ? zs : Bs(), linewidth: Lu, ...s, opacity: 0.4 }), { motion: c } = e, u = new he();
  if (c?.kind === "hinge") {
    const d = new Ar().setFromAxisAngle(new R(...lk[c.axis]), c.angle * tn), h = new R(...c.at);
    u.quaternion.copy(d), u.position.copy(h).sub(h.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], m = new Hn().makeRotationFromEuler(new Xo(d.rotate[0] * tn, d.rotate[1] * tn, d.rotate[2] * tn, "XYZ")).multiply(new Hn().makeRotationFromEuler(new Xo(h[0] * tn, h[1] * tn, h[2] * tn))).setPosition(...d.at), p = ck(d).applyMatrix4(m), g = new pn().fromEdgesGeometry(new Ks(p, 25));
    for (const x of yp(d)) {
      const b = new pe(p, o), v = new ft(g, a);
      if (b.position.copy(x), v.position.copy(x), b.renderOrder = 3, v.renderOrder = 4, r.add(b, v), c?.moves.includes(d.label)) {
        const w = new ft(g, l);
        w.position.copy(x), w.renderOrder = 4, u.add(w);
      }
    }
  }
  return i.add(r, u), i;
}
function Ur(e) {
  return e.updateWorldMatrix(!0, !0), new rt().setFromObject(e.children[0]);
}
function uk(e) {
  e.traverse((t) => {
    t instanceof ft && t.material.color.getHex() !== zs && t.material.color.setHex(Bs());
  });
}
function dk(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => yp(o).map((a) => a.add(new R(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new R()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const fk = ["x", "y", "z"], hk = 0.25;
function xp(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new R());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function pk(e, t) {
  const n = [], i = new vd(), r = new R();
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
  return n.length ? new wn().setAttribute("position", new Dt(new Float32Array(n), 3)) : null;
}
function mk(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = xp(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new R()).toArray(),
      at: l.getCenter(new R()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: fk[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new he().add(
    $s({ shapes: i, motion: null }, !1, hk),
    $s({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = pk(t, l);
    if (!u) continue;
    const d = new pe(u, new ze({ color: 5088255, opacity: 0.45, side: bn, ...a })), h = new ft(
      new pn().fromEdgesGeometry(new Ks(u)),
      new Ht({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, h.renderOrder = 4;
    for (const m of [d, h]) m.position.setComponent(l.axis, c * l.travel);
    o.add(d, h);
  }
  return o;
}
const gk = 5813488;
function yk(e, t, n) {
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
  const d = [[0, u]], h = (g, x) => d[g][0] < d[x][0], m = (g, x) => [d[g], d[x]] = [d[x], d[g]];
  for (; d.length; ) {
    const [g, x] = d[0], b = d.pop();
    if (d.length) {
      d[0] = b;
      for (let v = 0; ; ) {
        const w = 2 * v + 1;
        if (w >= d.length) break;
        const M = w + 1 < d.length && h(w + 1, w) ? w + 1 : w;
        if (!h(M, v)) break;
        m(M, v), v = M;
      }
    }
    if (!(g > c[x])) {
      for (const [v, w] of a[x])
        if (!(g + w >= c[v])) {
          c[v] = g + w, d.push([c[v], v]);
          for (let M = d.length - 1; M && h(M, M - 1 >> 1); M = M - 1 >> 1) m(M, M - 1 >> 1);
        }
    }
  }
  const p = c.reduce((g, x) => Number.isFinite(x) ? Math.max(g, x) : g, 0) || 1;
  return Float32Array.from(s, (g) => Math.min(c[g] / p, 1));
}
function xk(e, { piece: t, from: n }) {
  const i = Wr(e, t), r = new rt();
  for (const o of Wr(e, n)) r.expandByObject(o);
  if (!i.length || r.isEmpty()) return null;
  const s = i.map((o) => {
    const a = o.geometry;
    if (!a.getAttribute("along")) {
      const u = o.worldToLocal(r.getCenter(new R()));
      a.setAttribute("along", new Dt(yk(a.getAttribute("position").array, a.index?.array ?? null, [u.x, u.y, u.z]), 1));
    }
    const l = o.material, c = l.userData.reach ??= { value: 0 };
    return l.userData.flows || (l.userData.flows = !0, l.onBeforeCompile = (u) => {
      u.uniforms.reach = c, u.uniforms.water = { value: new vt(gk) }, u.vertexShader = `attribute float along;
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
const Ru = 2.25;
class bk {
  constructor() {
    this.mask = new Tm(1, 1, { samples: 4 }), this.flat = new ze({ color: 16777215 }), this.pieces = new Qo(), this.screen = new Qo(), this.eye = new Sm(-1, 1, 1, -1, 0, 1), this.ink = new kd({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new dt() }, color: { value: new vt() } },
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
    }), this.screen.add(new pe(new Yr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new dt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(Ru * t.getPixelRatio() / s.x, Ru * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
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
const wk = 0.42, vk = 1.75, kk = new R(0.4, -0.9, 2.9).normalize();
class Mk {
  constructor(t) {
    this.scene = t, this.lamp = new Am(16777215, vk), this.ground = new pe(
      new Yr(1, 1),
      new Cm({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = wk, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = Nm, t.shadowMap.enabled = !0, t.shadowMap.type = Pm, t.shadowMap.autoUpdate = !1;
    const n = new Em(t), i = new Bm();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new R()), r = n.getSize(new R()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(kk, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(mn() ? 0 : 2046556), this.ground.material.opacity = mn() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let Hr = null;
function Tk() {
  const e = Hr;
  if (Hr = null, e && !e.getContext().isContextLost()) return e;
  e && bp(e);
  const t = document.createElement("canvas");
  t.addEventListener("webglcontextrestored", (i) => {
    n.getContext().isContextLost() && i.stopImmediatePropagation();
  });
  const n = new Dm({ canvas: t, antialias: !0, stencil: !0 });
  return n;
}
function Sk(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), Hr ? bp(e) : Hr = e;
}
function bp(e) {
  e.forceContextLoss(), e.dispose();
}
const Vu = { x: new R(1, 0, 0), y: new R(0, 1, 0), z: new R(0, 0, 1) }, Ak = 0.07, Ck = 0.32, Fu = 2e-3;
function Nk(e, t, n) {
  const i = new vt(e), r = rp(i), s = new pe(
    new Yr(1, 1),
    new kd({
      side: bn,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new vt(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: Lm,
      stencilFail: mo,
      stencilZFail: mo,
      stencilZPass: mo
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class Pk {
  constructor(t) {
    this.plane = t, this.group = new he(), this.on = !1, this.away = new Md(), this.caps = [], this.drawn = [], this.frame = new ft(new pn(), new Ht({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(Rs(o), [...n.get(Rs(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const d of u5(c, this.plane)) this.follow(d, c, r);
        this.follow(new pe(c.geometry, new ze({ color: o, opacity: Ak, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof ft);
        u && this.follow(new ft(u.geometry, new Ht({ color: u.material.color, linewidth: 1, opacity: Ck, ...i })), c, 3);
      }
      const l = Nk(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - Fu, Math.max(Fu, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(Vu[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: h } of this.drawn) h.visible = d.visible;
    const l = n.getSize(new R()).length(), c = n.getCenter(new R());
    for (const d of this.caps)
      d.scale.set(l, l, 1), d.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, d.position), d.lookAt(d.position.clone().sub(this.plane.normal));
    const u = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new pn().setPositions(u.flatMap((d, h) => [...d.toArray(), ...u[(h + 1) % 4].toArray()]));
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
    const l = s(a.p.clone().addScaledVector(Vu[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function Ek({ ref: e, section: t, onSection: n, spot: i }) {
  const r = F(null), s = () => {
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
const wp = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function Dk(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * wp(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function vp(e, t, n) {
  const i = new R(...e.at), r = new R(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / wp(n))), target: t.localToWorld(i) };
}
const kp = 1e6, Iu = 10, Lk = 42, Rk = 4e3, Vk = Math.PI / 12, Ou = 1.8, Fk = 2, Bu = 0.9, Ik = 320, ei = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function co(e, t) {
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
const zu = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, $u = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function Ok(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), s = n.unschedule ?? ((m) => cancelAnimationFrame(m)), o = t ? zu(t) : [], a = e ? zu(e) : [];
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
    d = !1, $u(o), n.onDone();
  };
  return u = r(h), () => {
    d && (d = !1, u && s(u), $u(o));
  };
}
const Bk = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), zk = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function nl(e, t, n) {
  if (!e.controls) return !1;
  const i = new R().fromArray(t.position), r = new R().fromArray(t.target);
  if (!tp(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new R()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), np(e.camera, n);
}
function Mp(e, t) {
  return !e.controls || !tp(e.camera.position, e.controls.target, t) ? !1 : np(e.camera, t);
}
function nn(e, t) {
  e.plate && (e.scene.remove(e.plate), fe(e.plate), e.plate = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? jk(e) : null, i = e.floorGrid && n === null ? t ?? Wk(e) : null;
  e.plateSize = i, n !== null && (e.plate = Bv(n, e.pitch), e.plate.position.z = e.part ? $k(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = Ov(i, e.pitch), e.keptClear && e.plate.add(zv(e.keptClear)), e.scene.add(e.plate));
}
function $k(e) {
  const t = new rt();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function jk(e) {
  const { min: t, max: n } = e.part ? new rt().setFromObject(e.part) : Ur(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function Wk(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new rt().setFromObject(e.part) : Ur(e.sketch)).getSize(new R()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Uo(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && op(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, ti(e), js(e);
}
function Ho(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? _r(e.part, e.previewing) : null;
  x5(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  ti(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = _r(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    sn(e, l), n.onSection?.(l);
  }
  e.render();
}
function Mr(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (fe(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = il(e, i);
  o.length && e.trail.add(m5(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], u = (i.marks ?? []).filter((d) => d.kind === l).sort((d, h) => Math.abs(d.at - c) - Math.abs(h.at - c))[0];
    u && e.trail.add(Xa(u.where, a === "catch" ? "warn" : "fail", s * 1.2, Ce));
  }
  e.render(!0);
}
function il(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, v5(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function Tp(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), il(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Gr = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function ju(e, t) {
  !e.controls || !e.part || (e.leaving = Gr(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Gr(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function Wu(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Gr(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? vp(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new R(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), qr(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const rl = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new he();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(p5(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function Sp(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (fe(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(rl(e, i));
      const n = t?.gap;
      n && e.ruler.add(g5([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Ce));
    }
    e.render(!0);
  }
}
function Ap(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (fe(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(rl(e, n));
    }
    e.render(!0);
  }
}
function on(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, fe(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(rl(e, t, !0))), e.render(!0));
}
function _u(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, Sp(e, null), Ap(e, null), on(e, null), Mr(e, void 0, !1);
}
const _k = 1.1;
function ki(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new R(), added: 0 };
}
function js(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, ki(e), e.explode) {
    const t = _r(e.part), n = t.getCenter(new R()).sub(e.box.getCenter(new R())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new Im()).radius / Math.sin(r) * _k, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function ol(e) {
  e.controls && (e.keptClear && e.plateSize ? Wv(e.camera, e.controls, e.plateSize) : Vi(e.camera, e.controls, e.box));
}
function Uu(e, t) {
  if (!e.part) return;
  ki(e), e.explode && op(e.part, 0), e.box = c5(e.part, !!e.keptClear), e.size = e.box.getSize(new R()).length(), e.quiet = !0, (e.framed ? Mp(e, e.box) : t && nl(e, t, e.box)) || ol(e), e.quiet = !1, e.framed = !0;
}
function Hu(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Vi(e.camera, e.controls, new rt(new R(-50, -50, 0), new R(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function Uk(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), ti(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Ur(e.sketch), i = n.getCenter(new R());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Ur(e.sketch), e.size = e.box.getSize(new R()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? Mp(e, e.box) : t ? nl(e, t, e.box) : !1;
  o || Vi(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && qr(e, r);
}
function Go(e, t, n) {
  e.sketch = t ? $s(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), Uk(e, n);
}
function fi(e, t) {
  e.change && (e.root.remove(e.change), fe(e.change)), e.change = t && e.part ? mk(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? xp(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), ti(e));
}
function Hk(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function Gk(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, Hk(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, ol(e), e.quiet = !1), e.render();
  };
  if (i || ei()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (Z.settle * 1e3));
    s(co(l, se.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const Gu = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function qr(e, t, n) {
  const i = e.controls;
  if (!i || ei()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = Gu(t.position, t.target), o = Gu(r.position, r.target), a = un.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (Z.arrive * 1e3)), d = co(u, se.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const h = s.turn + a * d, m = un.lerp(s.tilt, o.tilt, d), p = new R(Math.cos(h) * Math.cos(m), Math.sin(h) * Math.cos(m), Math.sin(m));
      e.camera.position.copy(i.target).addScaledVector(p, un.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function qo(e, t, n, i) {
  if (i || ei()) {
    if (!t) return;
    e.root.remove(t), fe(t);
    return;
  }
  const r = t ?? new he();
  e.fading = {
    group: r,
    cancel: Ok(t, n, {
      seconds: Z.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), fe(r), e.render();
      }
    })
  };
}
function sr(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), fe(t.group));
}
function qk(e) {
  const t = e.controls;
  if (!t || ei()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new R(0, 0, 1), s = performance.now(), o = Z.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Vk * co(l, se.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Ws(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), fe(e.purge), e.purge = null);
}
function Kk(e) {
  if (!e.plate || !e.plateSize || ei()) return !1;
  const [t, n] = e.plateSize, i = $v(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * co(a / Ou, se.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Ou - Fk;
    if (r.opacity = c <= 0 ? Bu : Bu * (1 - Math.min(1, c / Z.settle)), e.render(), c < Z.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    Ws(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function qu(e, t, n) {
  !t || n.current || (n.current = Kk(e));
}
function Yk(e, t, n, i) {
  return (e.localToWorld(new R().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function sn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(qi(e.part)));
    const n = _r(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: Yk(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(kp);
  e.render();
}
function Ko(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (fe(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...sk(r, e.plane, e.size));
    }
    e.render();
  }
}
function hi(e, t, n, i) {
  for (const o of e.marks.children) fe(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = d5(o.face, o.severity, e.plane, Ce);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = Fv, c.add(f5(o.face, e.plane, Ce))), e.marks.add(c), e.glows.push(c);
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
    const a = h5(o.line, o.at, s, e.plane, Ce);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function Ku(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Yu(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function ti(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) Ya(n.name) && (n.visible = t);
}
function Xu(e, t, n) {
  t5(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, ti(e);
}
function Xk(e) {
  const t = new rt();
  for (const n of e.children) {
    if (!n.isMesh || Ke(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const Qk = 10;
function Ii(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function Zk(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((V) => V !== o), l = t.min.toArray(), c = t.max.toArray(), u = (V) => {
    const W = e.localToWorld(new R(V[0], V[1], V[2])).project(i);
    return { x: (W.x + 1) / 2 * r, y: (1 - W.y) / 2 * s, z: W.z, world: e.localToWorld(new R(V[0], V[1], V[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const V of [l, c])
    for (const W of [l, c]) {
      const U = (_) => {
        const H = [0, 0, 0];
        return H[o] = _[o], H[a[0]] = V[a[0]], H[a[1]] = W[a[1]], H;
      }, ae = u(U(l)), $ = u(U(c)), ee = u(U(l.map((_, H) => (_ + c[H]) / 2)));
      if (ee.z > 1) continue;
      const Y = n === "z" ? ee.x : W === l ? -ee.world.distanceTo(i.position) : -1 / 0;
      (!h || Y > h.score) && (h = { a: ae, b: $, mid: ee, score: Y, ends: [U(l), U(c)] });
    }
  if (!h) return null;
  const m = c[o] - l[o];
  let p = h.b.x - h.a.x, g = h.b.y - h.a.y;
  const x = Math.hypot(p, g);
  if (!m || x < 1) return null;
  p /= x, g /= x, (p < -0.2 || Math.abs(p) <= 0.2 && g > 0) && (p = -p, g = -g);
  const b = h.ends[0].map((V, W) => (V + h.ends[1][W]) / 2), v = (V) => {
    const W = [...b];
    W[V] += Math.sign(b[V] - (l[V] + c[V]) / 2) * m * 0.1;
    const U = u(W);
    return { k: V, away: Math.hypot(U.x - h.mid.x, U.y - h.mid.y), right: U.x - h.mid.x };
  }, M = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(v).sort((V, W) => W.right - V.right)[0], A = Math.sign(b[M.k] - (l[M.k] + c[M.k]) / 2) * m * 0.1 * Jk / Math.max(M.away, 0.5), D = h.ends.map((V) => V.map((W, U) => U === M.k ? W + A : W)), N = [h.ends[0], D[0], D[1], h.ends[1]].map(u).map((V) => [V.x, V.y]);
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
const Jk = 40, ar = 14, Cp = 800;
function Qu(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new R();
  for (const p of Wr(e.part, t)) {
    const g = p.geometry.getAttribute("position");
    for (let x = 0; x < g.count; x += Math.ceil(g.count / Cp))
      p.localToWorld(a.fromBufferAttribute(g, x)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (p, g, x) => Math.max(g, Math.min(p, x)), u = l.left + l.width - n.offsetWidth, d = r + ar <= u ? r + ar : i - ar - n.offsetWidth >= l.left ? i - ar - n.offsetWidth : u, h = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const m = Ii(e.covers, c(d, l.left, u), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(m[0])}px, ${Math.round(m[1])}px)`;
}
function e3(e) {
  const t = new rt();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function t3(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = Ii(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const n3 = 4;
function i3(e, t, n, i) {
  const r = [], s = new R(), o = Math.ceil(t.reduce((d, h) => d + h.geometry.getAttribute("position").count, 0) / Cp);
  for (const d of t) {
    const h = d.geometry.getAttribute("position");
    for (let m = 0; m < h.count; m += o)
      d.localToWorld(s.fromBufferAttribute(h, m)).project(e.camera), r.push(new dt((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new Fm().setFromPoints(r).getCenter(new dt()), l = new dt(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + n3));
}
function r3(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? Tp(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, h = u[d];
    for (const T of [l.handle, l.tag]) T && (T.style.visibility = h ? "visible" : "hidden");
    if (!h) continue;
    const { left: m, top: p, width: g, height: x } = e.free, b = (T, V, W, U) => Ii(e.covers, Math.max(m, Math.min(T, m + g - W)), Math.max(p, Math.min(V, p + x - U)), W, U), v = l.handle.offsetWidth, w = l.handle.firstElementChild?.offsetWidth ?? v, M = i3(e, il(e, c).meshes, h, w);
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
const Zu = ({ scenery: e = !0, explode: t }) => e && !t;
function b6(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: h, explode: m, className: p } = e, g = Zu(e), [x, b] = I(!1), v = x || !!e.gridfinity, w = F(null), M = F(null), A = F(null), D = F(null), N = F(null), P = F(null), S = F(e);
  S.current = e;
  const T = F(!1), V = F([]), W = F([]), U = F(/* @__PURE__ */ new WeakSet()), ae = F([]), $ = F(null), ee = F(null), Y = F(null), _ = F([]), [H, ge] = I(null), Ne = F([]), $e = pt(() => dk(e.sketch), [e.sketch?.id]), Vt = F($e);
  Vt.current = $e;
  const ni = e.anchors ?? [], st = e.sizes ?? [];
  O(() => {
    for (const { current: y } of e.covers ?? [])
      !y || U.current.has(y) || !A.current?.watch || (U.current.add(y), A.current.watch(y));
  });
  const Ft = [...ni.map((y) => `${y.key}@${y.point.join(",")}`), ...st.map((y) => `${y.key}@${y.axis}`)].join("|");
  qe(() => {
    e.anchors?.length && A.current?.place();
  }, [e.anchors]), O(() => {
    A.current?.render();
  }, [Ft]), O(() => {
    const y = M.current;
    if (!y) return;
    const E = new Qo();
    E.background = new vt(Ri().stage);
    const L = new Rm(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const j = new he(), X = new he(), [B, Q, ne, oe] = [new he(), new he(), new he(), new he()];
    j.add(X, B, Q, ne, oe), E.add(j);
    const le = new Md(new R(0, 0, -1), kp), Le = new Pk(le);
    E.add(Le.group);
    const ye = new Mk(E), C = {
      renderer: null,
      scene: E,
      camera: L,
      controls: null,
      plane: le,
      studio: ye,
      cut: Le,
      shade: !0,
      root: j,
      rims: new he(),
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
      pitch: Iu,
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
      box: new rt(),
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
      C.renderer = Tk();
    } catch {
      y.setAttribute("data-nogl", "");
    }
    const Ue = C.renderer?.domElement ?? null;
    let Bt, zt;
    const ai = () => {
      ye.furnish(C.renderer), C.render();
    };
    if (C.renderer && Ue) {
      C.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), C.renderer.localClippingEnabled = !0, Ue.className = "block h-full w-full";
      const { renderer: ce } = C;
      ye.furnish(ce), Ue.addEventListener("webglcontextrestored", ai), y.appendChild(Ue), C.controls = new H5(L, Ue), Bt = U5(Ue, C.controls, () => {
        D.current = N.current = null;
      }), zt = X5(y, C.controls, { wake: () => C.render(!0), whole: Jp });
    }
    const Ae = () => {
      if (C.raf = 0, !C.renderer || !C.controls) return;
      const ce = zt.push(), ue = C.controls.update() || ce;
      ue || C.controls.stopMotion(), C.shade && (C.shade = !1, ye.cast(C.renderer, e3(C))), C.renderer.render(E, L);
      const Ve = S.current.piece;
      Ve && C.part && C.loaded === C.generation && (C.outline ??= new bk(), C.outline.draw(C.renderer, L, Wr(C.part, Ve.index), mn() ? 15593974 : 1185825)), w.current && tk(w.current, L), C.place(), ue && C.render(!0);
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
        const Fe = Ee.asShown ? C.part : ue, xe = Fe ? Fe.localToWorld(new R(...Ee.point)).project(L) : null;
        if (!xe || xe.z > 1 || !Ee.asShown && (C.explode || C.previewing) || C.loaded !== C.generation) {
          te.style.visibility = "hidden";
          continue;
        }
        const nt = (xe.x + 1) / 2 * C.lastW, it = C.free.left + C.free.width, De = nt > it - Ik;
        te.toggleAttribute("data-flip", De), te.style.visibility = "visible";
        const Ie = (1 - xe.y) / 2 * C.lastH;
        if (Ee.asShown && (Ve = [nt, Ie]), Ee.keepVisible) {
          const $t = nt - (De ? te.offsetWidth : 0), Qt = Math.max(C.free.left + 10, Math.min($t, it - te.offsetWidth - 10)), Sn = C.free.top + C.free.height, An = Ie + te.offsetHeight + 24 < Sn, Yi = $t === Qt ? 0 : An ? 20 : -te.offsetHeight - 10, Xi = Math.max(C.free.top + 12, Math.min(Ie + Yi, Sn - te.offsetHeight - 10));
          te.style.setProperty("--pin-x", `${$t - Qt}px`), te.style.setProperty("--pin-y", `${Ie - Xi}px`), te.style.transform = `translate(${Qt}px, ${Xi}px)`;
        } else
          te.style.transform = `translate(${nt}px, ${Ie}px)${De ? " translateX(-100%)" : ""}`;
      }
      for (const [He, Ee] of (S.current.sizes ?? []).entries()) {
        const te = W.current[He], Fe = ae.current[He];
        if (Fe && (Fe.style.visibility = "hidden"), !te) continue;
        const xe = !ue || !C.localBox || C.explode ? null : Zk(ue, C.changeBox ?? C.localBox, Ee.axis, L, C.lastW, C.lastH);
        if (!xe || xe.edge[0] < 0 || xe.edge[0] > C.lastW || xe.edge[1] < 0 || xe.edge[1] > C.lastH) {
          te.style.visibility = "hidden";
          continue;
        }
        te.style.visibility = "visible", te.dataset.dx = String(xe.dir[0]), te.dataset.dy = String(xe.dir[1]), te.dataset.pxMm = String(xe.pxPerMm);
        const [nt, it] = xe.out, De = te.offsetWidth / 2, Ie = te.offsetHeight / 2;
        if (Ee.line && Fe) {
          const [tm, Cn, Nn, nm] = xe.line, [im, rm, om] = Fe.querySelectorAll("line");
          for (const [Zt, ui, kl] of [[im, tm, Cn], [rm, Cn, Nn], [om, Nn, nm]])
            Zt.setAttribute("x1", String(ui[0])), Zt.setAttribute("y1", String(ui[1])), Zt.setAttribute("x2", String(kl[0])), Zt.setAttribute("y2", String(kl[1]));
          Fe.querySelectorAll("circle").forEach((Zt, ui) => {
            Zt.setAttribute("cx", String([Cn, Nn][ui][0])), Zt.setAttribute("cy", String([Cn, Nn][ui][1]));
          }), Fe.style.visibility = "visible";
          const { left: bl, top: wl, width: sm, height: am } = C.free, vl = Ii(C.covers, Math.max(bl + 4, Math.min((Cn[0] + Nn[0]) / 2 - De, bl + sm - 2 * De - 4)), Math.max(wl + 4, Math.min((Cn[1] + Nn[1]) / 2 - Ie, wl + am - 2 * Ie - 4)), 2 * De, 2 * Ie);
          te.style.transform = `translate(${vl[0]}px, ${vl[1]}px)`;
          continue;
        }
        const $t = Qk + Math.min(nt ? De / Math.abs(nt) : 1 / 0, it ? Ie / Math.abs(it) : 1 / 0), Qt = xe.edge[0] + nt * $t - De, Sn = xe.edge[1] + it * $t - Ie, { left: An, top: Yi, width: Xi, height: em } = C.free, xl = Ii(C.covers, Math.max(An + 4, Math.min(Qt, An + Xi - 2 * De - 4)), Math.max(Yi + 4, Math.min(Sn, Yi + em - 2 * Ie - 4)), 2 * De, 2 * Ie);
        te.style.transform = `translate(${xl[0]}px, ${xl[1]}px)`;
      }
      Qu(C, S.current.piece?.index, ee.current), t3(C, Y.current), r3(C, S.current.playback, _.current, Y.current, Ve);
      const Pe = [];
      for (const [He, Ee] of Vt.current.entries()) {
        const te = Ne.current[He];
        if (!te) continue;
        const Fe = C.sketch?.visible ? C.sketch.localToWorld(Ee.point.clone()).project(L) : null, [xe, nt] = [te.offsetWidth, te.offsetHeight], it = Fe ? (Fe.x + 1) / 2 * C.lastW - xe / 2 : 0, De = Fe ? (1 - Fe.y) / 2 * C.lastH - nt / 2 : 0, Ie = !!Fe && Fe.z <= 1 && Pe.every(([$t, Qt, Sn, An]) => it > Sn || it + xe < $t || De > An || De + nt < Qt);
        te.style.visibility = Ie ? "visible" : "hidden", Ie && (te.style.transform = `translate(${it}px, ${De}px)`, Pe.push([it - 4, De - 4, it + xe + 4, De + nt + 4]));
      }
    }, C.render = (ce) => {
      ce || (C.shade = !0), !(!C.renderer || C.raf) && (C.raf = requestAnimationFrame(Ae));
    };
    const li = (ce, ue) => {
      const Ve = Math.floor(ce), Pe = Math.floor(ue);
      !Ve || !Pe || Ve === C.lastW && Pe === C.lastH || (C.lastW = Ve, C.lastH = Pe, C.renderer?.setSize(Ve, Pe, !1), ci(!0));
    }, ci = (ce) => {
      const ue = S.current.free?.current?.getBoundingClientRect(), Ve = y.getBoundingClientRect(), Pe = ue?.width && ue.height ? { left: ue.left - Ve.left, top: ue.top - Ve.top, width: ue.width, height: ue.height } : { left: 0, top: 0, width: C.lastW, height: C.lastH }, He = (S.current.covers ?? []).flatMap(({ current: Ee }) => {
        const te = Ee?.getBoundingClientRect();
        return te?.width && te.height > Pe.height * (C.beside ? 0.28 : 0.34) ? [te.left - Ve.left - 16 - Pe.left] : [];
      });
      C.beside = He.length > 0, ue && (Pe.width = Math.max(Pe.width / 2, Math.min(Pe.width, ...He))), ue && (y.style.setProperty("--free-left", `${Pe.left}px`), y.style.setProperty("--free-bottom", `${C.lastH - Pe.top - Pe.height}px`)), Gk(C, Pe, !!S.current.camera || C.touched || !!C.nudgeRaf || !!C.before, ce || !C.free.width);
    }, Yt = new ResizeObserver((ce) => {
      const ue = ce[ce.length - 1].contentRect;
      li(ue.width, ue.height);
    });
    Yt.observe(y), li(y.clientWidth, y.clientHeight);
    const Re = S.current.free?.current, Xt = Re ? new ResizeObserver(() => {
      y.clientWidth === C.lastW && y.clientHeight === C.lastH && ci(!1);
    }) : null;
    Re && Xt?.observe(Re), C.watch = (ce) => Xt?.observe(ce);
    const hl = C.report = () => {
      C.camTimer = null, C.controls && S.current.onCamera?.({
        position: C.camera.position.toArray(),
        target: C.controls.target.toArray()
      });
    }, fo = () => {
      C.before && (C.before = null, S.current.onTurned?.());
    }, pl = () => {
      C.render(!0), !(C.quiet || !C.part && !C.sketch) && (C.touched = !0, ge(null), fo(), C.camTimer && clearTimeout(C.camTimer), C.camTimer = setTimeout(hl, 250));
    };
    C.controls?.addEventListener("change", pl);
    function Jp(ce) {
      if (!C.controls || !(C.part || C.sketch)) return;
      const ue = Gr(C), Ve = ue.position.clone().sub(ue.target);
      C.controls.stopMotion(), C.quiet = !0, ki(C), ce && !C.keptClear ? Vi(C.camera, C.controls, C.box, Ve) : ol(C), js(C), C.quiet = !1, C.touched = !0, ge(null), fo(), qr(C, ue, C.report);
    }
    const ml = () => {
      C.hand = !0, C.nudgeRaf && (cancelAnimationFrame(C.nudgeRaf), C.nudgeRaf = 0, C.quiet = !1, fo());
    }, gl = () => {
      C.hand = !!C.controls?.hasPointer() || !!zt?.holds();
    };
    C.controls?.addEventListener("start", ml), C.controls?.addEventListener("end", gl);
    const yl = new MutationObserver(() => {
      E.background = new vt(Ri().stage), C.plate && nn(C, C.plateSize), C.sketch && uk(C.sketch), Mr(C, C.previewing || S.current.trail ? S.current.playback : void 0, S.current.trail), ye.tint(), C.render();
    });
    return yl.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      yl.disconnect(), Yt.disconnect(), Xt?.disconnect(), C.freeRaf && cancelAnimationFrame(C.freeRaf), C.outline?.dispose(), C.raf && cancelAnimationFrame(C.raf), C.nudgeRaf && cancelAnimationFrame(C.nudgeRaf), C.camTimer && (clearTimeout(C.camTimer), hl()), C.generation++, C.targetGeneration++;
      for (const ce of [C.rims, C.ruler, C.picks, C.hover, C.trail]) fe(ce);
      C.controls?.removeEventListener("change", pl), C.controls?.removeEventListener("start", ml), C.controls?.removeEventListener("end", gl), Bt?.(), zt?.leave(), C.controls?.dispose(), Le.dispose(), ye.dispose(), Ws(C);
      for (const ce of X.children) fe(ce);
      sr(C), C.part && fe(C.part), C.sketch && fe(C.sketch), C.change && fe(C.change), C.ghost && (C.ghost.geometry.dispose(), C.ghost.material.dispose()), C.plate && fe(C.plate), Ue?.removeEventListener("webglcontextrestored", ai), C.renderer && Sk(C.renderer), delete y.__nurbViewer, A.current = null;
    };
  }, []), O(() => {
    const y = A.current;
    if (!y || !y.controls) return;
    const E = ++y.generation;
    sr(y);
    const L = () => {
      y.part && (y.root.remove(y.part), y.ghost && y.part.remove(y.ghost), fe(y.part), y.part = null, y.localBox = null);
    };
    if (!t && !e.comparison) {
      _u(y), L(), fi(y, null), Ot(y, null), y.pieces = 0, S.current.onPieces?.([]), nn(y, S.current.bed), Hu(y), y.cut.detach(), hi(y, [], null, null), sn(y, S.current.section);
      return;
    }
    const j = new Ml();
    (e.comparison ? j.parseAsync(Uint8Array.from(atob(e.comparison.glb), (B) => B.charCodeAt(0)).buffer, "") : j.loadAsync(t)).then((B) => {
      if (E !== y.generation) {
        fe(B.scene);
        return;
      }
      const Q = Qv(B.scene, y.plane, Ce);
      if (y.loaded = E, y.loadedUrl = t ?? void 0, !Q.children.length) {
        L(), fe(Q), y.cut.detach(), hi(y, [], null, null), sn(y, S.current.section);
        return;
      }
      _u(y);
      const ne = y.part;
      ne && y.ghost && ne.remove(y.ghost), y.ghost && Q.add(y.ghost), Yu(Q, Zu(S.current)), S.current.comparison && Ku(Q, S.current.comparison.layer), y.hardware = S.current.hardware ?? !0, S.current.seeThrough && pu(Q, !0), y.root.add(Q, y.rims), y.part = Q, y.localBox = Xk(Q), fi(y, null), Ot(y, null);
      const oe = e5(Q);
      y.pieces = oe.length, Xu(y, Q, S.current.hiddenPieces ?? []), Uu(y, S.current.camera), Uo(y, S.current.explode ?? 0, S.current.up), y.posed = "", Ho(y, S.current.playback, { ...S.current, section: null }), Mr(y, S.current.playback, S.current.trail), S.current.onPieces?.(oe), nn(y, S.current.bed), qu(y, S.current.purge, T), P.current = S.current.camera ?? null, fi(y, S.current.change), y.cut.detach(), sn(y, S.current.section), Ko(y, S.current), hi(y, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges);
      const le = y.sketch;
      Go(y, S.current.sketch, null);
      const Le = ne && le ? new he().add(ne, le) : ne ?? le;
      Le && (y.root.add(Le), qo(y, Le, Q, !!S.current.instantSwap)), S.current.follow && (ju(y, !0), Wu(y, S.current.follow, S.current.onTurned)), y.render();
    }).catch((B) => {
      if (E !== y.generation) return;
      fi(y, S.current.change), S.current.comparison?.failed();
      const Q = y.sketch;
      Go(y, S.current.sketch, null), qo(y, Q, y.sketch, !0), y.render(), console.warn(`ViewerIsland: could not load ${t}`, B);
    });
  }, [t, e.comparison?.glb]), O(() => {
    const y = A.current;
    !y || !e.comparison || (Ku(y.part, e.comparison.layer), y.render());
  }, [e.comparison?.layer]), O(() => {
    const y = A.current;
    if (!y) return;
    const { sketch: E } = S.current;
    if (t && y.loaded !== y.generation || !E && !y.sketch) return;
    sr(y);
    const L = y.sketch;
    Go(y, E, S.current.camera), y.part || nn(y, S.current.bed), qo(y, L, y.sketch, !1), y.render();
  }, [e.sketch?.id]);
  const kn = JSON.stringify(e.change ?? null);
  O(() => {
    const y = A.current;
    !y || t && y.loaded !== y.generation || !e.change && !y.change || (fi(y, e.change), y.render());
  }, [kn]);
  const It = (i ?? [0, 0, 0]).join(",");
  O(() => {
    const y = A.current;
    if (!y || !y.controls) return;
    const E = ++y.targetGeneration;
    if (y.ghost && (y.ghost.parent?.remove(y.ghost), y.ghost.geometry.dispose(), y.ghost.material.dispose(), y.ghost = null), !n) {
      y.render();
      return;
    }
    new Ml().loadAsync(n).then((L) => {
      if (E !== y.targetGeneration) {
        fe(L.scene);
        return;
      }
      const j = zk(L.scene);
      if (!j) return;
      j.attributes.normal || j.computeVertexNormals();
      const X = new pe(
        j,
        new bd({
          color: Ce.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: bn,
          clippingPlanes: [y.plane]
        })
      );
      X.name = "target";
      const B = It.split(",").map(Number);
      X.position.set(B[0], B[1], B[2]), y.ghost = X, y.part?.add(X), y.render();
    }).catch(() => {
    });
  }, [n, It]), qe(() => {
    const y = A.current;
    y && Ko(y, S.current);
  }, [t, e.holes, e.activeSize]), qe(() => {
    D.current = N.current = null, M.current && (M.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Mn = e.follow?.id;
  qe(() => {
    const y = A.current;
    y && ju(y, !!Mn);
  }, [Mn]);
  const Tn = F(e.posedBy);
  qe(() => {
    const y = A.current;
    if (!y) return;
    const E = y.loadedUrl === t ? e.playback : void 0, L = Tn.current !== e.posedBy;
    L && !Tn.current && (y.recut = y.cut.keep()), L && !e.posedBy && (y.recut?.(), y.recut = null), Tn.current = e.posedBy, Ho(y, E, L ? { ...S.current, section: null } : S.current), Mr(y, E, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), qe(() => {
    const y = A.current;
    y && Sp(y, e.measurement);
  }, [e.measurement]), qe(() => {
    const y = A.current;
    y && Ap(y, e.selected);
  }, [e.selected]), O(() => {
    const y = A.current;
    y && !e.measuring && on(y, null);
  }, [e.measuring]), O(() => {
    const y = A.current;
    !y || y.loaded !== y.generation || hi(y, r ?? [], s, o);
  }, [r, s, o]), O(() => {
    const y = A.current;
    y && (Yu(y.part, g), y.render());
  }, [g]), O(() => A.current?.render(!0), [e.motionHandles]), O(() => {
    const y = A.current;
    y && (y.hardware = e.hardware ?? !0, ti(y), y.render());
  }, [e.hardware]), O(() => {
    const y = A.current;
    y && (y.floorGrid = e.floorGrid ?? !0, y.openFloor = !!e.openFloor, y.keptClear = e.keptClear, y.floorGrid || Ws(y), nn(y, a), Hu(y), y.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear)]);
  const ii = !!e.seeThrough;
  O(() => {
    const y = A.current;
    y?.part && (sr(y), pu(y.part, ii), y.render());
  }, [ii]);
  const at = F(d);
  O(() => {
    const y = A.current, E = at.current;
    at.current = d, !(!y || d === void 0 || d === E || y.before) && qk(y);
  }, [d]), O(() => {
    const y = A.current;
    y && qu(y, h, T);
  }, [h, a?.[0], a?.[1]]), O(() => {
    let y = null;
    const E = () => {
      b(!0), y && clearTimeout(y), y = setTimeout(() => b(!1), Rk);
    };
    return window.addEventListener("nurb:gridfinity", E), () => {
      window.removeEventListener("nurb:gridfinity", E), y && clearTimeout(y);
    };
  }, []), O(() => {
    const y = A.current;
    y && (y.pitch = v ? Lk : Iu, nn(y, S.current.bed), y.render());
  }, [v]);
  const ri = (l ?? [0, 0, 1]).join(",");
  O(() => {
    const y = A.current;
    if (!y) return;
    const E = new R(...ri.split(",").map(Number)).normalize();
    y.root.quaternion.setFromUnitVectors(E, new R(0, 0, 1)), y.root.updateMatrixWorld(!0), y.part && (Uu(y, S.current.camera), Uo(y, y.explode, S.current.up), nn(y, S.current.bed), sn(y, S.current.section), Ko(y, S.current), hi(y, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges)), y.render();
  }, [ri]), O(() => {
    const y = A.current;
    if (y) {
      y.measured.length && y.explode !== (m ?? 0) && S.current.onMeasure?.(null), Uo(y, m ?? 0, S.current.up), !m && y.loadedUrl === t && Ho(y, S.current.playback, { ...S.current, section: null });
      for (const E of y.picks.children) E.matrixWorldNeedsUpdate = !0;
    }
  }, [m]), O(() => {
    const y = A.current;
    y && sn(y, c);
  }, [c]);
  const gt = e.flow ?? null;
  O(() => {
    const y = A.current, E = gt && y?.part ? xk(y.part, gt) : null;
    if (!y || !E || !gt) return;
    let L = 0;
    const j = performance.now(), X = ei(), B = () => {
      E(X ? 1.01 : Math.min((performance.now() - j) / (gt.seconds * 1e3), 1) * 1.01), y.render(), !X && performance.now() - j < gt.seconds * 1e3 && (L = requestAnimationFrame(B));
    };
    B();
    const Q = setTimeout(() => {
      E(0), y.render();
    }, gt.seconds * 1e3 + 600);
    return () => {
      cancelAnimationFrame(L), clearTimeout(Q), E(0), A.current === y && y.render();
    };
  }, [gt?.key]);
  const uo = (e.hiddenPieces ?? []).join(",");
  O(() => {
    const y = A.current;
    y?.part && (Xu(y, y.part, S.current.hiddenPieces ?? []), sn(y, S.current.section));
  }, [uo]), O(() => {
    const y = A.current;
    y && Wu(y, S.current.follow, S.current.onTurned);
  }, [Mn]), qe(() => {
    const y = A.current;
    y && (Qu(y, e.piece?.index, ee.current), y.render());
  }, [e.piece]);
  const oi = !!e.onPick || !!e.measuring;
  O(() => {
    const y = A.current;
    y && oi && Ot(y, null);
  }, [oi]), O(() => {
    const y = A.current;
    if (!y || !(y.part || y.sketch) || !u || Bk(u, P.current) || (P.current = u, y.before)) return;
    y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !0;
    const E = nl(y, u, y.box);
    y.quiet = !1, E && y.render();
  }, [u]);
  function Kt(y) {
    const E = A.current;
    if (!(!E?.controls || !(E.part || E.sketch))) {
      if (E.nudgeRaf && cancelAnimationFrame(E.nudgeRaf), E.nudgeRaf = 0, E.quiet = !1, E.controls.stopMotion(), ki(E), y === "home")
        Vi(E.camera, E.controls, E.box);
      else {
        const L = E.camera.position.distanceTo(E.controls.target);
        E.box.getCenter(E.controls.target), E.camera.position.fromArray(y), y[0] === 0 && y[1] === 0 && (E.camera.position.y = -1e-6), E.camera.position.setLength(L).add(E.controls.target), E.controls.update();
      }
      js(E);
    }
  }
  function Qp(y) {
    const E = A.current;
    if (!E?.controls || !E.part) return;
    const L = { position: E.camera.position.clone(), target: E.controls.target.clone() };
    E.controls.stopMotion(), ki(E);
    const { position: j, target: X } = vp(y, E.part, E.camera);
    E.quiet = !0, E.camera.position.copy(j), E.controls.target.copy(X), E.controls.update(), E.quiet = !1, E.touched = !0, E.before && (E.before = null, S.current.onTurned?.()), qr(E, L, () => {
      ge(y.name), E.report();
    }), E.render(!0);
  }
  function cl() {
    const y = A.current;
    y?.before && (y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !1, y.before = null, S.current.onTurned?.());
  }
  const si = (y, E) => {
    const L = M.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const j = new Vm();
    return j.setFromCamera(
      new dt((y.clientX - L.left) / L.width * 2 - 1, -((y.clientY - L.top) / L.height) * 2 + 1),
      E.camera
    ), j;
  };
  function Ki(y, E, L, j = !1, X = L) {
    const B = (y.part?.children ?? []).filter((C) => C.isMesh && C.visible), Q = (C) => !y.cut.on || y.plane.distanceToPoint(C.point) >= 0, ne = E.intersectObjects(B.filter((C) => !Ke(C.name)), !1).find(Q), oe = X ? E.intersectObjects(B.filter((C) => C.name === "context"), !1).find(Q) : void 0, le = oe && (!ne || oe.distance < ne.distance) ? oe : ne, Le = (C) => 2 * Math.tan(un.degToRad(y.camera.fov / 2)) * C / (y.free.height || y.lastH || 1);
    if (y.part && !y.cut.on) {
      const C = N5(E.ray.clone().applyMatrix4(y.part.matrixWorld.clone().invert()), B.filter((Bt) => !Ke(Bt.name)));
      if (C && (!le || le.distance > C.far && C.found.feature.across < Le(C.far) * 40)) return C.found;
    }
    if (!le?.face || le.faceIndex == null) return null;
    const ye = Le(y.camera.position.distanceTo(le.point));
    return Fi(le.object, le.faceIndex, le.object.worldToLocal(le.point.clone()), le.face.normal, L ? ye * (j ? 14 : 7) : 0, le === ne ? "part" : "object");
  }
  function ul(y, E, L) {
    const j = L ?? Ki(y, E, !1, !1, !0);
    if (!j) return null;
    const X = j.feature.on === "object" || ["spot", "curved"].includes(j.feature.kind), B = X ? C5(j) : j, Q = X ? [B] : P5(B, y.part.children.filter((oe) => oe.isMesh && !Ke(oe.name))), ne = `${B.mesh.uuid}:${B.shape.slice(0, 9).join()}`;
    return y.chosen = { id: ne, found: Q }, { ...B.feature, id: ne, count: Q.length };
  }
  function Zp(y, E, L) {
    if (Ki(y, E, !1)?.feature.kind === "hole") return null;
    const j = (y.part?.children ?? []).filter((ne) => ne.isMesh && ne.visible && !Ke(ne.name)), X = (y.part?.children ?? []).filter((ne) => ne.isMesh && ne.visible && ne.name === "context"), B = E.intersectObjects([...j, ...X], !1).find((ne) => !y.cut.on || y.plane.distanceToPoint(ne.point) >= 0);
    if (!B?.face || B.faceIndex == null || B.object.name === "context") return null;
    const Q = 2 * Math.tan(un.degToRad(y.camera.fov / 2)) * y.camera.position.distanceTo(B.point) / (y.free.height || y.lastH || 1);
    return $5(j, B.object, B.faceIndex, B.object.worldToLocal(B.point.clone()), B.face.normal, Q * (L ? 14 : 7));
  }
  function dl(y, E) {
    const L = (y.part?.children ?? []).filter((B) => B.isMesh && B.visible && !Ke(B.name)), j = E.intersectObjects(L, !1)[0];
    if (!j?.face) return;
    const X = j.object.userData.piece?.index;
    return W5(L.filter((B) => B.userData.piece?.index === X), {
      mesh: j.object,
      point: j.object.worldToLocal(j.point.clone()),
      normal: j.face.normal
    });
  }
  function fl(y, E) {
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
      X.textContent = Ze(E) + j;
      const Q = Math.min(L.clientX - B.left + 14, B.width - X.offsetWidth - 8), ne = Math.min(L.clientY - B.top + 14, B.height - X.offsetHeight - 8);
      X.style.transform = `translate(${Q}px, ${ne}px)`, X.style.visibility = "visible";
    } else X && (X.style.visibility = "hidden");
    M.current && (M.current.style.cursor = E ? "pointer" : ""), !(E === y.lit || !y.part) && (y.lit = E, l5(y.part, E), y.render(!0));
  };
  return /* @__PURE__ */ k(
    "div",
    {
      ref: M,
      className: q("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", p),
      onPointerDown: (y) => {
        const E = A.current, L = S.current.playback;
        if (D.current = null, N.current = y.isPrimary === !1 || E?.controls?.enabled === !1 ? null : [y.clientX, y.clientY], !N.current || !L || !E?.part || y.target !== E.renderer?.domElement || y.button !== 0 || y.shiftKey || y.ctrlKey || y.metaKey) return;
        const j = fl(E, si(y, E));
        if (!j) return;
        E.controls?.stopMotion();
        const X = L.tracks[j.index], { width: B, height: Q } = y.currentTarget.getBoundingClientRect();
        D.current = {
          id: y.pointerId,
          origin: new dt(y.clientX, y.clientY),
          index: j.index,
          active: !1,
          start: X === L.track ? L.frame : X.positions.indexOf(X.at),
          path: w5(X, j.piece.index, j.point, E.part, E.camera, B, Q)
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
          const le = B.tracks[L.index], Le = le.positions.length - 1, ye = Math.round(oe.dot(L.path) / L.path.lengthSq() * Le);
          cl(), B.seek(le, Math.max(0, Math.min(Le, L.start + ye)), !0);
          return;
        }
        if (S.current.onSide) {
          if (!E?.part || y.buttons || y.target !== E.renderer?.domElement) return;
          const oe = si(y, E);
          return on(E, oe && dl(E, oe) || null);
        }
        if (S.current.measuring) {
          if (!E?.part || y.buttons || y.target !== E.renderer?.domElement) return;
          const oe = si(y, E);
          return on(E, oe && Ki(E, oe, !0));
        }
        if (!E?.part || !E.pieces || !j && !B || X || y.buttons) return;
        const Q = si(y, E), ne = fl(E, Q);
        ne ? (Ot(E, ne.piece.part || null, y, " · Drag to move"), y.currentTarget.style.cursor = "grab") : Ot(E, Q && j && gu(E.part, Q, E.plane, E.cut.on)?.part || null, y);
      },
      onPointerLeave: () => {
        const y = A.current;
        y && (Ot(y, null), on(y, null));
      },
      onPointerUp: (y) => {
        D.current && (y.currentTarget.style.cursor = ""), D.current = null;
        const E = N.current;
        N.current = null;
        const L = A.current, { onHighlight: j, onPick: X, onPiece: B, measuring: Q, onMeasure: ne, onSelect: oe, onSide: le, onHand: Le } = S.current;
        if (!E || !L || !j && !X && !B && !Q && !oe && !le || Math.hypot(y.clientX - E[0], y.clientY - E[1]) > 5) return;
        const ye = si(y, L);
        if (!ye) return;
        if (le) {
          if (y.button !== 0 || L.loaded !== L.generation) return;
          const Ae = dl(L, ye);
          return Ae === void 0 ? void 0 : (on(L, null), le(Ae && { normal: Ae.feature.normal, piece: Ae.feature.piece }));
        }
        if (Q) {
          if (y.button !== 0 || L.loaded !== L.generation) return;
          const Ae = Ki(L, ye, !0, y.pointerType === "touch");
          if (!Ae) return;
          L.measured = L.measured.length === 1 ? [L.measured[0], Ae] : [Ae], on(L, null), ne?.(F5(L.measured[0], L.measured[1], L.explode > 0 || L.previewing));
          return;
        }
        if (X) {
          if (y.button !== 0 || L.loaded !== L.generation) return;
          const Ae = (L.part?.children ?? []).filter((Re) => Re.isMesh && Re.visible), li = (Re) => !L.cut.on || L.plane.distanceToPoint(Re.point) >= 0, ci = ye.intersectObjects(Ae.filter((Re) => !Ke(Re.name)), !1).find(li), Yt = ci ?? ye.intersectObjects(Ae.filter((Re) => Re.name === "context"), !1).find(li);
          if (Yt?.face) {
            const Re = Yt.object.worldToLocal(Yt.point.clone()), Xt = Yt.face.normal;
            X({ point: [Re.x, Re.y, Re.z], normal: [Xt.x, Xt.y, Xt.z], on: ci ? "part" : "object" });
          }
          return;
        }
        const C = L.marks.visible ? ye.intersectObjects(L.glows, !1).find((Ae) => !L.cut.on || L.plane.distanceToPoint(Ae.point) >= 0) : void 0, Ue = y.shiftKey;
        if (C && !Ue) {
          j?.(C.object.userData.finding);
          return;
        }
        const Bt = B && L.part ? gu(L.part, ye, L.plane, L.cut.on) : null, zt = Le && y.button === 0 && L.loaded === L.generation ? Zp(L, ye, y.pointerType === "touch") : null;
        Le?.(!Ue && zt?.spot || null, Bt);
        const ai = zt?.spot.kind === "round" ? zt.found : void 0;
        if (Bt && B && !Ue) {
          Ot(L, null), B(Bt, L.loaded === L.generation ? ul(L, ye, ai) : null);
          return;
        }
        if (B?.(null), oe && y.button === 0 && L.loaded === L.generation) {
          const Ae = ul(L, ye, ai);
          (Ae || !Ue) && oe(Ae, Ue);
        }
        j?.(null);
      },
      children: [
        ni.map((y, E) => /* @__PURE__ */ f(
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
        st.some((y) => y.line) ? /* @__PURE__ */ f("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: st.map((y, E) => /* @__PURE__ */ k("g", { ref: (L) => {
          ae.current[E] = L;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ f("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ f("line", {}),
          /* @__PURE__ */ f("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ f("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ f("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, y.key)) }) : null,
        st.map((y, E) => /* @__PURE__ */ f(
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
        $e.map(({ text: y }, E) => /* @__PURE__ */ f(
          "div",
          {
            ref: (L) => {
              Ne.current[E] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: y
          },
          y
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((y, E) => /* @__PURE__ */ f(
          T5,
          {
            ref: (L) => {
              _.current[E] = L;
            },
            track: y,
            frame: y === e.playback.track ? e.playback.frame : y.positions.indexOf(y.at),
            path: () => A.current ? Tp(A.current, y) : [],
            onSeek: (L) => {
              cl(), S.current.playback?.seek(y, L, !0);
            }
          },
          E
        )),
        c && e.onSection ? /* @__PURE__ */ f(
          Ek,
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
              v && e.floorGrid !== !1 && /* @__PURE__ */ f("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ k("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ f("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ f(
                rk,
                {
                  cube: w,
                  snap: Kt,
                  views: e.views,
                  at: H,
                  onView: Qp,
                  onSave: e.onSaveView && t ? async (y) => {
                    const E = A.current;
                    !E?.controls || !E.part || (await e.onSaveView?.(Dk(y, E.part, E.camera, E.controls.target)), ge(y));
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
const o3 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function s3(e, t) {
  return `${Mh(e, t)} ${t ?? "mm"}`;
}
function a3(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function w6({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ f("div", { className: "chrome border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ k("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ f(Ju, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ f(Ju, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ f("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ k("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${o3[e.joint]}` : null
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ f(we, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ k("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        a3(e.meshes)
      ] })
    ) : null
  ] });
}
function Ju({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ k("span", { className: q("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ f("span", { className: "mono-value font-normal", children: s3(t, n) })
  ] });
}
const Np = qs(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = F(null);
  return xd(l, () => c.current), fp(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Td(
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
}), Pp = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], Ep = "nurb.exportFormat";
function l3() {
  try {
    const e = localStorage.getItem(Ep);
    if (Pp.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function v6({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = I(l3), [c, u] = I(!1), [d, h] = I(null), [m, p] = I(null), g = F(null), x = F(null), b = F(null), v = F(null), w = F(0);
  xd(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => b.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const M = F({ partId: t, revision: r, runId: s });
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
      const W = T.key === "ArrowDown" ? 1 : -1, U = V.indexOf(document.activeElement), ae = U === -1 ? W === 1 ? 0 : V.length - 1 : (U + W + V.length) % V.length;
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
  }, D = (P) => A(P, () => n(P)), N = (P) => {
    l(P);
    try {
      localStorage.setItem(Ep, P);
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
      Np,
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
                Pp.map((P) => {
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
                      D("gif");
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
function k6({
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
  const c = F(null);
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
    Np,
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
function Dp({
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
const ed = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", En = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", lr = "text-caption text-muted";
function M6({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const [a, l] = I("catalog"), [c, u] = I(""), [d, h] = I(null), [m, p] = I(""), [g, x] = I("256"), [b, v] = I("256"), [w, M] = I("256"), [A, D] = I(""), [N, P] = I(""), [S, T] = I(null);
  O(() => {
    const $ = (ee) => {
      ee.key === "Escape" && o();
    };
    return window.addEventListener("keydown", $), () => window.removeEventListener("keydown", $);
  }, [o]);
  const V = pt(() => {
    const $ = c.trim().toLowerCase(), ee = $ ? e.filter(
      (H) => H.label.toLowerCase().includes($) || H.brand.toLowerCase().includes($) || ed(H.bed).toLowerCase().includes($)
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
  return /* @__PURE__ */ f(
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
            /* @__PURE__ */ f(
              Dp,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ f(ao, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ k("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ k("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ f("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                s ? /* @__PURE__ */ f(
                  Ds,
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
                /* @__PURE__ */ f("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ f(J, { name: "search" }) }),
                /* @__PURE__ */ f(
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
              /* @__PURE__ */ f("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: V.length === 0 ? /* @__PURE__ */ k("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ f("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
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
                /* @__PURE__ */ f("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: $.brand }),
                $.rows.map((ee) => {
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
                        /* @__PURE__ */ f("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: ed(ee.bed) })
                      ]
                    },
                    ee.name
                  );
                })
              ] }, $.brand)) }),
              ae ? /* @__PURE__ */ f("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ae }) : null,
              /* @__PURE__ */ k("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                s ? /* @__PURE__ */ k("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ f(
                    "button",
                    {
                      type: "button",
                      onClick: () => W(c),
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
                onSubmit: ($) => {
                  $.preventDefault(), U();
                },
                children: [
                  /* @__PURE__ */ k("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ f("span", { className: lr, children: "Printer name" }),
                      /* @__PURE__ */ f(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: En,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: m,
                          onChange: ($) => p($.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ k("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ f("span", { className: lr, children: "Build volume (mm)" }),
                      /* @__PURE__ */ k("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ f("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ f(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${En} font-mono tabular-nums`,
                              value: g,
                              onChange: ($) => x($.target.value)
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
                              className: `${En} font-mono tabular-nums`,
                              value: b,
                              onChange: ($) => v($.target.value)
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
                              className: `${En} font-mono tabular-nums`,
                              value: w,
                              onChange: ($) => M($.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ f("span", { className: lr, children: "Preferred slicer" }),
                      /* @__PURE__ */ k(
                        "select",
                        {
                          name: "slicer-app",
                          className: En,
                          value: N,
                          onChange: ($) => P($.target.value),
                          children: [
                            /* @__PURE__ */ f("option", { value: "", children: "Automatic" }),
                            t.map(($) => /* @__PURE__ */ f("option", { value: $.name, children: $.label }, $.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ k("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ f("span", { className: lr, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ f(
                        "input",
                        {
                          name: "slicer-profile",
                          className: En,
                          placeholder: "e.g. Voron 2.4 300",
                          value: A,
                          onChange: ($) => D($.target.value)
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
function c3(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -u3(e));
  return { lo: td(Math.floor(n / r) * r, r), hi: td(Math.ceil(i / r) * r, r), step: r };
}
function T6(e, t) {
  const n = c3(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Lp(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const _s = 25.4;
function Tr(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? Lp(i) : NaN;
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
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && Tr(l, t) === Tr(a(c), t),
    read: (l) => {
      const c = o(Tr(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
function S6(e, t) {
  const n = sl(e);
  if (n) return n.read(t);
  const i = Lp(t);
  return Number.isFinite(i) || Vp(e) || Fp(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +Tr(t, "mm").toFixed(6);
}
function A6(e, t) {
  const n = e && sl(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function u3(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function td(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const d3 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Rp(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : d3.has(e.kind);
}
function C6(e, t) {
  const n = {};
  for (const i of e) {
    if (!Rp(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function N6(e, t, n, i) {
  const r = e.filter(Rp), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const f3 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, Vp = (e) => e.kind === "int" && !f3.test(e.name);
function P6(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const h3 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, p3 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, m3 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function Fp(e) {
  const t = sl(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return m3.test(n) || n.endsWith("_mm") ? "mm" : h3.test(n) ? "°" : p3.test(n) ? "" : "mm";
}
const E6 = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !Vp(e) && ["mm", "in"].includes(Fp(e)), g3 = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, D6 = (e) => Ze(g3(e)), y3 = [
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
function Ip(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), s = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), o = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * s - 0.0040720468 * o, 1.9779984951 * r - 2.428592205 * s + 0.4505937099 * o, 0.0259040371 * r + 0.7827717662 * s - 0.808675766 * o];
}
const x3 = y3.map(([e, t]) => ({ name: e, at: Ip(t) }));
function L6(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = Ip(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return x3.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const b3 = "" + new URL("nurb-lockup.svg", import.meta.url).href, w3 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, v3 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, k3 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, M3 = "" + new URL("favicon.svg", import.meta.url).href, T3 = "" + new URL("auth-plane.svg", import.meta.url).href, S3 = "" + new URL("ghost-bracket.svg", import.meta.url).href, A3 = "" + new URL("404-squiggle.svg", import.meta.url).href, al = { lockup: b3, mark: w3, markOutline: v3, markSmall: k3, favicon: M3, authPlane: T3, ghostBracket: S3, squiggle: A3 }, ll = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), pi = 240, cr = 148;
function Wt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Op({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((T) => T > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((T) => T / s), c = [
    Wt(0, 0, 0),
    Wt(o, 0, 0),
    Wt(o, a, 0),
    Wt(0, a, 0),
    Wt(0, 0, l),
    Wt(o, 0, l),
    Wt(o, a, l),
    Wt(0, a, l)
  ], u = c.map((T) => T[0]), d = c.map((T) => T[1]), h = Math.min(...u), m = Math.max(...u), p = Math.min(...d), g = Math.max(...d), x = Math.min((pi - 60) / (m - h), (cr - 40) / (g - p)), b = pi / 2 - (h + m) / 2 * x, v = cr / 2 - (p + g) / 2 * x, w = (T) => `${(c[T][0] * x + b).toFixed(1)},${(c[T][1] * x + v).toFixed(1)}`, M = `${w(4)} ${w(5)} ${w(6)} ${w(7)}`, A = `${w(3)} ${w(2)} ${w(6)} ${w(7)}`, D = `${w(1)} ${w(2)} ${w(6)} ${w(5)}`, N = pi / 2, P = Math.max(...c.map((T) => T[1])) * x + v + 6, S = (m - h) * x / 2 + 8;
  return t || !i ? /* @__PURE__ */ f("svg", { viewBox: `0 0 ${pi} ${cr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ k("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ f("polygon", { points: M }),
    /* @__PURE__ */ f("polygon", { points: A }),
    /* @__PURE__ */ f("polygon", { points: D })
  ] }) }) : /* @__PURE__ */ k("svg", { viewBox: `0 0 ${pi} ${cr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ f("ellipse", { cx: N, cy: P, rx: S, ry: S * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ k("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ f("polygon", { points: M, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ f("polygon", { points: A, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ f("polygon", { points: D, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Bp = se.out, zp = 2.5, ur = 20, C3 = 10;
function N3({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = I(0), [s, o] = I("idle"), a = F("idle"), l = F(!1), c = F(0), u = F(0), d = F(0), h = F(null), m = F(e);
  m.current = e;
  const p = be((w) => {
    a.current = w, o(w);
  }, []), g = be(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), x = be(
    (w) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = w ?? null, l.current = !0, p("holding"), Gn("press"), d.current)) return;
      u.current = performance.now();
      const M = (A) => {
        const D = Math.max(0, Math.min(64, A - u.current));
        if (u.current = A, c.current += l.current ? D : -D * zp, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, h.current = null, r(ur), p("committed"), m.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const N = Math.min(ur, Math.floor(c.current / t * ur));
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
      a.current !== "holding" || !M || Math.hypot(w.clientX - M.x, w.clientY - M.y) > C3 && b();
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
  }, phase: s, progress: i / ur, reset: g };
}
function P3({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = N3({ onConfirm: i, holdMs: n, disabled: s }), u = me(), d = ot(), h = l === "committed", m = Math.round(n / 100) / 10, p = Br(0), g = vr(p, (x) => `inset(0 ${(1 - x) * 100}% 0 0)`);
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
      const v = Un(p, 1, { duration: Z.tick, ease: "linear" });
      return () => v.stop();
    }
    const x = p.get();
    if (l === "holding") {
      const v = Un(p, 1, { duration: n * (1 - x) / 1e3, ease: "linear" });
      return () => v.stop();
    }
    const b = Un(p, 0, { duration: n * x / zp / 1e3, ease: Bp });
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
        /* @__PURE__ */ f(nd, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ f(
          G.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ f(nd, { committed: h, label: e, confirmLabel: t })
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
function nd({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Z.settle, ease: Bp };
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
const E3 = se.out;
function R6({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = F(null), a = F(null);
  return O(() => {
    o.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ k(
    G.dialog,
    {
      ref: o,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Z.settle, ease: E3 },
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
            /* @__PURE__ */ f(P3, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ f(we, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const D3 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', L3 = D3.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function V6({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ f(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: L3 }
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
const R3 = se.out, V3 = { duration: 0 }, F3 = typeof window > "u" ? O : qe;
function I3({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = F(null), [r, s] = I({ status: "loading", instant: !1 }), o = F(t);
  o.current = t;
  const a = F(n);
  return a.current = n, F3(() => {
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
function O3({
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
  const d = me() === !0, { ref: h, status: m, instant: p } = I3({ src: e, onReady: l, onError: c }), g = m === "ready", x = d || p, b = x ? V3 : { duration: Z.arrive, ease: R3 };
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
const id = 3e4;
function B3(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = I(() => Date.now());
  return O(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + id - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < id : !1;
}
function F6({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = Mh(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = kh(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = B3(c, e.buildingSince), h = hp(), m = Nd(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                O3,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ f(Op, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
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
            i ? /* @__PURE__ */ f(z3, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ f("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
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
function z3({ name: e, onDone: t }) {
  const [n, i] = I(e), r = F(!1), s = (o) => {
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
function I6({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = hp(), r = Nd(), s = kh(e.builtAt), o = e.pictures.slice(0, 4);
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
            ) : /* @__PURE__ */ f(Op, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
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
function O6({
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
function B6({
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
const $3 = 300, $p = "nurb.odd-drawer", rd = 40, jp = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function j3() {
  try {
    return localStorage.getItem($p) !== jp();
  } catch {
    return !1;
  }
}
function z6({ query: e, onAsk: t }) {
  const [n, i] = I(null), [r] = I(j3), s = n !== null;
  O(() => {
    const l = setTimeout(() => i(e.trim()), $3);
    return () => clearTimeout(l);
  }, [e]), O(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem($p, jp());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > rd ? `${o.slice(0, rd).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ k("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    s ? /* @__PURE__ */ f(W3, {}) : null,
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
const Ut = "#2B3748", Wp = "#CBD3DE", dr = "#8E6D3C", od = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function fr({ shaft: e, head: [t, n], slot: i, color: r = Wp }) {
  return /* @__PURE__ */ k(K, { children: [
    /* @__PURE__ */ f("path", { d: e, stroke: Ut, strokeWidth: "4.8" }),
    /* @__PURE__ */ f("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ f("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: Ut }),
    i ? /* @__PURE__ */ f("path", { d: i, stroke: Ut, strokeWidth: "0.9" }) : null
  ] });
}
function W3() {
  return /* @__PURE__ */ k("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ f("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ k("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ f("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: dr }),
      /* @__PURE__ */ f("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ f("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ f("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ f("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ f(fr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ f(fr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ f("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: Ut, strokeWidth: "4.8" }),
    /* @__PURE__ */ f("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ f("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: Wp, stroke: Ut }),
    /* @__PURE__ */ f("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: dr, stroke: Ut }),
    /* @__PURE__ */ f("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: Ut }),
    /* @__PURE__ */ f("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: dr, stroke: Ut }),
    /* @__PURE__ */ f("path", { d: od, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ f("path", { d: od, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ f("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ f("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: dr, stroke: "#6E5216" }),
    /* @__PURE__ */ f(fr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ f("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ f(fr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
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
function $6({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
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
function _3({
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
function j6({ children: e, className: t }) {
  return /* @__PURE__ */ f(_3, { className: q("items-center justify-center", t), children: e });
}
const sd = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, _p = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function Up(e, t) {
  return _p.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const W6 = (e, t) => _p.has(e.kind) && Up(e, t), U3 = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function _6({ items: e, saved: t, onManage: n, plain: i, using: r }) {
  return /* @__PURE__ */ k("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ f("ul", { className: "flex flex-col", children: e.map((s) => {
      const o = !!t?.length && !Up(s, t);
      return /* @__PURE__ */ k("li", { "aria-current": r?.includes(s.name) ? "step" : void 0, className: i ? U3(!!r?.includes(s.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ f("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ f(
          "span",
          {
            className: "size-2 rounded-full",
            style: s.kind === "oring" ? { border: `2px solid ${sd.oring}` } : { backgroundColor: sd[s.kind] ?? "#5A5E66" }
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
function U6(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function H6({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
function G6() {
  return /* @__PURE__ */ f("div", { className: "h-full w-px bg-line" });
}
function H3({ children: e, className: t }) {
  return /* @__PURE__ */ f("div", { className: q("flex h-full items-center px-4", t), children: e });
}
function q6({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ f(H3, { className: n, children: /* @__PURE__ */ k("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ f("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ f("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function K6({ children: e, className: t }) {
  return /* @__PURE__ */ f("div", { className: q("flex h-full items-center gap-1 px-3", t), children: e });
}
const G3 = xn(null);
function Y6({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Te(G3);
  return /* @__PURE__ */ k("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ f("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ f(
      Dp,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ k("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ f(ao, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ f("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ f("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const q3 = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function X6({ hand: e, problem: t, print: n, actions: i, printRef: r, handRef: s }) {
  return /* @__PURE__ */ k("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ f("section", { ref: s, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    /* @__PURE__ */ k("section", { ref: r, "aria-label": "Print", className: `panel mt-auto min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ k("div", { className: "min-h-0 overflow-y-auto", style: q3, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ f("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null
    ] })
  ] });
}
function Q6({ children: e, plain: t }) {
  return /* @__PURE__ */ k("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ f("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ f("span", { className: "text-label text-ink", children: e })
  ] });
}
const ad = se.out;
function Z6({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ f(_e, { children: e ? /* @__PURE__ */ f(K3, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function K3({ expected: e, label: t, onStop: n }) {
  const i = me(), [r] = I(() => performance.now()), [s, o] = I(0), [a, l] = I(!1);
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
      animate: { opacity: 1, y: 0, transition: { duration: Z.settle, ease: ad, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Z.settle, ease: ad },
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
const Y3 = se.out, X3 = se.inOut, _t = 31, Sr = 226, Us = Sr - _t, Q3 = 700, Z3 = 7;
function J3(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => Us / e * i >= Z3) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: _t - 1 + (r + 1) * n * Us / e, long: (r + 1) % 5 === 0 }));
}
function e4({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = me() === !0, o = ot(), a = Br(_t), l = Br(0), c = F(r);
  c.current = r;
  const [u, d] = I(t), h = _t + Us * Math.min(1, Math.max(0, e / t)), m = F({ to: h, total: t });
  m.current = { to: h, total: t };
  const p = F(_t), g = F(void 0);
  O(() => {
    if (i) return;
    const w = (M) => {
      clearTimeout(g.current), g.current = void 0, p.current = m.current.to, d(m.current.total), s ? a.jump(p.current) : Un(a, p.current, M ? { duration: Z.arrive, ease: X3 } : { duration: Z.settle, ease: Y3 });
    };
    h >= p.current ? w(!1) : g.current ??= setTimeout(() => w(!0), Q3);
  }, [h, t, i, s]), O(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), O(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, p.current = _t, s) return c.current?.();
    let w;
    const M = Un(a, _t, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        w = Un(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      M.stop(), w?.stop();
    };
  }, [i, s]);
  const x = vr(a, (w) => Math.min(w + 4, Sr)), b = vr(a, (w) => Math.max(0, w - 24)), v = vr(a, (w) => w > _t + 0.5 ? 1 : 0);
  return /* @__PURE__ */ f("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ k("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ k("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ f(G.line, { x1: x, x2: Sr, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ f("path", { d: `M${Sr} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ f("clipPath", { id: o, children: /* @__PURE__ */ f(G.rect, { x: "24", y: "0", width: b, height: "30" }) }),
    /* @__PURE__ */ k(G.g, { style: { opacity: v }, children: [
      /* @__PURE__ */ f(G.rect, { x: "24", y: "17", width: b, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ f("path", { clipPath: `url(#${o})`, d: J3(u).map(({ at: w, long: M }) => `M${w.toFixed(1)} 17.5v${M ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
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
const t4 = 12, n4 = 700;
function J6({ open: e = !0, ...t }) {
  return /* @__PURE__ */ f(_e, { children: e ? /* @__PURE__ */ f(i4, { ...t }, "waiting") : null });
}
function i4({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = Ia(), [a] = I(() => performance.now()), [l, c] = I(0);
  O(() => {
    const v = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(v);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, h] = I(null), [m, p] = I(!1);
  O(() => {
    if (u)
      return h({ done: n, total: i }), p(!1);
    const v = setTimeout(() => p(!0), n4);
    return () => clearTimeout(v);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, x = F(!1), b = () => {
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
          /* @__PURE__ */ f(e4, { ...g, label: e, over: !s || m && !u, onGone: b }),
          /* @__PURE__ */ f("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ k(G.span, { initial: x.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: Z.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ f("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ f("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ f("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: Zn(l) })
        ] })
      ] }),
      /* @__PURE__ */ f("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= t4 ? r : null })
    ] })
  ] });
}
const Hp = se.out, r4 = 3e3;
function eM({ on: e }) {
  const t = me();
  return /* @__PURE__ */ f(_e, { children: e ? /* @__PURE__ */ f(
    G.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Z.settle, ease: Hp },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function tM({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = me(), a = F(e), [l, c] = I(!1), [u, d] = I(!1), h = u || r;
  O(() => {
    const g = a.current;
    if (a.current = e, d(!1), e || !g || !i) return c(!1);
    c(!0);
    const x = setTimeout(() => c(!1), r4);
    return () => clearTimeout(x);
  }, [e]);
  const m = e ? "working" : l ? "finished" : null, p = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : Z.settle, ease: Hp }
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
const o4 = se.out;
function nM({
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
      transition: { duration: s ? 0 : Z.settle, ease: o4 },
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
const s4 = se.out, a4 = { duration: Z.settle, ease: s4 }, l4 = { duration: 0 };
function c4({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = I("idle"), r = F("idle"), s = F(0), o = F(null), a = F(!0), l = F(e);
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
function u4({ still: e }) {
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
        /* @__PURE__ */ f("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ f("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function ld({ d: e, extra: t }) {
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
function iM({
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
  const c = me(), { status: u, run: d, pending: h } = c4({ action: r, resetAfter: s }), m = c ? l4 : a4, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ f(u4, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ f(ld, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ f(ld, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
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
          h || (Gn("press"), d());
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
const cd = se.out;
function d4(e, t = 900) {
  const [n, i] = I({ direction: null, from: e, changeId: 0, flashing: !1 }), r = F(e), s = F(null);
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
function rM({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = d4(e, i), l = me(), c = t ? t(e) : String(e), [u, d] = I(c);
  O(() => {
    const p = setTimeout(() => d(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : Z.settle, ease: cd }, m = { duration: l ? 0 : Z.tick * 2, ease: cd };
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
const f4 = se.out, ud = [100, 93, 97, 88, 95, 91];
function h4(e, t) {
  return t > 1 && e === t - 1 ? 62 : ud[(e * 7 + 3) % ud.length];
}
function p4({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = I(!1), s = F(0);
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
function oM({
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
  const { showSkeleton: c } = p4({ loading: e, delay: s, minVisible: o }), u = me(), d = F(null), h = F(null), [m, p] = I(!1), g = r ?? n * i, x = { duration: u ? 0 : Z.settle, ease: f4 };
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
            children: Array.from({ length: n }, (b, v) => /* @__PURE__ */ f("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ f("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${h4(v, n)}%` } }) }, v))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ f("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const dd = se.out, fd = 0.35, m4 = 2200;
function sM({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = me(), l = ot(), [c, u] = I(0), d = e === null;
  O(() => {
    if (!d || a) return;
    const w = performance.now();
    let M = requestAnimationFrame(function A() {
      const D = fd * (1 - Math.exp(-(performance.now() - w) / m4));
      u((N) => Math.max(N, D)), fd - D > 2e-3 && (M = requestAnimationFrame(A));
    });
    return () => cancelAnimationFrame(M);
  }, [d, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(d ? c : 0, h), p = n ? Math.round(m * n) / n : m, g = Math.round(p * 100), x = !d && p >= 1, b = d ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, v = { duration: a ? 0 : Z.settle, ease: dd };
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
            transition: { duration: a ? 0 : Z.tick, ease: dd }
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
const Yo = se.out, hd = { duration: 0 }, pd = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function g4({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = I(t), o = e ?? r, a = F(n);
  a.current = n;
  const l = F(i);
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
function aM({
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
  const h = me() === !0, m = ot(), p = `${m}-body`, g = `${m}-title`, { state: x, open: b, dismissed: v, toggle: w, fold: M, dismiss: A } = g4({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), D = !!(t || n || i), N = { duration: h ? 0 : Z.settle, ease: Yo };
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
            className: q("rounded-[12px] border", pd[r].surface, d),
            children: [
              /* @__PURE__ */ k("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ f("span", { "aria-hidden": "true", className: q("flex shrink-0", pd[r].mark), children: /* @__PURE__ */ f(J, { name: r === "neutral" ? "box" : "warning" }) }),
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
                      /* @__PURE__ */ f("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ f(
                        G.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: b ? 180 : 0 },
                          transition: h ? hd : { duration: Z.tick, ease: Yo },
                          children: /* @__PURE__ */ f(J, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ f("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ f(ao, { icon: "xmark", label: u, onClick: A }) : null
              ] }),
              D ? /* @__PURE__ */ f(
                G.div,
                {
                  id: p,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: h ? hd : { height: N, opacity: { duration: Z.tick, ease: Yo, delay: b ? 0.05 : 0 } },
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
const y4 = se.out, Gp = { duration: 0 }, x4 = { duration: Z.coast, ease: "linear", repeat: 1 / 0 };
function lM({ linger: e = 2e3 } = {}) {
  const [t, n] = I(null), i = F(0), r = F(null), s = be(() => {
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
function cM({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = me() === !0, s = b4(e, r ? 0 : Z.settle * 1e3), o = !e && s !== null, [a, l] = I(""), c = F(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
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
        transition: r ? Gp : { duration: Z.settle, ease: y4 },
        style: { transformOrigin: "50% 0%" },
        className: q(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ f(w4, { tone: u, reduced: r }),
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
          t && u !== "working" ? /* @__PURE__ */ f(ao, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ f("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function b4(e, t) {
  const [n, i] = I(e);
  return e && e !== n && i(e), O(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function w4({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ f("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ f(J, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ f("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ f(J, { name: "warning" }) }) : /* @__PURE__ */ f(
    G.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Gp : x4,
      children: /* @__PURE__ */ f(J, { name: "loader" })
    }
  );
}
const v4 = se.out, md = { duration: 0 }, k4 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function uM({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = k4,
  className: r
}) {
  const s = me() === !0, [o, a] = I(0);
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
            exit: s ? { opacity: 0, transition: md } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? md : { duration: Z.settle, ease: v4 },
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
const qp = se.out, Fn = { duration: 0 };
function M4({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function T4({ reduced: e }) {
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
      transition: { duration: e ? 0 : Z.settle, ease: qp }
    }
  ) });
}
function S4() {
  return /* @__PURE__ */ f("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ f("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function A4({ reduced: e }) {
  return /* @__PURE__ */ k(
    G.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Fn : { duration: Z.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ f("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ f("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const C4 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function dM({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = M4({ steps: e, current: t, failed: n }), l = me() === !0, [c, u] = I("");
  O(() => {
    if (!a) return;
    const h = setTimeout(() => u(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const d = { duration: l ? 0 : Z.settle, ease: qp };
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
              exit: { opacity: 0, transition: Fn },
              transition: d,
              children: /* @__PURE__ */ f(T4, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ f(
            G.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Fn },
              transition: d,
              children: /* @__PURE__ */ f(S4, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ f(
            G.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Fn },
              transition: d,
              children: /* @__PURE__ */ f(A4, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ f(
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
          /* @__PURE__ */ f("span", { className: q("text-caption min-w-0 flex-1 truncate transition-colors", C4[h.status]), children: h.label }),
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
const N4 = se.out, Kp = /-?\d*\.?\d+/g, P4 = "12", E4 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function D4(e) {
  const t = e.match(Kp);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function L4(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(Kp, P4);
    return { key: s, d: l, visible: !D4(l) };
  });
}
function fM({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = E4[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = pt(() => L4(o, a), [o, a]), u = me() ? { duration: 0 } : { duration: Z.settle, ease: N4 };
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
const Yp = se.out;
function R4({ value: e }) {
  const t = me() === !0;
  return /* @__PURE__ */ f("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ f(_e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ f(
    G.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Z.tick, ease: Yp },
      children: e
    },
    e
  ) }) });
}
function hM({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = I(0), s = F(!1), o = e.length;
  O(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, Gn("scan"));
  }, [o]);
  const a = Wa(!0), l = e[0];
  if (!l) return null;
  const c = i + o, u = Math.min(i + 1, c), d = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ k("div", { className: q("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ k("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ k("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ f(R4, { value: u }),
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
        transition: { duration: Z.settle, ease: Yp },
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
const V4 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function F4(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function gd(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(V4);
  if (!n) return t;
  for (const i of F4(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function I4(e, t) {
  const n = gd(e), i = gd(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function O4(e, t) {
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
function B4(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const yd = 12;
function pM({ input: e, className: t }) {
  const [n, i] = I(null), [r, s] = I(!1), o = Wa(n !== null), a = B4(e), l = a?.before !== void 0 ? I4(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = O4(a.before ?? "", a.after), d = r ? u : u.slice(0, yd);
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
      !r && u.length > yd ? /* @__PURE__ */ f(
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
const Xp = se.out;
function mM({ active: e, label: t = "Drop the photo here" }) {
  const n = me() === !0;
  return /* @__PURE__ */ f(_e, { initial: !1, children: e ? /* @__PURE__ */ f(
    G.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Z.tick, ease: Xp },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ f("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function gM({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = I(0), o = me() === !0;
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
      transition: { duration: o ? 0 : Z.settle, ease: Xp },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function yM(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  xv as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  M6 as AddPrinterDialog,
  hM as ApprovalCard,
  a6 as AssistantMarkdown,
  O3 as BlurUpImage,
  s6 as BuildCard,
  we as Button,
  Y6 as ChatPanel,
  aM as CollapsibleBanner,
  R6 as ConfirmDialog,
  gM as CyclingPlaceholder,
  d6 as DesignsCard,
  mM as DropHint,
  pM as EditChips,
  B6 as EmptyProject,
  O6 as EmptyShelf,
  v6 as ExportMenu,
  Np as Floating,
  H6 as FloatingHeader,
  G3 as FoldChatContext,
  _6 as HardwareList,
  H3 as HeaderCell,
  G6 as HeaderDivider,
  K6 as HeaderIcons,
  q6 as HeaderStack,
  P3 as HoldToConfirm,
  J as Icon,
  ao as IconButton,
  fM as IconMorph,
  Op as IsoBox,
  cM as LiveActivity,
  iM as LoadingButton,
  V6 as Lockup,
  c6 as MeasurementCard,
  tl as Menu,
  uM as NewItemsPill,
  z6 as NothingMatches,
  p6 as PRINTER,
  Dp as PanelStrip,
  F6 as PartCard,
  X6 as PartRail,
  w6 as PartSize,
  k6 as PrinterMenu,
  sM as ProgressBar,
  I6 as ProjectCard,
  Ds as SegmentedControl,
  h6 as SizeCard,
  oM as SkeletonSwap,
  l6 as SpecCard,
  $6 as Stage,
  Z6 as StageBuilding,
  _3 as StageColumn,
  j6 as StageEmpty,
  Q6 as StageNotice,
  J6 as StageWaiting,
  tM as StageWorking,
  dM as TaskSteps,
  Ah as ToolStepCard,
  jb as ToolStepGroup,
  nM as UpdateCard,
  rM as ValueFlash,
  b6 as ViewerIsland,
  eM as WorkingFrame,
  f6 as askedSizes,
  ed as bedLine,
  al as brand,
  O4 as changedLines,
  Tv as changedSize,
  vh as clock,
  L6 as colorName,
  P6 as countName,
  Gn as cue,
  N6 as currentVariant,
  u3 as decimals,
  I4 as diffDefaults,
  kv as dimensionSource,
  C6 as dirtyValues,
  Z as duration,
  se as ease,
  Zn as elapsedLabel,
  Mh as formatBbox,
  ja as inches,
  o6 as initials,
  Vp as isCount,
  mn as isDark,
  E6 as isLength,
  gd as keywordDefaults,
  b5 as motionUnit,
  W6 as owned,
  D6 as paramWords,
  yM as photoDescription,
  U3 as plainRow,
  g6 as plug,
  T6 as rangeFor,
  S6 as readSize,
  Q4 as readSoundPrefs,
  eg as readThemeChoice,
  kh as relativeTime,
  $a as rev,
  sl as saidIn,
  Z4 as setSoundEnabled,
  J4 as setSoundVolume,
  e6 as setThemeChoice,
  u6 as settledDesigns,
  A6 as sizeSaid,
  B4 as sourceEdit,
  r6 as stackLabel,
  t6 as startTheme,
  y6 as steer,
  x6 as step,
  td as tidy,
  m6 as toolUnits,
  U6 as totalHardware,
  Lp as typedNumber,
  Fp as unitOf,
  c4 as useAsyncAction,
  Wa as useAutoHeight,
  fp as useBeside,
  I3 as useBlurUpImage,
  g4 as useCollapsibleBanner,
  hp as useContextMenu,
  n6 as useCopyToClipboard,
  N3 as useHoldToConfirm,
  Nd as useIsDark,
  lM as useLiveActivity,
  p4 as useSkeletonSwap,
  M4 as useTaskSteps,
  d4 as useValueFlash,
  Ze as words
};
